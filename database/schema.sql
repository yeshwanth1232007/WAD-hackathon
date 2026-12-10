-- ============================================================================
-- NOVA BANK — Online Banking Management System
-- database/schema.sql
-- PostgreSQL / Supabase schema
-- Team C3-16: Vinayak (R25EJ177), Yeshwanth (R25EJ178),
--             Yukta (R25EJ179), Shashank (R26EJ170)
-- Money is ALWAYS numeric(15,2) — never float / double precision.
-- Run order: schema.sql -> rls_policies.sql -> seed.sql
-- In Supabase: SQL Editor > paste this file > Run. Or: psql "$DATABASE_URL" -f schema.sql
-- ============================================================================

create extension if not exists "pgcrypto";

-- ---------------------------------------------------------------------------
-- Helper: updated_at maintenance
-- ---------------------------------------------------------------------------
create or replace function public.set_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- ---------------------------------------------------------------------------
-- 1. profiles — server-controlled identity + role (single source of truth)
--    id MUST match auth.users.id. Role is NEVER taken from frontend metadata.
-- ---------------------------------------------------------------------------
create table if not exists public.profiles (
  id          uuid primary key references auth.users (id) on delete cascade,
  email       citext not null unique,
  full_name   text not null check (char_length(trim(full_name)) >= 2),
  role        text not null default 'customer'
              check (role in ('customer','employee','admin','owner')),
  phone       text,
  is_active   boolean not null default true,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);
comment on table public.profiles is 'One row per auth user. role is server-controlled; only service-role / owner may change it (see rls_policies.sql).';
create index if not exists idx_profiles_role on public.profiles (role);
create index if not exists idx_profiles_email on public.profiles (email);
drop trigger if exists trg_profiles_updated_at on public.profiles;
create trigger trg_profiles_updated_at before update on public.profiles
  for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------------
-- 2. customers
-- ---------------------------------------------------------------------------
create table if not exists public.customers (
  id           uuid primary key default gen_random_uuid(),
  profile_id   uuid not null unique references public.profiles (id) on delete cascade,
  full_name    text not null,
  email        citext not null unique,
  phone        text,
  date_of_birth date,
  address      text,
  kyc_status   text not null default 'pending'
               check (kyc_status in ('pending','verified','rejected')),
  status       text not null default 'active'
               check (status in ('active','inactive','frozen')),
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);
comment on table public.customers is 'Customer master record. One customer = one profile (1:1).';
create index if not exists idx_customers_email on public.customers (email);
create index if not exists idx_customers_status on public.customers (status);
drop trigger if exists trg_customers_updated_at on public.customers;
create trigger trg_customers_updated_at before update on public.customers
  for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------------
-- 3. employees
-- ---------------------------------------------------------------------------
create table if not exists public.employees (
  id           uuid primary key default gen_random_uuid(),
  profile_id   uuid not null unique references public.profiles (id) on delete cascade,
  employee_code text not null unique,
  full_name    text not null,
  email        citext not null unique,
  department   text not null default 'Customer Service',
  designation  text,
  status       text not null default 'active'
               check (status in ('active','inactive','suspended')),
  created_by   uuid references public.profiles (id),
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);
comment on table public.employees is 'Employees are provisioned by an admin only — no public registration.';
create index if not exists idx_employees_code on public.employees (employee_code);
drop trigger if exists trg_employees_updated_at on public.employees;
create trigger trg_employees_updated_at before update on public.employees
  for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------------
-- 4. administrators
-- ---------------------------------------------------------------------------
create table if not exists public.administrators (
  id           uuid primary key default gen_random_uuid(),
  profile_id   uuid not null unique references public.profiles (id) on delete cascade,
  full_name    text not null,
  email        citext not null unique,
  admin_level  text not null default 'admin' check (admin_level in ('admin','owner')),
  status       text not null default 'active'
               check (status in ('active','inactive')),
  created_by   uuid references public.profiles (id),
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);
comment on table public.administrators is 'Admins (admin_level=admin) and the owner (admin_level=owner). Owner rows are preconfigured only.';
create index if not exists idx_admins_level on public.administrators (admin_level);
drop trigger if exists trg_admins_updated_at on public.administrators;
create trigger trg_admins_updated_at before update on public.administrators
  for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------------
-- 5. bank_accounts — a customer can have MANY accounts
-- ---------------------------------------------------------------------------
create table if not exists public.bank_accounts (
  id             uuid primary key default gen_random_uuid(),
  customer_id    uuid not null references public.customers (id) on delete restrict,
  account_number text not null unique check (account_number ~ '^[0-9]{10,16}$'),
  account_type   text not null
                 check (account_type in ('savings','current','salary','fixed_deposit')),
  balance        numeric(15,2) not null default 0.00 check (balance >= 0),
  currency       text not null default 'INR' check (currency = 'INR'),
  status         text not null default 'active'
                 check (status in ('active','frozen','closed')),
  ifsc           text not null default 'NOVA0001234',
  branch         text not null default 'Bengaluru Main',
  opened_at      timestamptz not null default now(),
  created_at     timestamptz not null default now(),
  updated_at     timestamptz not null default now()
);
comment on table public.bank_accounts is 'balance is numeric(15,2) with CHECK >= 0. Never updated by clients directly — only via transfer_funds().';
create index if not exists idx_accounts_customer on public.bank_accounts (customer_id);
create index if not exists idx_accounts_number on public.bank_accounts (account_number);
create index if not exists idx_accounts_status on public.bank_accounts (status);
drop trigger if exists trg_accounts_updated_at on public.bank_accounts;
create trigger trg_accounts_updated_at before update on public.bank_accounts
  for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------------
