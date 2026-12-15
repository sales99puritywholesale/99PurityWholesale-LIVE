-- P10e: an order's shipping address may carry the recipient's mobile number. Optional here (the site requires it), so the older site keeps working.
-- Run BEFORE the site that sends the number goes live. Safe to run again.
create or replace function private.shop_ship_to_ok(p_ship jsonb) returns boolean
language plpgsql immutable set search_path = ''
as $$
declare
  k text;
begin
  if p_ship is null or jsonb_typeof(p_ship) <> 'object' then return false; end if;
  for k in select jsonb_object_keys(p_ship) loop
    if k not in ('name', 'line1', 'line2', 'city', 'region', 'postal', 'country', 'phone') then return false; end if;
  end loop;
  return coalesce(
         jsonb_typeof(p_ship -> 'name') = 'string' and char_length(btrim(p_ship ->> 'name')) between 1 and 120
     and jsonb_typeof(p_ship -> 'line1') = 'string' and char_length(btrim(p_ship ->> 'line1')) between 1 and 160
     and (not (p_ship ? 'line2') or (jsonb_typeof(p_ship -> 'line2') = 'string' and char_length(p_ship ->> 'line2') <= 160))
     and jsonb_typeof(p_ship -> 'city') = 'string' and char_length(btrim(p_ship ->> 'city')) between 1 and 80
     and jsonb_typeof(p_ship -> 'region') = 'string' and char_length(btrim(p_ship ->> 'region')) between 1 and 80
     and jsonb_typeof(p_ship -> 'postal') = 'string' and char_length(btrim(p_ship ->> 'postal')) between 1 and 20
     and jsonb_typeof(p_ship -> 'country') = 'string' and (p_ship ->> 'country') ~ '^[A-Z]{2}$'
     and (not (p_ship ? 'phone') or (jsonb_typeof(p_ship -> 'phone') = 'string' and char_length(btrim(p_ship ->> 'phone')) between 1 and 40))
  , false);
end;
$$;
