-- P10f: (1) a shipping charge on every new order, set by staff; (2) an order is confirmed automatically when its invoice is fully paid.
-- Run BEFORE the site that uses it goes live (the site also works without it: no shipping charge, no automatic confirmation). Safe to run again. One transaction.
--
-- Shipping: one flat charge per order, kept in public.shop_settings (starts at $30.00 = 3000 cents). It is copied onto the order when the order is placed, so changing the charge
-- later never changes an existing order. The invoice gets a "Shipping" line, so invoice total = order total. Orders that exist already keep a shipping charge of 0.
-- Automatic confirmation: when an invoice becomes paid, its order moves from "placed" to "confirmed" (recorded in the order history as the system). Other statuses are left alone.
begin;

-- 1. The setting ---------------------------------------------------------------------------------------------------------------------------
create table if not exists public.shop_settings (
  id             boolean primary key default true check (id),   -- one row only
  shipping_cents bigint  not null default 3000 check (shipping_cents between 0 and 100000000),
  updated_at     timestamptz not null default now(),
  updated_by     uuid
);
insert into public.shop_settings (id) values (true) on conflict (id) do nothing;
alter table public.shop_settings enable row level security;
revoke all on table public.shop_settings from public, anon, authenticated, service_role;

-- 2. The charge on each order --------------------------------------------------------------------------------------------------------------
alter table public.orders add column if not exists shipping_cents bigint not null default 0 check (shipping_cents between 0 and 100000000);
alter table public.orders drop constraint if exists orders_total_matches_subtotal;
alter table public.orders add constraint orders_total_matches_subtotal check (total_cents = subtotal_cents + shipping_cents);

-- the amounts of an order stay immutable, shipping included
create or replace function private.guard_shop_orders() returns trigger
language plpgsql set search_path = ''
as $$
begin
  if tg_op = 'DELETE' then
    raise exception 'orders cannot be deleted' using errcode = '23514';
  end if;
  if new.id <> old.id or new.order_number <> old.order_number or new.organization_id <> old.organization_id or new.placed_by <> old.placed_by
     or new.idempotency_key <> old.idempotency_key or new.subtotal_cents <> old.subtotal_cents or new.shipping_cents <> old.shipping_cents or new.total_cents <> old.total_cents
     or new.currency <> old.currency or new.ship_to <> old.ship_to or new.notes is distinct from old.notes or new.created_at <> old.created_at then
    raise exception 'order identity, amounts, address and notes are immutable' using errcode = '23514';
  end if;
  if new.status <> old.status and not private.shop_order_transition_ok(old.status, new.status) then
    raise exception 'illegal order status transition' using errcode = '23514';
  end if;
  return new;
end;
$$;

-- a new order always takes the charge in force at that moment (the checkout function does not need to know about it)
create or replace function private.shop_order_add_shipping() returns trigger
language plpgsql volatile security definer set search_path = ''
as $$
begin
  new.shipping_cents := coalesce((select s.shipping_cents from public.shop_settings s where s.id), 0);
  new.total_cents := new.subtotal_cents + new.shipping_cents;
  return new;
end;
$$;
drop trigger if exists orders_add_shipping on public.orders;
create trigger orders_add_shipping before insert on public.orders for each row execute function private.shop_order_add_shipping();

-- 3. The invoice carries the shipping as its own line ---------------------------------------------------------------------------------------
create or replace function private.pay_invoice_create(p_order uuid) returns uuid
language plpgsql volatile security definer set search_path = ''
as $$
declare
  o       record;
  v_terms text;
  v_days  integer;
  v_id    uuid;
  v_sum   bigint;
begin
  select x.id, x.organization_id, x.total_cents, x.shipping_cents into o from public.orders x where x.id = p_order;
  if not found then raise exception 'order not found' using errcode = 'P0002'; end if;
  select g.payment_terms into v_terms from public.organizations g where g.id = o.organization_id;
  v_days := case when v_terms = 'prepay' then 0
                 when v_terms ~ '^net_?[0-9]{1,3}$' then regexp_replace(v_terms, '[^0-9]', '', 'g')::integer
                 else 30 end;
  if v_days > 365 then v_days := 30; end if;
  insert into public.invoices (organization_id, order_id, total_cents, terms, due_at)
  values (o.organization_id, o.id, o.total_cents, v_terms, clock_timestamp() + make_interval(days => v_days))
  returning id into v_id;
  insert into public.invoice_lines (invoice_id, line_type, description, quantity, unit_price_cents, line_total_cents)
  select v_id, 'wholesale', left(i.product_name || ' - ' || i.spec, 300), i.quantity, i.unit_price_cents, i.line_total_cents
    from public.order_items i where i.order_id = p_order;
  if o.shipping_cents > 0 then
    insert into public.invoice_lines (invoice_id, line_type, description, quantity, unit_price_cents, line_total_cents) values (v_id, 'shipping_fee', 'Shipping', 1, o.shipping_cents, o.shipping_cents);
  end if;
  select coalesce(sum(l.line_total_cents), 0) into v_sum from public.invoice_lines l where l.invoice_id = v_id;
  if v_sum <> o.total_cents then raise exception 'invoice lines do not match the order total' using errcode = '23514'; end if;
  return v_id;
