-- The audit log screen shows who acted. Only staff holding audit.read can call this function (unchanged).

create or replace function public.rpc_admin_audit_list(p_action_prefix text default null, p_organization_id uuid default null, p_limit integer default 100) returns jsonb
language plpgsql volatile security definer set search_path = ''
as $$
declare
  v_gate   text;
  v_prefix text := nullif(btrim(coalesce(p_action_prefix, '')), '');
begin
  v_gate := private.staff_gate('audit.read', 'staff.audit.list', false, 'audit', null);
  if v_gate <> 'ok' then return jsonb_build_object('ok', false, 'code', v_gate); end if;
  if v_prefix is not null and (char_length(v_prefix) > 40 or v_prefix !~ '^[a-z._]+$') then raise exception 'invalid arguments' using errcode = '22023'; end if;
  return jsonb_build_object('ok', true, 'events',
    (select coalesce(jsonb_agg(jsonb_build_object('id', e.id, 'occurred_at', e.occurred_at, 'actor_kind', e.actor_kind, 'actor_email', u.email, 'actor_roles', to_jsonb(e.actor_roles), 'action', e.action, 'outcome', e.outcome,
                                                  'organization_name', g.name, 'subject_type', e.subject_type, 'subject_id', e.subject_id, 'detail', e.detail) order by e.occurred_at desc, e.id), '[]'::jsonb)
       from (select x.id, x.actor_user_id, x.occurred_at, x.actor_kind, x.actor_roles, x.action, x.outcome, x.organization_id, x.subject_type, x.subject_id, x.detail from public.audit_events x
              where (v_prefix is null or left(x.action, char_length(v_prefix)) = v_prefix) and (p_organization_id is null or x.organization_id = p_organization_id)
              order by x.occurred_at desc, x.id limit least(greatest(coalesce(p_limit, 100), 1), 300)) e left join public.organizations g on g.id = e.organization_id left join auth.users u on u.id = e.actor_user_id));
end;
$$;
