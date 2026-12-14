-- 20261214000100_open_account.sql
-- Owner decision (2026-12-14): no account approval. A signed-in person with a confirmed e-mail opens their own customer account in
-- one step and can order at once. The organization starts as 'active' and 'prepay'; the existing trigger publishes the products.
-- Refused for staff, and for anyone who has ever had a membership (so removing a member cannot be undone by the member).
create function public.rpc_my_account_open(p_name text, p_attest boolean) returns jsonb
language plpgsql volatile security definer set search_path = ''
as $$
declare
  v_actor uuid := (select auth.uid());
  v_name  text := btrim(coalesce(p_name, ''));
  v_org   uuid;
begin
  if v_actor is null then
    raise exception 'authentication required' using errcode = '42501';
  end if;
  if char_length(v_name) not between 1 and 200 or p_attest is not true then
    raise exception 'invalid arguments' using errcode = '22023';
  end if;
  if not exists (select 1 from auth.users u where u.id = v_actor and u.email_confirmed_at is not null and u.deleted_at is null
                    and (u.banned_until is null or u.banned_until <= now())) then
    return jsonb_build_object('ok', false, 'code', 'email_not_confirmed');
  end if;
  if exists (select 1 from public.staff_members s where s.user_id = v_actor) then
    return jsonb_build_object('ok', false, 'code', 'not_allowed');
  end if;
  perform pg_advisory_xact_lock(hashtextextended('account_open:' || v_actor::text, 0));
  if exists (select 1 from public.organization_members m where m.user_id = v_actor and m.status = 'active') then
    return jsonb_build_object('ok', true, 'code', 'already_open');
  end if;
  if exists (select 1 from public.organization_members m where m.user_id = v_actor) then
    return jsonb_build_object('ok', false, 'code', 'not_allowed');
  end if;
  insert into public.organizations (name, code, payment_terms)
  values (v_name, 'C-' || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 12)), 'prepay')
  returning id into v_org;
  insert into public.organization_members (organization_id, user_id, role) values (v_org, v_actor, 'owner');
  perform private.write_audit(v_actor, 'organization_user', 'org.self_open', 'success', v_org, 'organization', v_org::text,
                              jsonb_build_object('research_use_attested', true));
  return jsonb_build_object('ok', true, 'code', 'opened', 'organization_id', v_org);
end;
$$;
revoke all on function public.rpc_my_account_open(text, boolean) from public, anon, authenticated, service_role;
grant execute on function public.rpc_my_account_open(text, boolean) to authenticated;