end;
$$;

-- 4. Staff set the charge; every signed-in user can read it (the checkout shows it) ---------------------------------------------------------------
create or replace function public.rpc_shop_shipping_get() returns jsonb
language plpgsql stable security definer set search_path = ''
as $$
begin
  if (select auth.uid()) is null then raise exception 'authentication required' using errcode = '42501'; end if;
  return jsonb_build_object('ok', true, 'shipping_cents', coalesce((select s.shipping_cents from public.shop_settings s where s.id), 0));
end;
$$;

create or replace function public.rpc_admin_shipping_set(p_cents integer) returns jsonb
language plpgsql volatile security definer set search_path = ''
as $$
declare
  v_actor uuid := (select auth.uid());
  v_gate  text;
  v_old   bigint;
begin
  v_gate := private.staff_gate('org.manage', 'staff.shipping.set', true, 'shop_settings', 'shipping');
  if v_gate <> 'ok' then return jsonb_build_object('ok', false, 'code', v_gate); end if;
  if p_cents is null or p_cents not between 0 and 100000000 then raise exception 'invalid arguments' using errcode = '22023'; end if;
  select s.shipping_cents into v_old from public.shop_settings s where s.id for update;
  update public.shop_settings set shipping_cents = p_cents, updated_at = now(), updated_by = v_actor where id;
  perform private.write_audit(v_actor, 'staff', 'staff.shipping.set', 'success', null, 'shop_settings', 'shipping', jsonb_build_object('old_cents', v_old, 'new_cents', p_cents));
  return jsonb_build_object('ok', true, 'code', 'updated');
end;
$$;

-- 5. Paid invoice => confirmed order -------------------------------------------------------------------------------------------------------
alter table public.order_events drop constraint if exists order_events_actor_kind_check;
alter table public.order_events add constraint order_events_actor_kind_check check (actor_kind in ('staff', 'organization_user', 'system'));

create or replace function private.pay_invoice_paid_confirms_order() returns trigger
language plpgsql volatile security definer set search_path = ''
as $$
begin
  if new.status = 'paid' and old.status <> 'paid' and new.order_id is not null then
    update public.orders set status = 'confirmed', updated_at = clock_timestamp() where id = new.order_id and status = 'placed';
    if found then
      insert into public.order_events (order_id, from_status, to_status, actor_user_id, actor_kind, note) values (new.order_id, 'placed', 'confirmed', null, 'system', 'Invoice paid');
    end if;
  end if;
  return null;
end;
$$;
drop trigger if exists invoices_paid_confirms_order on public.invoices;
create trigger invoices_paid_confirms_order after update of status on public.invoices for each row execute function private.pay_invoice_paid_confirms_order();

-- 6. Rights ---------------------------------------------------------------------------------------------------------------------------------
revoke all on function private.shop_order_add_shipping(), private.pay_invoice_paid_confirms_order(), private.guard_shop_orders(), private.pay_invoice_create(uuid) from public, anon, authenticated, service_role;
revoke all on function public.rpc_shop_shipping_get(), public.rpc_admin_shipping_set(integer) from public, anon, authenticated, service_role;
grant execute on function public.rpc_shop_shipping_get(), public.rpc_admin_shipping_set(integer) to authenticated;

-- 7. Self-check ---------------------------------------------------------------------------------------------------------------------------
do $$
begin
  if has_table_privilege('anon', 'public.shop_settings', 'select') or has_table_privilege('authenticated', 'public.shop_settings', 'select') then raise exception 'self-check: shop_settings is readable by an API role'; end if;
  if not (select c.relrowsecurity from pg_class c where c.oid = 'public.shop_settings'::regclass) then raise exception 'self-check: RLS not enabled on shop_settings'; end if;
  if exists (select 1 from public.orders o where o.total_cents <> o.subtotal_cents + o.shipping_cents) then raise exception 'self-check: an order total is wrong'; end if;
  if (select count(*) from public.shop_settings) <> 1 then raise exception 'self-check: shop_settings must hold exactly one row'; end if;
end;
$$;

commit;
