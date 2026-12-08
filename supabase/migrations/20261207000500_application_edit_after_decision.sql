-- 20261207000500_application_edit_after_decision.sql
-- Depends on 20261207000400. Contact name, phone, website and business type are profile details the applicant may supply later,
-- so they stay editable (audited) after a decision. Identity (id, company name, e-mail, creator, created_at) and the decision
-- itself (status, review fields, organization link) remain locked once the application is approved or rejected.

create or replace function private.guard_adminops_applications() returns trigger
language plpgsql set search_path = ''
as $$
begin
  if tg_op = 'DELETE' then raise exception 'applications cannot be deleted' using errcode = '23514'; end if;
  if new.id <> old.id or new.company_name <> old.company_name or new.contact_email <> old.contact_email or new.created_by <> old.created_by or new.created_at <> old.created_at then
    raise exception 'application identity is immutable' using errcode = '23514';
  end if;
  if old.status not in ('new', 'in_review')
     and (to_jsonb(new) - array['contact_name', 'phone', 'website', 'business_type']) is distinct from (to_jsonb(old) - array['contact_name', 'phone', 'website', 'business_type']) then
    raise exception 'a reviewed application is final' using errcode = '23514';
  end if;
  return new;
end;
$$;

create or replace function public.rpc_admin_application_update(p_id uuid, p_contact_name text, p_phone text, p_website text, p_business_type text) returns jsonb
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
  select a.contact_name, a.phone, a.website, a.business_type into o from public.organization_applications a where a.id = p_id for update;
  if not found then return jsonb_build_object('ok', false, 'code', 'application_not_found'); end if;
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
