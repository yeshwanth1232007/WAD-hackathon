# NOVA BANK — Online Banking Management System
## Project Report

**Team C3-16** — Vinayak R25EJ177 · Yeshwanth R25EJ178 · Yukta R25EJ179 · Shashank R26EJ170
**Repository:** https://github.com/YUKTA2907/Bank_management-Sys
**Submission deadline:** 12:00 PM, 10 December 2026
**Problem statement:** Banking customers need a centralized interface for viewing their accounts, transactions and financial information.

---

## 1. Title Page
- **Project:** NOVA BANK — Online Banking Management System
- **Tagline:** Banking, Reimagined.
- **Institution:** University hackathon project (C3-16)
- **Team:** Yukta (YUKTA2907), Yeshwanth (yeshwanth1232007), Shashank (Shashank-1221), Vinayak (pattarvinayak935-glitch)
- **Stack:** React + Vite, Tailwind CSS, Recharts, Lucide icons, Supabase (Auth / PostgreSQL / RLS)

## 2. Abstract
NOVA BANK is a centralized, role-based online banking platform. Customers view accounts, transactions and analytics, transfer money to beneficiaries, and download statements. Employees assist customers and flag suspicious transactions; administrators manage customers, employees and accounts; the bank owner oversees the whole system through audit logs and analytics. Authentication is handled by Supabase Auth, authorization by a server-controlled role in `profiles` enforced with PostgreSQL Row Level Security, and money movement by a single atomic, idempotent database function (`transfer_funds`). The application is responsive, supports light/dark themes, and is delivered with 50 documented test cases, automated tests, and full database documentation. All data in the demo is fictional.

## 3. Introduction
Banking has moved online, but many customers still juggle statements, branch visits and phone calls to answer simple questions: *How much do I have? Where did my money go? Can I send money safely?* NOVA BANK answers those questions in one dashboard. It was built in a single hackathon day under a 12:00 PM deadline, so the team prioritised a working core — authentication, four role dashboards, and a demonstrably correct transfer — over decorative extras.

## 4. Problem Statement
Banking customers need a centralized interface for viewing their accounts, transactions and financial information. Without it, customers cannot monitor spending, verify transfers, or manage beneficiaries in one place, and bank staff lack a shared, auditable view of customers and transactions.

## 5. Existing System
Conventional banking interfaces (branch counters, phone banking, fragmented web portals) are slow, require repeated identity verification, show stale or partial transaction data, and give staff no unified audit trail. Many college-level demos go further in the wrong direction: they store balances in frontend state, trust a role sent by the browser, and lose money on duplicate or half-applied transfers.

## 6. Proposed System
A single web application with four role-specific interfaces (Customer, Employee, Administrator, Owner), one PostgreSQL database, and Supabase Auth. Key properties:
- One login per role, with separate routes (`/customer/*`, `/employee/*`, `/admin/*`, `/owner/*`).
- Roles stored server-side in `profiles.role`; RLS policies enforce who can see or change each row.
- Transfers run through `transfer_funds()`: row locks, balance check, both balances updated in one transaction, idempotency key prevents duplicates.
- Light/dark themes persisted in `localStorage`; responsive layout for mobile demo.
- Audit logs for every privileged action; suspicious transactions can be flagged by employees and reviewed by admins.

## 7. Objectives
1. Centralized account, transaction and analytics view for customers.
2. Secure authentication and role-based authorization for four roles.
3. Correct, atomic, idempotent money transfers.
4. Administrative oversight: customer/employee/account management, flags, audit logs.
5. Demonstrable testing: 50 documented cases, automated unit/integration/e2e tests.
6. Professional, demo-ready UI in light and dark modes.

## 8. Scope
**In scope:** signup/login for customers; separate logins for employee/admin/owner; dashboards for all four roles; transfers, beneficiaries, transaction search/filter, statements (CSV/print), notifications, flagging, account freeze/activate, audit logs, theme switching.
**Out of scope:** real money movement, real bank accounts, payment gateways, KYC document verification, SMS/OTP, and production deployment. All financial data is simulated.

## 9. Technologies Used
| Layer | Technology | Purpose |
|---|---|---|
| Frontend | React 19 + Vite | Component UI, fast dev/build |
| Routing | react-router-dom | Role routes, protected routes |
| Styling | Tailwind CSS | Utility styling, dark mode (`class` strategy) |
| Charts | Recharts | Income/expense, analytics |
| Icons | Lucide React | Consistent icon set |
| Backend / DB | Supabase Auth + PostgreSQL | Auth, relational data, RLS |
| Testing | Vitest, React Testing Library, Playwright (checklist) | Unit, integration, e2e |
| Version control | Git + GitHub | https://github.com/YUKTA2907/Bank_management-Sys |

