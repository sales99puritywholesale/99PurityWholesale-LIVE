-- 20261207000600_application_intake_business_type.sql
-- Depends on 20261207000300 (business_type column). Self-service applications carry the business type only as a line of text in the message
-- ("Business type: Research Institution"). This fills the real business_type column from it: once for existing applications, and for every new one on insert.
-- Only ever fills an EMPTY business_type; a value a person chose is never overwritten. Unknown wording leaves it empty.

create function private.intake_business_type(p_message text) returns text
language sql immutable set search_path = ''
as $$
  select case lower(btrim(substring(p_message from '(?im)^business type:\s*(.+)$')))
    when 'compounding pharmacy' then 'pharmacy'
    when 'wellness clinic' then 'clinic'
    when 'medical spa' then 'clinic'
    when 'licensed distributor' then 'distributor'
    when 'research institution' then 'research'
    when 'functional medicine practice' then 'medical_practice'
    when 'anti-aging / longevity practice' then 'medical_practice'
    when 'other licensed professional' then 'other'
    else null end;
$$;
revoke all on function private.intake_business_type(text) from public, anon, authenticated, service_role;

create function private.fill_application_business_type() returns trigger
language plpgsql set search_path = ''
as $$
begin
  if new.business_type is null and new.message ~* '^self-service application' then new.business_type := private.intake_business_type(new.message); end if;
  return new;
end;
$$;
revoke all on function private.fill_application_business_type() from public, anon, authenticated, service_role;
create trigger applications_fill_business_type before insert on public.organization_applications for each row execute function private.fill_application_business_type();

-- One-off fill for applications that already exist (the guard trigger blocks updates of decided rows, so it is switched off for this statement only).
alter table public.organization_applications disable trigger user;
update public.organization_applications set business_type = private.intake_business_type(message)
 where business_type is null and message ~* '^self-service application' and private.intake_business_type(message) is not null;
alter table public.organization_applications enable trigger user;
