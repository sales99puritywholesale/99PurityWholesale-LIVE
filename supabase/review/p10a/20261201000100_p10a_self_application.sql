-- P10a: self-service wholesale application (DRAFT, offline review; not applied to any database).
--
-- Visitors create their own account with Supabase Auth (public sign-up, e-mail confirmed), then submit ONE wholesale application from inside the customer portal. Staff review it on the existing
-- Applications screen: approving creates the organization and makes the applicant its owner (the existing review function already does that for a confirmed account whose e-mail matches the
-- application), rejecting records a reason the applicant can read. Suspending is the existing organization status.
--
-- WHAT THIS ADDS: two functions for SIGNED-IN users only (never anon):
--   rpc_my_application_submit  creates a 'new' application owned by the caller (created_by = caller). The contact e-mail is the caller's CONFIRMED auth e-mail, read here, never taken from the client.
--   rpc_my_application_get     the caller's latest self-service application and whether they already belong to an organization.
-- WHAT IT DOES NOT CHANGE: no table, no existing function, no grant of an existing object. The anon-executable set stays exactly the five key-authenticated functions.
--
-- ABUSE LIMITS: signed-in and e-mail-confirmed only; staff members cannot apply; a user who already belongs to an organization cannot apply; one open application at a time; at most 5 in total per user.
-- Sign-up volume itself is limited by Supabase Auth (e-mail confirmation and its rate limits); a CAPTCHA and a broader rate limit are P10 items.

-- 1. Functions ------------------------------------------------------------------------------------------------------------------------
create function public.rpc_my_application_submit(p_company text, p_contact_name text, p_phone text, p_website text, p_business_type text, p_state text, p_monthly_volume text,
                                                 p_products text, p_contact_method text, p_notes text, p_attest boolean) returns jsonb
language plpgsql volatile security definer set search_path = ''
as $$
declare
  v_uid     uuid := (select auth.uid());
  v_email   text;
  v_co      text := btrim(coalesce(p_company, ''));
  v_cn      text := btrim(coalesce(p_contact_name, ''));
  v_type    text := btrim(coalesce(p_business_type, ''));
  v_state   text := btrim(coalesce(p_state, ''));
  v_vol     text := btrim(coalesce(p_monthly_volume, ''));
  v_prod    text := btrim(coalesce(p_products, ''));
  v_method  text := btrim(coalesce(p_contact_method, ''));
  v_notes   text := btrim(coalesce(p_notes, ''));
  v_msg     text;
  v_id      uuid;
begin
  if v_uid is null then return jsonb_build_object('ok', false, 'code', 'forbidden'); end if;
  if char_length(v_co) not between 1 and 200 or char_length(v_cn) not between 1 and 120 or char_length(coalesce(p_phone, '')) > 40 or char_length(coalesce(p_website, '')) > 200
     or char_length(v_type) not between 1 and 80 or char_length(v_state) not between 1 and 80 or char_length(v_vol) not between 1 and 80 or char_length(v_prod) not between 1 and 500
     or char_length(v_method) > 40 or char_length(v_notes) > 800 then
    raise exception 'invalid arguments' using errcode = '22023';
  end if;
  if p_attest is distinct from true then return jsonb_build_object('ok', false, 'code', 'attestation_required'); end if;

  select u.email into v_email from auth.users u
   where u.id = v_uid and u.email_confirmed_at is not null and u.deleted_at is null and (u.banned_until is null or u.banned_until <= now());
  if v_email is null then return jsonb_build_object('ok', false, 'code', 'email_not_confirmed'); end if;
  v_email := lower(btrim(v_email));
  if char_length(v_email) > 254 or v_email !~ '^[^@[:space:]]+@[^@[:space:]]+$' then return jsonb_build_object('ok', false, 'code', 'email_not_confirmed'); end if;

  if exists (select 1 from public.staff_members s where s.user_id = v_uid) then return jsonb_build_object('ok', false, 'code', 'forbidden'); end if;
  if exists (select 1 from public.organization_members m where m.user_id = v_uid and m.status = 'active') then return jsonb_build_object('ok', false, 'code', 'already_in_organization'); end if;

  -- One caller at a time, so two concurrent submissions cannot both pass the checks below.
  perform pg_advisory_xact_lock(hashtextextended('self-application:' || v_uid::text, 0));
  if exists (select 1 from public.organization_applications a where a.created_by = v_uid and a.status = 'new') then return jsonb_build_object('ok', false, 'code', 'already_pending'); end if;
  if (select count(*) from public.organization_applications a where a.created_by = v_uid) >= 5 then return jsonb_build_object('ok', false, 'code', 'too_many_applications'); end if;

  v_msg := 'Self-service application' || E'\n' || 'Business type: ' || v_type || E'\n' || 'State: ' || v_state || E'\n' || 'Expected monthly volume: ' || v_vol || E'\n'
        || 'Products of interest: ' || v_prod || E'\n' || 'Preferred contact method: ' || coalesce(nullif(v_method, ''), 'not given') || E'\n'
        || 'Research-use attestation: accepted' || case when v_notes = '' then '' else E'\n' || 'Notes: ' || v_notes end;

  insert into public.organization_applications (company_name, contact_name, contact_email, phone, website, message, created_by)
  values (v_co, v_cn, v_email, nullif(btrim(coalesce(p_phone, '')), ''), nullif(btrim(coalesce(p_website, '')), ''), v_msg, v_uid) returning id into v_id;
  perform private.write_audit(v_uid, 'organization_user', 'application.submit', 'success', null, 'application', v_id::text, jsonb_build_object('source', 'self'));
  return jsonb_build_object('ok', true, 'code', 'submitted', 'id', v_id);