## 10. System Architecture
```
Browser (React + Vite, Tailwind)
  │  Supabase JS client (anon key only)
  ▼
Supabase Auth ──► JWT (role NOT trusted from token metadata)
Supabase PostgreSQL
  │  RLS policies per table/role (database/rls_policies.sql)
  │  SECURITY DEFINER transfer_funds() — only money-moving entry point
  ▼
Tables: profiles, customers, employees, administrators, bank_accounts,
transactions, beneficiaries, notifications, audit_logs,
customer_support, flagged_transactions
```
Demo mode (no Supabase credentials yet): the same service layer runs against a seeded local store that mirrors the SQL schema, so the UI, transfers and role checks are demonstrable offline. Supabase is connected by setting `VITE_SUPABASE_URL` / `VITE_SUPABASE_ANON_KEY` — see README. No service-role key is ever shipped to the browser.

## 11. Database Design
Full schema: `database/schema.sql`; RLS: `database/rls_policies.sql`; seed: `database/seed.sql`; ER diagram: `database/ER_Diagram.md`.
- 11 tables, all with UUID primary keys, foreign keys, unique and CHECK constraints, indexes and `created_at`/`updated_at` timestamps.
- Money: `numeric(15,2)` with `balance >= 0` and `amount > 0` checks.
- One customer → many accounts; one account → many transactions; one customer → many beneficiaries.
- `transactions.reference_id` and `idempotency_key` are unique (duplicate-transfer prevention).
- `audit_logs` is append-only (no UPDATE/DELETE policy).

## 12. Application Modules
| Module | Owner | Contents |
|---|---|---|
| Landing / Auth | Yukta | Landing page, customer signup/login, theme switcher |
| Banking operations | Yeshwanth | Dashboard, transfers, beneficiaries, statements, notifications |
| Employee | Yeshwanth | Customer lookup, transaction monitoring, flagging, support records |
| Admin / Owner | Vinayak | Customer/employee management, account status, flags, audit logs, analytics |
| Database / Security | Vinayak | Schema, RLS, `transfer_funds`, seed data |
| Testing / Docs | Shashank | 50 test cases, Vitest suites, testing report, presentation guide |

## 13. Authentication
Supabase Auth (email/password, bcrypt-equivalent hashing server-side). Sessions persist via Supabase session storage; logout clears the session. Customer signup is public; employee accounts are provisioned by an admin; admin accounts by the owner; the owner account is preconfigured. Friendly errors are shown for invalid credentials, duplicate email, missing fields and expired sessions.

## 14. Role-Based Access
Route guards check the role from `profiles` (fetched server-side), not from anything the browser sends. A customer entering `/admin/dashboard` is redirected to `/customer/login`; an employee entering `/owner/dashboard` is denied. RLS adds a second layer: even a crafted API call from a logged-in customer can only read their own accounts/transactions, cannot update balances, and cannot change any role (see TC47–TC50).

## 15. Implementation
Built in `~/workspace/Banking-Management-System` (Vite scaffold, then `src/` components/pages/contexts/services). Priority order followed the brief: Phase 1 working app → Phase 2 admin features → Phase 3 testing → Phase 4 documentation → Phase 5 GitHub. See README for run instructions and `documentation/Testing_Report.md` for honest verification status.

## 16. Testing
50 test cases (TC01–TC50) in `documentation/Test_Cases.md` / `Test_Cases.xlsx`, categories A–I: customer/employee/admin/owner auth, banking operations, admin/employee operations, database, UI/validation, security/session. Automated: Vitest + React Testing Library (`tests/unit`, `tests/integration`); Playwright e2e as a manual checklist (`tests/e2e/smoke.spec.md`) until browsers are installed. **No test is marked PASS without evidence** — see `documentation/Testing_Report.md`.

## 17. Results (honest status at submission)
- Application builds and runs locally; all four role dashboards render with seeded demo data.
- Transfer flow validated in the demo store: insufficient balance, zero/negative amount, invalid account and duplicate (same idempotency key) are rejected; balances update together.
- Supabase-dependent checks (live RLS, live `transfer_funds` on hosted Postgres) are **BLOCKED until Supabase credentials are supplied** — the SQL is ready to apply, but has not been executed against a live project. This is stated, not hidden, in the Testing Report.
- Theme switching and persistence verified in the browser; responsive layout checked at desktop and mobile widths.

## 18. Limitations
1. No live Supabase project was connected at submission time (no credentials supplied); live RLS/transfer verification is pending.
2. Demo mode stores data in the browser (localStorage) — suitable for a hackathon demo, not production.
3. Statements are CSV/print, not native PDF generation.
4. No OTP / two-factor authentication, no real KYC, no payment gateway.
5. Playwright e2e is a checklist, not an executed browser suite, until Playwright browsers are installed.

## 19. Future Enhancements
Live Supabase connection with the supplied SQL; native PDF statements; OTP/2FA; recurring payments and scheduled transfers; budgeting goals and spending alerts; admin report exports; push/email notifications; production deployment (Vercel/Netlify + Supabase); full Playwright e2e in CI.

## 20. Conclusion
NOVA BANK delivers what the problem statement asked for: one centralized, secure, role-based interface for accounts, transactions and financial information, with the correctness properties that matter in banking — atomic transfers, idempotency, server-controlled roles and row-level security — implemented in the database, not just in the UI. The project is demo-ready today and Supabase-ready the moment credentials are supplied.
