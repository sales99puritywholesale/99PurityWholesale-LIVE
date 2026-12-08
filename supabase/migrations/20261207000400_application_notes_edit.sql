-- 20261207000400_application_notes_edit.sql
-- Depends on 20261207000300_application_workflow.sql (business_type column, in_review stage and the guard function it replaces).
--   * Internal notes on an application: staff only, append-only (never edited or deleted), every note audited.
--   * Editing an OPEN application (new or in_review): applicant name, phone, website and business type. Company name and e-mail stay immutable
--     (the e-mail is how an approved applicant is linked to their account) and the applicant's own message is never edited.
-- Same capabilities as the rest of the applications workflow: applications.read.basic to read, applications.review to write.

-- 1. Notes table ---------------------------------------------------------------------------------------------------------------------
create table public.application_notes (
  id             uuid primary key default gen_random_uuid(),
  application_id uuid not null references public.organization_applications (id) on delete restrict,
  body           text not null check (char_length(btrim(body)) between 1 and 2000),
  created_by     uuid not null,
  created_at     timestamptz not null default clock_timestamp()
);
create index application_notes_application_idx on public.application_notes (application_id, created_at desc);
alter table public.application_notes enable row level security;
revoke all on table public.application_notes from public, anon, authenticated, service_role;

create function private.guard_application_notes() returns trigger
language plpgsql set search_path = ''
as $$
begin
  raise exception 'application notes are append-only' using errcode = '23514';
end;
$$;
revoke all on function private.guard_application_notes() from public, anon, authenticated, service_role;
create trigger application_notes_guard before update or delete on public.application_notes for each row execute function private.guard_application_notes();
create trigger application_notes_no_truncate before truncate on public.application_notes for each statement execute function private.block_truncate();

-- 2. Guard: while an application is open its contact fields and business type may be edited; identity and decided applications stay locked.
create or replace function private.guard_adminops_applications() returns trigger
language plpgsql set search_path = ''
as $$
begin
  if tg_op = 'DELETE' then raise exception 'applications cannot be deleted' using errcode = '23514'; end if;
  if new.id <> old.id or new.company_name <> old.company_name or new.contact_email <> old.contact_email or new.created_by <> old.created_by or new.created_at <> old.created_at then
    raise exception 'application identity is immutable' using errcode = '23514';
  end if;
  if old.status not in ('new', 'in_review') then raise exception 'a reviewed application is final' using errcode = '23514'; end if;
  return new;
end;
$$;

-- 3. RPCs ----------------------------------------------------------------------------------------------------------------------------
create function public.rpc_admin_application_notes_list(p_application_id uuid) returns jsonb
language plpgsql volatile security definer set search_path = ''
as $$
declare
  v_gate  text;
  v_names boolean := private.has_capability('profiles.read.basic');
begin
  v_gate := private.staff_gate('applications.read.basic', 'staff.application.notes.list', false, 'application', p_application_id::text);
  if v_gate <> 'ok' then return jsonb_build_object('ok', false, 'code', v_gate); end if;
  if p_application_id is null then raise exception 'invalid arguments' using errcode = '22023'; end if;
  return jsonb_build_object('ok', true, 'notes',
    (select coalesce(jsonb_agg(jsonb_build_object('id', n.id, 'body', n.body, 'created_at', n.created_at, 'author', case when v_names then u.email else null end) order by n.created_at desc), '[]'::jsonb)
       from (select x.id, x.body, x.created_at, x.created_by from public.application_notes x where x.application_id = p_application_id order by x.created_at desc limit 100) n
       left join auth.users u on u.id = n.created_by));
end;
$$;

create function public.rpc_admin_application_note_add(p_application_id uuid, p_body text) returns jsonb
language plpgsql volatile security definer set search_path = ''
as $$
declare
  v_actor uuid := (select auth.uid());
  v_gate  text;
  v_body  text := btrim(coalesce(p_body, ''));
  v_id    uuid;
begin
  v_gate := private.staff_gate('applications.review', 'staff.application.note.add', false, 'application', p_application_id::text);
  if v_gate <> 'ok' then return jsonb_build_object('ok', false, 'code', v_gate); end if;
  if p_application_id is null or char_length(v_body) not between 1 and 2000 then raise exception 'invalid arguments' using errcode = '22023'; end if;
  if not exists (select 1 from public.organization_applications a where a.id = p_application_id) then return jsonb_build_object('ok', false, 'code', 'application_not_found'); end if;
  insert into public.application_notes (application_id, body, created_by) values (p_application_id, v_body, v_actor) returning id into v_id;
  perform private.write_audit(v_actor, 'staff', 'staff.application.note.add', 'success', null, 'application', p_application_id::text, jsonb_build_object('note_id', v_id));
  return jsonb_build_object('ok', true, 'code', 'note_added', 'id', v_id);
end;
$$;

create function public.rpc_admin_application_update(p_id uuid, p_contact_name text, p_phone text, p_website text, p_business_type text) returns jsonb
language plpgsql volatile security definer set search_path = ''
as $$
declare
  v_actor  uuid := (select auth.uid());
  v_gate   text;
  v_cn     text := btrim(coalesce(p_contact_name, ''));
  v_phone  text := nullif(btrim(coalesce(p_phone, '')), '');
  v_web    text := nullif(btrim(coalesce(p_website, '')), '');
  v_bt     text := nullif(btrim(coalesce(p_business_type, '')), '');
  o        record;
  v_fields text[];
begin
  v_gate := private.staff_gate('applications.review', 'staff.application.update', false, 'application', p_id::text);
  if v_gate <> 'ok' then return jsonb_build_object('ok', false, 'code', v_gate); end if;
  if p_id is null or char_length(v_cn) not between 1 and 120 or char_length(coalesce(v_phone, '')) > 40 or char_length(coalesce(v_web, '')) > 200
     or (v_bt is not null and v_bt not in ('clinic', 'distributor', 'laboratory', 'medical_practice', 'pharmacy', 'research', 'other')) then
    raise exception 'invalid arguments' using errcode = '22023';
  end if;
  select a.status, a.contact_name, a.phone, a.website, a.business_type into o from public.organization_applications a where a.id = p_id for update;
  if not found then return jsonb_build_object('ok', false, 'code', 'application_not_found'); end if;
  if o.status not in ('new', 'in_review') then return jsonb_build_object('ok', false, 'code', 'already_reviewed'); end if;
  v_fields := array_remove(array[
    case when o.contact_name is distinct from v_cn then 'contact_name' end,
    case when o.phone is distinct from v_phone then 'phone' end,
    case when o.website is distinct from v_web then 'website' end,
    case when o.business_type is distinct from v_bt then 'business_type' end], null);
  update public.organization_applications set contact_name = v_cn, phone = v_phone, website = v_web, business_type = v_bt where id = p_id;
  perform private.write_audit(v_actor, 'staff', 'staff.application.update', 'success', null, 'application', p_id::text, jsonb_build_object('fields', to_jsonb(v_fields)));
  return jsonb_build_object('ok', true, 'code', 'updated');
end;
$$;

revoke all on function public.rpc_admin_application_notes_list(uuid), public.rpc_admin_application_note_add(uuid, text), public.rpc_admin_application_update(uuid, text, text, text, text)
  from public, anon, authenticated, service_role;
grant execute on function public.rpc_admin_application_notes_list(uuid), public.rpc_admin_application_note_add(uuid, text), public.rpc_admin_application_update(uuid, text, text, text, text)
  to authenticated;
