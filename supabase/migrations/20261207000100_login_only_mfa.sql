-- 20261207000100_login_only_mfa.sql
-- Owner decision (2026-12-07): the authenticator code is required at LOGIN only. Individual admin actions no longer ask for a
-- fresh code every time.
--
-- private.step_up_ok() used to require a TOTP verification within the last 15 minutes. It now only requires an aal2 session,
-- i.e. the login authenticator challenge was completed. Every staff RPC still calls private.staff_gate()/staff_session_ok(),
-- which require an aal2 session, an approved factor, an active staff row and the capability, so an aal1 (password-only)
-- session still cannot do anything. The signature is unchanged, so no caller needs to change.
create or replace function private.step_up_ok() returns boolean
language sql stable set search_path = ''
as $$
  select coalesce((select auth.jwt()) ->> 'aal', '') = 'aal2';
$$;
