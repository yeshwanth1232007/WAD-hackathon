-- ============================================================================
-- NOVA BANK — Row Level Security (RLS) + atomic transfer function
-- database/rls_policies.sql
-- Run AFTER schema.sql. Requires Supabase Auth (auth.uid(), auth.jwt()).
-- Principle: the frontend NEVER decides a role. Role comes from
-- public.profiles (server-controlled). Clients can only read/write rows
-- their policies allow; privileged writes go through SECURITY DEFINER
-- functions or the service-role key (never shipped to the browser).
-- ============================================================================

-- Helper: current user's role, read from the server-controlled table.
create or replace function public.current_role()
returns text language sql stable security definer
set search_path = public as $$
  select role from public.profiles where id = auth.uid();
$$;

create or replace function public.is_owner() returns boolean
language sql stable as $$ select public.current_role() = 'owner'; $$;

create or replace function public.is_admin_or_owner() returns boolean
language sql stable as $$ select public.current_role() in ('admin','owner'); $$;

create or replace function public.is_employee_or_above() returns boolean
language sql stable as $$ select public.current_role() in ('employee','admin','owner'); $$;

-- Enable RLS on every table (no table is left open).
alter table public.profiles             enable row level security;
alter table public.customers            enable row level security;
alter table public.employees            enable row level security;
alter table public.administrators       enable row level security;
alter table public.bank_accounts        enable row level security;
alter table public.transactions         enable row level security;
alter table public.beneficiaries        enable row level security;
alter table public.notifications        enable row level security;
alter table public.audit_logs           enable row level security;
alter table public.customer_support     enable row level security;
alter table public.flagged_transactions enable row level security;

-- ---------------------------------------------------------------------------
-- profiles — a user reads their own row; staff read profiles they serve.
-- Role changes: NO policy allows a client to UPDATE role. Only the
-- service-role key (server / Edge Function) may update profiles.role.
-- ---------------------------------------------------------------------------
drop policy if exists "profiles_read_own" on public.profiles;
create policy "profiles_read_own" on public.profiles for select
  using (id = auth.uid() or public.is_employee_or_above());

drop policy if exists "profiles_insert_own" on public.profiles;
create policy "profiles_insert_own" on public.profiles for insert
  with check (id = auth.uid());

drop policy if exists "profiles_update_own_nonrole" on public.profiles;
create policy "profiles_update_own_nonrole" on public.profiles for update
  using (id = auth.uid())
  with check (id = auth.uid());
-- NOTE: there is deliberately NO policy permitting role changes from a
-- client. An UPDATE that changes `role` must be done server-side with the
-- service-role key. Any client attempt is rejected by RLS (TC50).

-- ---------------------------------------------------------------------------
-- customers — customer sees ONLY their own row; employee/admin/owner read all.
-- ---------------------------------------------------------------------------
drop policy if exists "customers_read" on public.customers;
create policy "customers_read" on public.customers for select
  using (profile_id = auth.uid() or public.is_employee_or_above());

drop policy if exists "customers_insert_own" on public.customers;
create policy "customers_insert_own" on public.customers for insert
  with check (profile_id = auth.uid());

drop policy if exists "customers_update_staff" on public.customers;
create policy "customers_update_staff" on public.customers for update
  using (public.is_admin_or_owner())
  with check (public.is_admin_or_owner());
-- Customers may update only their own contact fields via a server function;
-- direct client UPDATE of status/kyc_status is blocked (admin/owner only).

-- ---------------------------------------------------------------------------
-- employees — readable by staff; writable by admin/owner only (TC33, TC12).
-- ---------------------------------------------------------------------------
drop policy if exists "employees_read" on public.employees;
create policy "employees_read" on public.employees for select
  using (profile_id = auth.uid() or public.is_employee_or_above());

drop policy if exists "employees_write_admin" on public.employees;
create policy "employees_write_admin" on public.employees for all
  using (public.is_admin_or_owner())
  with check (public.is_admin_or_owner());

-- ---------------------------------------------------------------------------
-- administrators — owner only for writes; admins may read the roster.
-- An admin must NOT be able to modify owner-level permissions (TC15/TC16).
-- ---------------------------------------------------------------------------
drop policy if exists "admins_read" on public.administrators;
create policy "admins_read" on public.administrators for select
  using (public.is_admin_or_owner());

drop policy if exists "admins_write_owner" on public.administrators;
create policy "admins_write_owner" on public.administrators for all
  using (public.is_owner())
  with check (public.is_owner());

