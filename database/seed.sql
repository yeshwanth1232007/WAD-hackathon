-- ============================================================================
-- NOVA BANK — seed.sql (FICTIONAL demo data only)
-- Run AFTER schema.sql + rls_policies.sql.
-- IMPORTANT: auth users must exist first. Create them in Supabase Auth
-- (or via the app's signup) with the UUIDs below, OR create the auth users
-- and then replace the UUIDs here with the real auth.users ids.
-- Demo logins (passwords are set in Supabase Auth, NOT here — never store
-- passwords in SQL):
--   customer  aarav@nova.bank              / Customer@123
--   customer  priya@nova.bank              / Customer@123
--   employee  rohan.employee@nova.bank     / Employee@123
--   admin     admin@nova.bank              / Admin@123
--   owner     owner@nova.bank              / Owner@123
-- All INSERTs are ON CONFLICT DO NOTHING so the file is safe to re-run.
-- ============================================================================

-- Deterministic profile ids (replace with real auth.users ids if different)
-- aarav 11111111-1111-1111-1111-111111111111
-- priya 22222222-2222-2222-2222-222222222222
-- rohan 33333333-3333-3333-3333-333333333333
-- admin 44444444-4444-4444-4444-444444444444
-- owner 55555555-5555-5555-5555-555555555555

insert into public.profiles (id, email, full_name, role) values
  ('11111111-1111-1111-1111-111111111111', 'aarav@nova.bank',          'Aarav Sharma',  'customer'),
  ('22222222-2222-2222-2222-222222222222', 'priya@nova.bank',          'Priya Nair',    'customer'),
  ('33333333-3333-3333-3333-333333333333', 'rohan.employee@nova.bank', 'Rohan Mehta',   'employee'),
  ('44444444-4444-4444-4444-444444444444', 'admin@nova.bank',          'Ananya Admin',  'admin'),
  ('55555555-5555-5555-5555-555555555555', 'owner@nova.bank',          'Vikram Owner',  'owner')
on conflict (id) do nothing;

insert into public.customers (id, profile_id, full_name, email, phone, date_of_birth, address, kyc_status, status) values
  ('a0000000-0000-0000-0000-000000000001', '11111111-1111-1111-1111-111111111111', 'Aarav Sharma', 'aarav@nova.bank', '+91 98765 43210', '1998-04-12', '12 MG Road, Bengaluru 560001', 'verified', 'active'),
  ('a0000000-0000-0000-0000-000000000002', '22222222-2222-2222-2222-222222222222', 'Priya Nair',   'priya@nova.bank', '+91 98765 43211', '2001-09-03', '45 Residency Road, Bengaluru 560025', 'verified', 'active')
on conflict (id) do nothing;

insert into public.employees (id, profile_id, employee_code, full_name, email, department, designation, created_by) values
  ('b0000000-0000-0000-0000-000000000001', '33333333-3333-3333-3333-333333333333', 'EMP1001', 'Rohan Mehta', 'rohan.employee@nova.bank', 'Customer Service', 'Relationship Manager', '44444444-4444-4444-4444-444444444444')
on conflict (id) do nothing;

insert into public.administrators (id, profile_id, full_name, email, admin_level, created_by) values
  ('c0000000-0000-0000-0000-000000000001', '44444444-4444-4444-4444-444444444444', 'Ananya Admin', 'admin@nova.bank', 'admin', '55555555-5555-5555-5555-555555555555'),
  ('c0000000-0000-0000-0000-000000000002', '55555555-5555-5555-5555-555555555555', 'Vikram Owner', 'owner@nova.bank', 'owner', null)
on conflict (id) do nothing;

-- Accounts: Aarav has savings + current; Priya has savings.
-- Balances below are the POST-transaction balances for the seeded history
-- (seed txns are historical records; in a live Supabase deploy, apply the
-- transfer function for new movements rather than editing balances by hand).
insert into public.bank_accounts (id, customer_id, account_number, account_type, balance, ifsc, branch) values
  ('d0000000-0000-0000-0000-000000000001', 'a0000000-0000-0000-0000-000000000001', '1001001001', 'savings',  84250.75, 'NOVA0001234', 'Bengaluru Main'),
  ('d0000000-0000-0000-0000-000000000002', 'a0000000-0000-0000-0000-000000000001', '1001001002', 'current',  15200.00, 'NOVA0001234', 'Bengaluru Main'),
  ('d0000000-0000-0000-0000-000000000003', 'a0000000-0000-0000-0000-000000000002', '1001002001', 'savings',  61840.50, 'NOVA0001234', 'Koramangala')
on conflict (account_number) do nothing;

-- Transaction history (Nov–Dec 2026, fictional). Reference ids are unique.
insert into public.transactions (id, from_account_id, to_account_id, amount, type, status, description, reference_id, created_at) values
  ('e0000000-0000-0000-0000-000000000001', null, 'd0000000-0000-0000-0000-000000000001', 65000.00, 'credit', 'completed', 'Salary — TechNova Solutions', 'NOVA20261101001', '2026-11-01 09:00:00+05:30'),
  ('e0000000-0000-0000-0000-000000000002', 'd0000000-0000-0000-0000-000000000001', null, 18500.00, 'debit', 'completed', 'Rent — November', 'NOVA20261103002', '2026-11-03 11:20:00+05:30'),
  ('e0000000-0000-0000-0000-000000000003', 'd0000000-0000-0000-0000-000000000001', null,  4200.00, 'debit', 'completed', 'Groceries — FreshMart', 'NOVA20261105003', '2026-11-05 18:40:00+05:30'),
  ('e0000000-0000-0000-0000-000000000004', 'd0000000-0000-0000-0000-000000000001', 'd0000000-0000-0000-0000-000000000003', 5000.00, 'transfer', 'completed', 'Transfer to Priya Nair', 'NOVA20261108004', '2026-11-08 10:05:00+05:30'),
  ('e0000000-0000-0000-0000-000000000005', null, 'd0000000-0000-0000-0000-000000000001', 12000.00, 'credit', 'completed', 'Freelance project payment', 'NOVA20261115005', '2026-11-15 14:30:00+05:30'),
  ('e0000000-0000-0000-0000-000000000006', 'd0000000-0000-0000-0000-000000000001', null,  2999.00, 'debit', 'completed', 'Electricity bill — BESCOM', 'NOVA20261118006', '2026-11-18 08:15:00+05:30'),
  ('e0000000-0000-0000-0000-000000000007', null, 'd0000000-0000-0000-0000-000000000003', 48000.00, 'credit', 'completed', 'Salary — DesignWorks Studio', 'NOVA20261201007', '2026-12-01 09:00:00+05:30'),
  ('e0000000-0000-0000-0000-000000000008', 'd0000000-0000-0000-0000-000000000003', null,  9500.00, 'debit', 'completed', 'Online course fee', 'NOVA20261204008', '2026-12-04 16:00:00+05:30'),
  ('e0000000-0000-0000-0000-000000000009', 'd0000000-0000-0000-0000-000000000001', null,  15000.00, 'debit', 'completed', 'Mutual fund SIP', 'NOVA20261205009', '2026-12-05 07:00:00+05:30'),
  ('e0000000-0000-0000-0000-000000000010', null, 'd0000000-0000-0000-0000-000000000002', 25000.00, 'credit', 'completed', 'Client payment — current account', 'NOVA20261206010', '2026-12-06 12:00:00+05:30')
on conflict (reference_id) do nothing;

insert into public.beneficiaries (id, customer_id, nickname, beneficiary_name, account_number, ifsc, bank_name, is_verified) values
  ('f0000000-0000-0000-0000-000000000001', 'a0000000-0000-0000-0000-000000000001', 'Priya', 'Priya Nair', '1001002001', 'NOVA0001234', 'NOVA BANK', true),
  ('f0000000-0000-0000-0000-000000000002', 'a0000000-0000-0000-0000-000000000001', 'Landlord', 'Suresh Kumar', '1001003001', 'NOVA0001234', 'NOVA BANK', true),
  ('f0000000-0000-0000-0000-000000000003', 'a0000000-0000-0000-0000-000000000002', 'Aarav', 'Aarav Sharma', '1001001001', 'NOVA0001234', 'NOVA BANK', true)
on conflict (id) do nothing;

insert into public.notifications (profile_id, title, message, type) values
  ('11111111-1111-1111-1111-111111111111', 'Salary credited', '₹65,000.00 was credited to your savings account ending 1001.', 'transaction'),
  ('11111111-1111-1111-1111-111111111111', 'Transfer successful', '₹5,000.00 transferred to Priya Nair (Ref NOVA20261108004).', 'transaction'),
  ('22222222-2222-2222-2222-222222222222', 'Welcome to NOVA BANK', 'Your savings account is active. Explore your dashboard to get started.', 'info'),
  ('33333333-3333-3333-3333-333333333333', 'New support ticket assigned', 'Ticket from Aarav Sharma has been assigned to you.', 'system');

insert into public.audit_logs (actor_id, actor_role, action, entity_type, entity_id, details) values
  ('44444444-4444-4444-4444-444444444444', 'admin', 'EMPLOYEE_CREATED', 'employees', 'EMP1001', '{"name":"Rohan Mehta"}'::jsonb),
  ('55555555-5555-5555-5555-555555555555', 'owner', 'ADMIN_CREATED', 'administrators', 'Ananya Admin', '{}'::jsonb),
  ('11111111-1111-1111-1111-111111111111', 'customer', 'LOGIN', 'profiles', 'aarav@nova.bank', '{}'::jsonb);

insert into public.customer_support (id, customer_id, employee_id, subject, message, status, priority) values
  ('10000000-0000-0000-0000-000000000001', 'a0000000-0000-0000-0000-000000000001', 'b0000000-0000-0000-0000-000000000001', 'Update registered mobile number', 'Please help me update my registered mobile number.', 'in_progress', 'medium')
on conflict (id) do nothing;

insert into public.flagged_transactions (transaction_id, flagged_by, reason, status) values
  ('e0000000-0000-0000-0000-000000000009', '33333333-3333-3333-3333-333333333333', 'Unusually large SIP debit for this account — verify with customer.', 'under_review')
on conflict (transaction_id, flagged_by) do nothing;

-- Sanity checks after seeding:
-- select count(*) from profiles;       -- expect 5
-- select count(*) from bank_accounts;  -- expect 3
-- select count(*) from transactions;   -- expect 10
