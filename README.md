# NOVA BANK — Online Banking Management System

> **Banking, Reimagined.** A centralized, secure, role-based online banking platform.
> Team C3-16 · Hackathon submission · Deadline: 12:00 PM, 10 December 2026

**Repository:** https://github.com/yeshwanth1232007/WAD-hackathon

**Supabase:** https://hvbfbexqqzszupsecaup.supabase.co

## Problem Statement
Banking customers need a centralized interface for viewing their accounts, transactions and financial information.

## Features
- **Customer:** dashboard, total balance, account details, transaction history with search/filter, money transfers, beneficiaries, statements (CSV/print), notifications, profile, light/dark theme.
- **Employee:** customer lookup, account & transaction monitoring, support records, flag suspicious transactions.
- **Admin:** totals (customers, accounts, employees, transactions), customer/employee management, activate/freeze accounts, flagged-transaction review, audit logs, reports.
- **Owner:** whole-bank statistics, financial analytics, admin management, system activity & audit logs.
- **Security:** Supabase Auth, server-controlled roles, RLS, atomic idempotent transfers (`transfer_funds`), audit logging.
- **UX:** responsive layout, light/dark mode persisted in `localStorage`, loading skeletons, empty states, toasts, confirmation dialogs.

## Technologies
React 19 + Vite · react-router-dom · Tailwind CSS · Recharts · Lucide React · Supabase (Auth / PostgreSQL / RLS) · Vitest + React Testing Library · Playwright (e2e checklist)

## Architecture
```mermaid
flowchart LR
  Browser[React + Vite UI] -->|anon key only| Supabase[Supabase Auth + PostgreSQL]
  Supabase --> RLS[RLS policies per role]
  Supabase --> Fn[transfer_funds() — atomic, idempotent]
  Fn --> DB[(profiles, customers, accounts, transactions, ...)]
```

## Project Structure
```
WAD-hackathon/
├── src/                    # React app (components, pages, contexts, services)
├── database/
│   ├── schema.sql          # 11 tables, numeric money, constraints, indexes
│   ├── rls_policies.sql    # RLS + atomic transfer_funds()
│   ├── seed.sql            # Fictional demo data
│   └── ER_Diagram.md       # Mermaid ER diagram
├── tests/
│   ├── unit/  integration/ # Vitest suites
│   └── e2e/smoke.spec.md   # Playwright-style manual checklist
├── documentation/
│   ├── Test_Cases.md / Test_Cases.xlsx   # TC01–TC50
│   ├── Testing_Report.md   # Honest results (no fabricated PASS)
│   ├── Project_Report.md
│   ├── Team_Presentation_Guide.md
│   └── generate_docs.py    # Regenerates xlsx + PDFs from the docs
├── .env.example
└── README.md
```

## Database Configuration (Supabase)
1. Open the project at https://supabase.com/dashboard/project/hvbfbexqqzszupsecaup.
2. In the SQL Editor, run in order: `database/schema.sql` → `database/rls_policies.sql` → `database/seed.sql`.
3. In Auth → Users, create the five demo users below (or sign up via the app, then update the seeded UUIDs in `seed.sql` to match the real `auth.users` ids).
4. Copy `.env.example` to `.env` and fill in your project values. **Never commit `.env` or the service-role key.**

> **Status:** Supabase is connected (Auth health 200, GoTrue v2.199.0, verified 2026-12-10). The app runs in **demo mode** (seeded local store mirroring the SQL schema) until the SQL below is run in the Supabase SQL Editor; until then the `profiles` table does not exist yet and live RLS/transfer verification is pending that step. The SQL is complete and ready to apply.

## Installation & Running
```bash
git clone https://github.com/yeshwanth1232007/WAD-hackathon.git
cd WAD-hackathon
npm install
cp .env.example .env   # optional: add Supabase credentials for live mode
npm run dev            # → http://localhost:5173
npm run build          # production build
npm run preview        # serve the production build
```

## Environment Variables
| Variable | Required | Purpose |
|---|---|---|
| `VITE_SUPABASE_URL` | For live mode | Supabase project URL |
| `VITE_SUPABASE_ANON_KEY` | For live mode | Supabase anon (public) key — safe for the browser |
| Service-role key | **Never in frontend** | Server/Edge Functions only |

See `.env.example` for the template.

## Testing
```bash
npm run test            # Vitest unit + integration
npm run test:coverage   # with coverage (if configured)
python3 documentation/generate_docs.py   # regenerates Test_Cases.xlsx + PDFs
```
Playwright e2e is provided as a manual checklist in `tests/e2e/smoke.spec.md` (run in a real browser; install Playwright browsers first with `npx playwright install`).
Test cases TC01–TC50: `documentation/Test_Cases.md` / `Test_Cases.xlsx`. **No test is marked PASS without being executed** — see `documentation/Testing_Report.md`.

## Demo Accounts (fictional data only)
| Role | Email | Password | Route |
|---|---|---|---|
| Customer | `aarav@nova.bank` | `Customer@123` | `/customer/login` |
| Customer | `priya@nova.bank` | `Customer@123` | `/customer/login` |
| Employee | `rohan.employee@nova.bank` | `Employee@123` | `/employee/login` |
| Admin | `admin@nova.bank` | `Admin@123` | `/admin/login` |
| Owner | `owner@nova.bank` | `Owner@123` | `/owner/login` |

Customer signup is public at `/customer/signup`. Employee/admin/owner accounts are provisioned, never self-registered. Try a transfer: Aarav savings `1001001001` → Priya `1001002001`.

## Team (C3-16)
| Member | Roll No. | GitHub | Contribution |
|---|---|---|---|
| Yukta | R25EJ179 | [YUKTA2907](https://github.com/YUKTA2907) | Integration, landing page, customer interface, coordination |
| Yeshwanth | R25EJ178 | [yeshwanth1232007](https://github.com/yeshwanth1232007) | Banking operations, employee interface, transfers |
| Shashank | R26EJ170 | [Shashank-1221](https://github.com/Shashank-1221) | Test cases, automated/manual testing, testing docs |
| Vinayak | R25EJ177 | [pattarvinayak935-glitch](https://github.com/pattarvinayak935-glitch) | Database architecture, admin/owner interfaces, auth/security, technical docs |

## GitHub Collaboration
Repo: https://github.com/yeshwanth1232007/WAD-hackathon (public). Branch: `main`. Work is divided as in the table above; commits use descriptive messages; no `.env`, passwords or service-role keys are committed. To collaborate: the repo owner invites the other three members via Settings → Collaborators (they accept the email invite). Do not commit under another person's identity.

## Documentation
- Project report: `documentation/Project_Report.md` (+ PDF generated by `generate_docs.py`)
- Testing report: `documentation/Testing_Report.md`
- Presentation & viva guide: `documentation/Team_Presentation_Guide.md`
- Database docs: `database/ER_Diagram.md`, `database/schema.sql`, `database/rls_policies.sql`

## Future Enhancements
Live Supabase connection; native PDF statements; OTP/2FA; scheduled/recurring transfers; budgeting goals; admin report exports; production deployment with CI + full Playwright e2e.

## Disclaimer
Simulated banking application for a university hackathon. All users, accounts and transactions are fictional. Do not connect real bank accounts or payment systems.