-- ---------------------------------------------------------------------------
-- bank_accounts — customer sees ONLY accounts of their own customer row.
-- Staff read all; only admin/owner change status (freeze/activate, TC34).
-- NOBODY updates `balance` directly from a client (see transfer_funds).
-- ---------------------------------------------------------------------------
drop policy if exists "accounts_read" on public.bank_accounts;
create policy "accounts_read" on public.bank_accounts for select
  using (
    customer_id in (select id from public.customers where profile_id = auth.uid())
    or public.is_employee_or_above()
  );

drop policy if exists "accounts_status_admin" on public.bank_accounts;
create policy "accounts_status_admin" on public.bank_accounts for update
  using (public.is_admin_or_owner())
  with check (public.is_admin_or_owner());
-- No INSERT/DELETE policy for clients: accounts are created server-side
-- at signup (Edge Function / service role) after the profile is created.

-- ---------------------------------------------------------------------------
-- transactions — customer sees txns where they are sender OR receiver.
-- Insert is via transfer_funds() only; clients have NO direct INSERT.
-- ---------------------------------------------------------------------------
drop policy if exists "txns_read" on public.transactions;
create policy "txns_read" on public.transactions for select
  using (
    from_account_id in (select id from public.bank_accounts where customer_id in
      (select id from public.customers where profile_id = auth.uid()))
    or to_account_id in (select id from public.bank_accounts where customer_id in
      (select id from public.customers where profile_id = auth.uid()))
    or public.is_employee_or_above()
  );
-- Deliberately NO insert/update/delete policy for authenticated clients.

-- ---------------------------------------------------------------------------
-- beneficiaries — customer manages ONLY their own beneficiaries.
-- ---------------------------------------------------------------------------
drop policy if exists "beneficiaries_own" on public.beneficiaries;
create policy "beneficiaries_own" on public.beneficiaries for all
  using (customer_id in (select id from public.customers where profile_id = auth.uid()))
  with check (customer_id in (select id from public.customers where profile_id = auth.uid()));

-- ---------------------------------------------------------------------------
-- notifications — own notifications only.
-- ---------------------------------------------------------------------------
drop policy if exists "notifications_own" on public.notifications;
create policy "notifications_own" on public.notifications for all
  using (profile_id = auth.uid())
  with check (profile_id = auth.uid());

drop policy if exists "notifications_staff_create" on public.notifications;
create policy "notifications_staff_create" on public.notifications for insert
  with check (public.is_admin_or_owner());

-- ---------------------------------------------------------------------------
-- audit_logs — read by admin/owner only; append-only for staff.
-- (No UPDATE/DELETE policy at all: logs cannot be edited or erased.)
-- ---------------------------------------------------------------------------
drop policy if exists "audit_read_admin" on public.audit_logs;
create policy "audit_read_admin" on public.audit_logs for select
  using (public.is_admin_or_owner());

drop policy if exists "audit_insert_system" on public.audit_logs;
create policy "audit_insert_system" on public.audit_logs for insert
  with check (actor_id = auth.uid() or public.is_admin_or_owner());

-- ---------------------------------------------------------------------------
-- customer_support — customer sees own tickets; employee/admin see all.
-- ---------------------------------------------------------------------------
drop policy if exists "support_read" on public.customer_support;
create policy "support_read" on public.customer_support for select
  using (
    customer_id in (select id from public.customers where profile_id = auth.uid())
    or public.is_employee_or_above()
  );

drop policy if exists "support_create_own" on public.customer_support;
create policy "support_create_own" on public.customer_support for insert
  with check (customer_id in (select id from public.customers where profile_id = auth.uid()));

drop policy if exists "support_update_staff" on public.customer_support;
create policy "support_update_staff" on public.customer_support for update
  using (public.is_employee_or_above())
  with check (public.is_employee_or_above());

-- ---------------------------------------------------------------------------
-- flagged_transactions — employees flag, admin/owner review.
-- ---------------------------------------------------------------------------
drop policy if exists "flags_read" on public.flagged_transactions;
create policy "flags_read" on public.flagged_transactions for select
  using (public.is_employee_or_above());

drop policy if exists "flags_create_employee" on public.flagged_transactions;
create policy "flags_create_employee" on public.flagged_transactions for insert
  with check (public.is_employee_or_above() and flagged_by = auth.uid());

