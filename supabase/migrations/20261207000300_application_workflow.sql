-- 20261207000300_application_workflow.sql
-- Applications workflow (owner decision 2026-12-07):
--   * a new "in_review" stage between "new" (shown as Pending Review) and the final approved / rejected decisions;
--   * a business type on every application (clinic, distributor, laboratory, medical practice, pharmacy, research, other);
--   * staff can move an application to in_review, back to pending, or decide it, from the new rpc_admin_application_review decisions.
-- Reviewed applications (approved / rejected) stay final and applications still cannot be deleted. Nothing else about the existing RPCs changes:
-- same capabilities (applications.review, applications.read.basic / .full), same audit trail, same step-up flag, same grants (create or replace keeps them).

-- 1. Columns and constraints ---------------------------------------------------------------------------------------------------------
alter table public.organization_applications
  add column business_type text check (business_type is null or business_type in ('clinic', 'distributor', 'laboratory', 'medical_practice', 'pharmacy', 'research', 'other'));

-- Drop whichever check constraint restricts the status values (found by definition, so an unexpected auto-generated name cannot leave the old rule behind).
do $$
declare
  c record;
begin
  for c in select con.conname from pg_constraint con
            where con.conrelid = 'public.organization_applications'::regclass and con.contype = 'c'
              and pg_get_constraintdef(con.oid) like '%status%' and pg_get_constraintdef(con.oid) like '%approved%' and pg_get_constraintdef(con.oid) like '%rejected%'
              and con.conname not in ('applications_review_consistent', 'applications_org_consistent', 'applications_reject_note')
  loop
    execute format('alter table public.organization_applications drop constraint %I', c.conname);
  end loop;
end;
$$;
alter table public.organization_applications add constraint organization_applications_status_check check (status in ('new', 'in_review', 'approved', 'rejected'));

-- "Not decided yet" now covers both open stages.
alter table public.organization_applications drop constraint applications_review_consistent;
alter table public.organization_applications add constraint applications_review_consistent
  check ((status in ('new', 'in_review')) = (reviewed_at is null and reviewed_by is null));

-- 2. Guard: an open application (new or in_review) may change stage; a decided one is final. Identity stays immutable; deletes stay refused.
create or replace function private.guard_adminops_applications() returns trigger
language plpgsql set search_path = ''
as $$
begin
  if tg_op = 'DELETE' then raise exception 'applications cannot be deleted' using errcode = '23514'; end if;
  if new.id <> old.id or new.company_name <> old.company_name or new.contact_email <> old.contact_email or new.created_by <> old.created_by or new.created_at <> old.created_at
     or new.business_type is distinct from old.business_type then
    raise exception 'application identity is immutable' using errcode = '23514';
  end if;
  if old.status not in ('new', 'in_review') then raise exception 'a reviewed application is final' using errcode = '23514'; end if;
  return new;
end;
$$;

-- 3. Create: one more (optional) argument. The old six-argument function is dropped so it cannot be called any more.
drop function public.rpc_admin_application_create(text, text, text, text, text, text);
create function public.rpc_admin_application_create(p_company text, p_contact_name text, p_contact_email text, p_phone text, p_website text, p_message text, p_business_type text default null) returns jsonb
language plpgsql volatile security definer set search_path = ''
as $$
declare
  v_actor uuid := (select auth.uid());
  v_gate  text;
  v_co    text := btrim(coalesce(p_company, ''));
  v_cn    text := btrim(coalesce(p_contact_name, ''));
  v_em    text := lower(btrim(coalesce(p_contact_email, '')));
  v_bt    text := nullif(btrim(coalesce(p_business_type, '')), '');
  v_id    uuid;
begin
  v_gate := private.staff_gate('applications.review', 'staff.application.create', false, 'application', null);
  if v_gate <> 'ok' then return jsonb_build_object('ok', false, 'code', v_gate); end if;
  if char_length(v_co) not between 1 and 200 or char_length(v_cn) not between 1 and 120 or char_length(v_em) > 254 or v_em !~ '^[^@[:space:]]+@[^@[:space:]]+$'
     or char_length(coalesce(p_phone, '')) > 40 or char_length(coalesce(p_website, '')) > 200 or char_length(coalesce(p_message, '')) > 2000
     or (v_bt is not null and v_bt not in ('clinic', 'distributor', 'laboratory', 'medical_practice', 'pharmacy', 'research', 'other')) then
    raise exception 'invalid arguments' using errcode = '22023';
  end if;
  insert into public.organization_applications (company_name, contact_name, contact_email, phone, website, message, business_type, created_by)
  values (v_co, v_cn, v_em, nullif(btrim(coalesce(p_phone, '')), ''), nullif(btrim(coalesce(p_website, '')), ''), nullif(btrim(coalesce(p_message, '')), ''), v_bt, v_actor) returning id into v_id;
  perform private.write_audit(v_actor, 'staff', 'staff.application.create', 'success', null, 'application', v_id::text, '{}'::jsonb);
  return jsonb_build_object('ok', true, 'code', 'created', 'id', v_id);
end;
$$;
revoke all on function public.rpc_admin_application_create(text, text, text, text, text, text, text) from public, anon, authenticated, service_role;
grant execute on function public.rpc_admin_application_create(text, text, text, text, text, text, text) to authenticated;

