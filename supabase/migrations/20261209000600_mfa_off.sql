-- 20261209000600_mfa_off.sql
-- Owner decision (2026-12-09): no authenticator (MFA) for now. Staff access needs a signed-in, ACTIVE staff member with a role;
-- capabilities are still checked by every staff RPC. Only these two functions change, so turning MFA back on means restoring
-- their previous bodies (20261108000002 staff_session_ok, 20261207000100 step_up_ok) and the sign-in redirect.
create or replace function private.staff_session_ok() returns boolean
language sql stable security definer set search_path = ''
as $$
  select exists (
           select 1 from public.staff_members s
            where s.user_id = (select auth.uid()) and s.status = 'active'
              and exists (select 1 from public.staff_roles r where r.user_id = s.user_id)
         );
$$;

create or replace function private.step_up_ok() returns boolean
language sql stable set search_path = ''
as $$
  select (select auth.uid()) is not null;
$$;