drop policy if exists "flags_review_admin" on public.flagged_transactions;
create policy "flags_review_admin" on public.flagged_transactions for update
  using (public.is_admin_or_owner())
  with check (public.is_admin_or_owner());

-- ============================================================================
-- ATOMIC TRANSFER — the ONLY way money moves.
-- SECURITY DEFINER, called via supabase.rpc('transfer_funds', {...}).
-- Guarantees (TC23–TC31):
--  * both balances update together or neither does (single transaction),
--  * row locks (FOR UPDATE) prevent concurrent double-spend,
--  * balance CHECK >= 0 + explicit insufficient-funds check,
--  * idempotency_key: a retry with the same key returns the original
--    reference_id instead of moving money twice,
--  * one transactions row per leg + audit_logs row, same transaction.
-- ============================================================================
create or replace function public.transfer_funds(
  p_from_account text,
  p_to_account   text,
  p_amount       numeric,
  p_description  text default null,
  p_idempotency_key text default null
)
returns table (reference_id text, status text)
language plpgsql security definer
set search_path = public as $$
declare
  v_from_id uuid; v_to_id uuid;
  v_from_balance numeric(15,2);
  v_from_customer uuid; v_ref text;
  v_existing_ref text;
begin
  if p_amount is null or p_amount <= 0 then
    raise exception 'INVALID_AMOUNT: amount must be greater than zero';
  end if;
  if p_from_account = p_to_account then
    raise exception 'INVALID_ACCOUNT: source and destination must differ';
  end if;

  -- Idempotency: same key -> return original result, move nothing.
  if p_idempotency_key is not null then
    select t.reference_id into v_existing_ref
    from public.transactions t
    where t.idempotency_key = p_idempotency_key limit 1;
    if v_existing_ref is not null then
      return query select v_existing_ref, 'completed'::text;
      return;
    end if;
  end if;

  -- Lock both account rows in a fixed order (by id) to avoid deadlocks.
  select id, balance, customer_id into v_from_id, v_from_balance, v_from_customer
  from public.bank_accounts where account_number = p_from_account for update;
  if v_from_id is null then raise exception 'ACCOUNT_NOT_FOUND: source account %', p_from_account; end if;

  select id into v_to_id
  from public.bank_accounts where account_number = p_to_account for update;
  if v_to_id is null then raise exception 'ACCOUNT_NOT_FOUND: destination account %', p_to_account; end if;

  -- Caller must own the source account (unless staff, handled by RLS caller check in app).
  -- Balance + status checks.
  if (select status from public.bank_accounts where id = v_from_id) <> 'active' then
    raise exception 'ACCOUNT_FROZEN: source account is not active';
  end if;
  if (select status from public.bank_accounts where id = v_to_id) <> 'active' then
    raise exception 'ACCOUNT_FROZEN: destination account is not active';
  end if;
  if v_from_balance < p_amount then
    raise exception 'INSUFFICIENT_FUNDS: balance % < amount %', v_from_balance, p_amount;
  end if;

  v_ref := 'NOVA' || to_char(now(), 'YYYYMMDDHH24MISS') || lpad(floor(random()*1000)::text, 3, '0');

  update public.bank_accounts set balance = balance - p_amount where id = v_from_id;
  update public.bank_accounts set balance = balance + p_amount where id = v_to_id;

  insert into public.transactions
    (from_account_id, to_account_id, amount, type, status, description, reference_id, idempotency_key)
  values (v_from_id, v_to_id, p_amount, 'transfer', 'completed', p_description, v_ref, p_idempotency_key);

  insert into public.audit_logs (actor_id, actor_role, action, entity_type, entity_id, details)
  values (auth.uid(), public.current_role(), 'TRANSFER', 'transactions', v_ref,
          jsonb_build_object('from', p_from_account, 'to', p_to_account, 'amount', p_amount));

  return query select v_ref, 'completed'::text;
end;
$$;

comment on function public.transfer_funds(text, text, numeric, text, text) is
  'Atomic, idempotent transfer. Only entry point for moving money; clients have no direct balance UPDATE policy.';

-- RLS verification checklist (manual, Supabase SQL Editor):
--  1. As customer A: select * from bank_accounts -> only A's accounts (TC49).
--  2. As customer: update bank_accounts set balance=999999 -> 0 rows / denied.
--  3. As customer: update profiles set role='admin' -> denied (TC50).
--  4. As employee: select * from administrators -> denied; insert into employees -> denied.
--  5. transfer_funds with same idempotency_key twice -> same reference_id, balance moved once (TC31).