-- 4. List: business type, and in_review as a filter value.
create or replace function public.rpc_admin_applications_list(p_status text default 'new') returns jsonb
language plpgsql volatile security definer set search_path = ''
as $$
declare
  v_actor uuid := (select auth.uid());
  v_gate  text;
  v_full  boolean := private.has_capability('applications.read.full');
begin
  v_gate := private.staff_gate('applications.read.basic', 'staff.applications.list', false, 'application', null);
  if v_gate <> 'ok' then return jsonb_build_object('ok', false, 'code', v_gate); end if;
  if p_status is not null and p_status not in ('new', 'in_review', 'approved', 'rejected') then raise exception 'invalid arguments' using errcode = '22023'; end if;
  if v_full then perform private.write_audit(v_actor, 'staff', 'staff.applications.read', 'success', null, 'application', null, jsonb_build_object('full', true)); end if;
  return jsonb_build_object('ok', true, 'can_see_contact', v_full, 'applications',
    (select coalesce(jsonb_agg(jsonb_build_object('id', a.id, 'company_name', a.company_name, 'status', a.status, 'business_type', a.business_type, 'created_at', a.created_at, 'reviewed_at', a.reviewed_at,
                                                  'review_note', a.review_note, 'organization_id', a.organization_id, 'contact_name', case when v_full then a.contact_name else null end,
                                                  'contact_email', case when v_full then a.contact_email else null end, 'phone', case when v_full then a.phone else null end,
                                                  'website', case when v_full then a.website else null end, 'message', case when v_full then a.message else null end)
                            order by a.created_at desc), '[]'::jsonb)
       from (select x.id, x.company_name, x.status, x.business_type, x.created_at, x.reviewed_at, x.review_note, x.organization_id, x.contact_name, x.contact_email, x.phone, x.website, x.message
               from public.organization_applications x where p_status is null or x.status = p_status order by x.created_at desc limit 200) a));
end;
$$;

-- 5. Review: besides approve and reject, 'in_review' moves an open application to the In Review stage and 'pending' moves it back. Both are audited.
create or replace function public.rpc_admin_application_review(p_id uuid, p_decision text, p_note text, p_org_code text) returns jsonb
language plpgsql volatile security definer set search_path = ''
as $$
declare
  v_actor  uuid := (select auth.uid());
  v_gate   text;
  v_note   text := nullif(btrim(coalesce(p_note, '')), '');
  v_status text;
  v_co     text;
  v_email  text;
  v_org    uuid;
  v_user   uuid;
  v_owner  boolean := false;
begin
  v_gate := private.staff_gate('applications.review', 'staff.application.review', true, 'application', p_id::text);
  if v_gate <> 'ok' then return jsonb_build_object('ok', false, 'code', v_gate); end if;
  if p_id is null or p_decision is null or p_decision not in ('approve', 'reject', 'in_review', 'pending') or (v_note is not null and char_length(v_note) > 300) or (p_decision = 'reject' and v_note is null)
     or (p_decision = 'approve' and (p_org_code is null or p_org_code !~ '^[A-Z0-9][A-Z0-9-]{2,19}$')) then
    raise exception 'invalid arguments' using errcode = '22023';
  end if;
  select a.status, a.company_name, a.contact_email into v_status, v_co, v_email from public.organization_applications a where a.id = p_id for update;
  if not found then return jsonb_build_object('ok', false, 'code', 'application_not_found'); end if;
  if v_status not in ('new', 'in_review') then return jsonb_build_object('ok', false, 'code', 'already_reviewed'); end if;

  if p_decision in ('in_review', 'pending') then
    update public.organization_applications set status = case when p_decision = 'in_review' then 'in_review' else 'new' end where id = p_id;
    perform private.write_audit(v_actor, 'staff', 'staff.application.review', 'success', null, 'application', p_id::text, jsonb_build_object('decision', p_decision));
    return jsonb_build_object('ok', true, 'code', case when p_decision = 'in_review' then 'in_review' else 'pending' end);
  end if;

  if p_decision = 'reject' then
    update public.organization_applications set status = 'rejected', review_note = v_note, reviewed_by = v_actor, reviewed_at = clock_timestamp() where id = p_id;
    perform private.write_audit(v_actor, 'staff', 'staff.application.review', 'success', null, 'application', p_id::text, jsonb_build_object('decision', 'reject'));
    return jsonb_build_object('ok', true, 'code', 'rejected');
  end if;
  begin
    insert into public.organizations (name, code, payment_terms) values (left(v_co, 200), p_org_code, 'prepay') returning id into v_org;
  exception when unique_violation then
    return jsonb_build_object('ok', false, 'code', 'code_taken');
  end;
  select u.id into v_user from auth.users u where lower(u.email) = v_email and u.email_confirmed_at is not null and u.deleted_at is null and (u.banned_until is null or u.banned_until <= now()) limit 1;
  if v_user is not null then
    begin
      insert into public.organization_members (organization_id, user_id, role) values (v_org, v_user, 'owner');
      v_owner := true;
    exception when sqlstate '23514' then
      v_owner := false;
    end;
  end if;
  update public.organization_applications set status = 'approved', organization_id = v_org, review_note = v_note, reviewed_by = v_actor, reviewed_at = clock_timestamp() where id = p_id;
  perform private.write_audit(v_actor, 'staff', 'staff.application.review', 'success', v_org, 'application', p_id::text, jsonb_build_object('decision', 'approve', 'owner_added', v_owner));
  return jsonb_build_object('ok', true, 'code', 'approved', 'organization_id', v_org, 'owner_added', v_owner);
end;
$$;
