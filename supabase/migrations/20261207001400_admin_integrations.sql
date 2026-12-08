-- Staff view of customer webhook endpoints and store connections, and a staff switch for a webhook endpoint. Signing keys are never returned.

create function public.rpc_admin_integrations_list() returns jsonb
language plpgsql volatile security definer set search_path = ''
as $$
declare
  v_gate text;
begin
  v_gate := private.staff_gate('org.read', 'staff.api.integrations.list', false, 'webhook_endpoint', null);
  if v_gate <> 'ok' then return jsonb_build_object('ok', false, 'code', v_gate); end if;
  return jsonb_build_object('ok', true,
    'endpoints', (select coalesce(jsonb_agg(jsonb_build_object('id', e.id, 'organization_id', g.id, 'organization_name', g.name, 'organization_code', g.code, 'url', e.url, 'events', to_jsonb(e.events), 'active', e.active, 'created_at', e.created_at,
                                                               'delivered', (select count(*)::int from public.webhook_deliveries d where d.endpoint_id = e.id and d.status = 'delivered'),
                                                               'failed', (select count(*)::int from public.webhook_deliveries d where d.endpoint_id = e.id and d.status = 'failed'),
                                                               'pending', (select count(*)::int from public.webhook_deliveries d where d.endpoint_id = e.id and d.status = 'pending'))
                                          order by e.created_at desc), '[]'::jsonb)
                    from (select x.id, x.organization_id, x.url, x.events, x.active, x.created_at from public.webhook_endpoints x order by x.created_at desc limit 200) e
                    join public.organizations g on g.id = e.organization_id),
    'connections', (select coalesce(jsonb_agg(jsonb_build_object('organization_id', g.id, 'organization_name', g.name, 'organization_code', g.code, 'method', c.method, 'store_url', c.store_url,
                                                                 'webhook_url', c.webhook_url, 'notes', c.notes, 'status', c.status, 'review_reason', c.review_reason, 'updated_at', c.updated_at)
                                            order by c.updated_at desc), '[]'::jsonb)
                      from (select x.organization_id, x.method, x.store_url, x.webhook_url, x.notes, x.status, x.review_reason, x.updated_at from public.store_connections x order by x.updated_at desc limit 200) c
                      join public.organizations g on g.id = c.organization_id));
end;
$$;

create function public.rpc_admin_webhook_set_active(p_id uuid, p_active boolean) returns jsonb
language plpgsql volatile security definer set search_path = ''
as $$
declare
  v_actor uuid := (select auth.uid());
  v_gate  text;
  v_org   uuid;
  v_now   boolean;
begin
  v_gate := private.staff_gate('org.manage', 'staff.api.webhook.active', false, 'webhook_endpoint', p_id::text);
  if v_gate <> 'ok' then return jsonb_build_object('ok', false, 'code', v_gate); end if;
  if p_id is null or p_active is null then raise exception 'invalid arguments' using errcode = '22023'; end if;
  select e.organization_id, e.active into v_org, v_now from public.webhook_endpoints e where e.id = p_id for update;
  if not found then return jsonb_build_object('ok', false, 'code', 'endpoint_not_found'); end if;
  if v_now = p_active then return jsonb_build_object('ok', true, 'code', 'unchanged'); end if;
  update public.webhook_endpoints set active = p_active where id = p_id;
  perform private.write_audit(v_actor, 'staff', 'staff.api.webhook.active', 'success', v_org, 'webhook_endpoint', p_id::text, jsonb_build_object('active', p_active));
  return jsonb_build_object('ok', true, 'code', 'updated');
end;
$$;

revoke all on function public.rpc_admin_integrations_list(), public.rpc_admin_webhook_set_active(uuid, boolean) from public, anon, authenticated, service_role;
grant execute on function public.rpc_admin_integrations_list(), public.rpc_admin_webhook_set_active(uuid, boolean) to authenticated;
