-- Which members of an organization switched off an optional e-mail category. Billing e-mails cannot be switched off.

create function public.rpc_notify_optouts(p_organization_id uuid, p_category text) returns jsonb
language plpgsql volatile security definer set search_path = ''
as $$
declare
  v_gate text;
begin
  if (select auth.uid()) is null then raise exception 'authentication required' using errcode = '42501'; end if;
  if p_organization_id is null or p_category is null or p_category not in ('fulfillment', 'certificates') then raise exception 'invalid arguments' using errcode = '22023'; end if;
  if not (p_organization_id in (select private.my_org_ids())) then
    v_gate := private.staff_gate('org.read', 'staff.notify.optouts', false, 'organization', p_organization_id::text);
    if v_gate <> 'ok' then return jsonb_build_object('ok', false, 'code', v_gate); end if;
  end if;
  return jsonb_build_object('ok', true, 'emails', (
    select coalesce(jsonb_agg(u.email), '[]'::jsonb)
      from public.organization_members m
      join auth.users u on u.id = m.user_id
      join public.notification_preferences np on np.user_id = m.user_id and np.category = p_category and np.enabled = false
     where m.organization_id = p_organization_id and m.status = 'active' and u.email is not null));
end;
$$;

revoke all on function public.rpc_notify_optouts(uuid, text) from public, anon, authenticated, service_role;
grant execute on function public.rpc_notify_optouts(uuid, text) to authenticated;