end;
$$;

create function public.rpc_my_application_get() returns jsonb
language plpgsql stable security definer set search_path = ''
as $$
declare
  v_uid uuid := (select auth.uid());
begin
  if v_uid is null then return jsonb_build_object('ok', false, 'code', 'forbidden'); end if;
  return jsonb_build_object('ok', true,
    'is_staff', exists (select 1 from public.staff_members s where s.user_id = v_uid),
    'is_member', exists (select 1 from public.organization_members m where m.user_id = v_uid and m.status = 'active'),
    'application', (select jsonb_build_object('id', a.id, 'company_name', a.company_name, 'status', a.status, 'created_at', a.created_at, 'reviewed_at', a.reviewed_at,
                                              'review_note', case when a.status = 'rejected' then a.review_note else null end)
                      from public.organization_applications a where a.created_by = v_uid order by a.created_at desc limit 1));
end;
$$;

-- 2. Grants (signed-in users only) -------------------------------------------------------------------------------------------------------
revoke all on function public.rpc_my_application_submit(text, text, text, text, text, text, text, text, text, text, boolean), public.rpc_my_application_get() from public, anon, authenticated, service_role;
grant execute on function public.rpc_my_application_submit(text, text, text, text, text, text, text, text, text, text, boolean), public.rpc_my_application_get() to authenticated;

-- 3. Self-check -------------------------------------------------------------------------------------------------------------------------
do $$
begin
  if (select count(*) from pg_proc pr join pg_namespace n on n.oid = pr.pronamespace
       where n.nspname = 'public' and pr.proname in ('rpc_my_application_submit', 'rpc_my_application_get')
         and pr.prosecdef and has_function_privilege('authenticated', pr.oid, 'execute') and not has_function_privilege('anon', pr.oid, 'execute')
         and not has_function_privilege('service_role', pr.oid, 'execute') and not has_function_privilege('public', pr.oid, 'execute')
         and exists (select 1 from unnest(pr.proconfig) c where regexp_replace(c, '[\s"'']', '', 'g') ~* '^search_path=$')) <> 2 then
    raise exception 'self-check: definer, search_path or grant state is wrong';
  end if;
  if (select array_agg(pr.proname::text order by pr.proname) from pg_proc pr join pg_namespace n on n.oid = pr.pronamespace where n.nspname = 'public' and has_function_privilege('anon', pr.oid, 'execute'))
     is distinct from array['rpc_api_order_create', 'rpc_api_order_get', 'rpc_api_orders_list', 'rpc_worker_claim_deliveries', 'rpc_worker_record_result'] then
    raise exception 'self-check: the anon-executable set changed (it must stay exactly the five key-authenticated RPCs)';
  end if;
end;
$$;