-- 6. transactions — every money movement is a row; balances are derived
--    from these rows in the app and enforced by transfer_funds().
-- ---------------------------------------------------------------------------
create table if not exists public.transactions (
  id              uuid primary key default gen_random_uuid(),
  from_account_id uuid references public.bank_accounts (id) on delete restrict,
  to_account_id   uuid references public.bank_accounts (id) on delete restrict,
  amount          numeric(15,2) not null check (amount > 0),
  type            text not null
                  check (type in ('credit','debit','transfer')),
  status          text not null default 'completed'
                  check (status in ('pending','completed','failed','reversed')),
  description     text,
  reference_id    text not null unique,
  idempotency_key text unique,
  created_at      timestamptz not null default now(),
  constraint txn_needs_an_account
    check (from_account_id is not null or to_account_id is not null),
  constraint txn_not_self
    check (from_account_id is distinct from to_account_id)
);
comment on table public.transactions is 'Credit: to_account only. Debit: from_account only. Transfer: both. reference_id + idempotency_key prevent duplicate execution (TC31).';
create index if not exists idx_txn_from on public.transactions (from_account_id, created_at desc);
create index if not exists idx_txn_to on public.transactions (to_account_id, created_at desc);
create index if not exists idx_txn_ref on public.transactions (reference_id);
create index if not exists idx_txn_created on public.transactions (created_at desc);

-- ---------------------------------------------------------------------------
-- 7. beneficiaries
-- ---------------------------------------------------------------------------
create table if not exists public.beneficiaries (
  id              uuid primary key default gen_random_uuid(),
  customer_id     uuid not null references public.customers (id) on delete cascade,
  nickname        text not null,
  beneficiary_name text not null,
  account_number  text not null check (account_number ~ '^[0-9]{10,16}$'),
  ifsc            text,
  bank_name       text not null default 'NOVA BANK',
  is_verified     boolean not null default false,
  created_at      timestamptz not null default now(),
  constraint uq_beneficiary_per_customer
    unique (customer_id, account_number)
);
create index if not exists idx_beneficiaries_customer on public.beneficiaries (customer_id);

-- ---------------------------------------------------------------------------
-- 8. notifications
-- ---------------------------------------------------------------------------
create table if not exists public.notifications (
  id          uuid primary key default gen_random_uuid(),
  profile_id  uuid not null references public.profiles (id) on delete cascade,
  title       text not null,
  message     text not null,
  type        text not null default 'info'
              check (type in ('info','transaction','security','alert','system')),
  is_read     boolean not null default false,
  created_at  timestamptz not null default now()
);
create index if not exists idx_notifications_profile on public.notifications (profile_id, created_at desc);

-- ---------------------------------------------------------------------------
-- 9. audit_logs — append-only in practice (no UPDATE/DELETE policy for staff)
-- ---------------------------------------------------------------------------
create table if not exists public.audit_logs (
  id          uuid primary key default gen_random_uuid(),
  actor_id    uuid references public.profiles (id) on delete set null,
  actor_role  text,
  action      text not null,
  entity_type text,
  entity_id   text,
  details     jsonb,
  ip_address  text,
  created_at  timestamptz not null default now()
);
create index if not exists idx_audit_actor on public.audit_logs (actor_id, created_at desc);
create index if not exists idx_audit_action on public.audit_logs (action, created_at desc);

-- ---------------------------------------------------------------------------
-- 10. customer_support
-- ---------------------------------------------------------------------------
create table if not exists public.customer_support (
  id           uuid primary key default gen_random_uuid(),
  customer_id  uuid not null references public.customers (id) on delete cascade,
  employee_id  uuid references public.employees (id) on delete set null,
  subject      text not null,
  message      text not null,
  status       text not null default 'open'
               check (status in ('open','in_progress','resolved','closed')),
  priority     text not null default 'medium'
               check (priority in ('low','medium','high')),
  resolution   text,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);
create index if not exists idx_support_customer on public.customer_support (customer_id, created_at desc);
create index if not exists idx_support_status on public.customer_support (status);
drop trigger if exists trg_support_updated_at on public.customer_support;
create trigger trg_support_updated_at before update on public.customer_support
  for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------------
-- 11. flagged_transactions
-- ---------------------------------------------------------------------------
create table if not exists public.flagged_transactions (
  id             uuid primary key default gen_random_uuid(),
  transaction_id uuid not null references public.transactions (id) on delete cascade,
  flagged_by     uuid not null references public.profiles (id),
  reason         text not null,
  status         text not null default 'under_review'
                 check (status in ('under_review','confirmed_fraud','cleared')),
  reviewed_by    uuid references public.profiles (id),
  reviewed_at    timestamptz,
  created_at     timestamptz not null default now(),
  constraint uq_flag_per_txn unique (transaction_id, flagged_by)
);
create index if not exists idx_flagged_status on public.flagged_transactions (status);
create index if not exists idx_flagged_txn on public.flagged_transactions (transaction_id);

-- ============================================================================
-- Verification queries (run after applying schema + seed):
--   select count(*) from public.bank_accounts;
--   select account_number, balance from public.bank_accounts order by 1;
--   select sum(balance) from public.bank_accounts;  -- must stay constant across transfers
-- ============================================================================
