# NOVA BANK — Team Presentation & Viva Guide
**Team C3-16** · Repository: https://github.com/YUKTA2907/Bank_management-Sys · Deadline 12:00 PM, 10 Dec 2026

**Format:** 4 speakers, ~10–12 minutes total + viva. Each speaker owns their section and can explain their own contribution. Speak slowly, demo live, and never claim a result you did not run.

---

## MEMBER 1 — YUKTA: Problem Statement & Proposed Solution (2–3 min)

**Responsibilities:** introduce the project, problem, why a centralized system is needed, limits of conventional banking, introduce NOVA BANK, how it solves the problem, target users, four roles, major features, objectives.

### Speaking script (read naturally, don't memorise word-for-word)
> "Good morning everyone. I'm Yukta, and our team built NOVA BANK — Online Banking, Reimagined.
>
> The problem we were given is simple to say and hard to live with: banking customers need one centralized interface for viewing their accounts, transactions and financial information. Today a customer checks a balance in one place, a statement somewhere else, and still has to visit a branch or call helpline to send money or ask a question. That is slow, confusing, and it leaves staff with no shared view of the customer either.
>
> Conventional banking interfaces were built for the branch first and the customer second. They show stale data, they repeat identity checks, and most student demos of them make it worse — they keep the balance in the browser, where anyone can change it.
>
> NOVA BANK fixes that with one web app for everyone. Customers get a dashboard with their balance, accounts, transactions, charts, transfers and beneficiaries. Employees get customer lookup and transaction monitoring. Admins manage customers, employees and accounts. And the owner sees the whole bank — analytics, audit logs and system activity.
>
> Our objectives were clear: one central place for customers, secure login for four roles, transfers that are actually correct in the database, and testing we can show you, not just claim. Yeshwanth will now demonstrate the working application."

### Checklist for Yukta
- [ ] Say the problem statement verbatim at least once.
- [ ] Name all four roles and one thing each role does.
- [ ] Do not demo — hand over cleanly to Yeshwanth.

---

## MEMBER 2 — YESHWANTH: Live Application Demonstration

**Responsibilities:** demonstrate the working app in this exact sequence.

### Demo script (step-by-step)
1. **Landing page** — open `http://localhost:5173`. Point out the NOVA BANK logo, tagline "Banking, Reimagined.", and the four login entry points.
2. **Design** — note midnight navy / emerald / teal, glass cards, rounded corners.
3. **Light & dark mode** — toggle the theme switcher in the sidebar/nav; refresh the page and show the choice persisted.
4. **Customer signup** — open `/customer/signup`; show validation (try a missing field / bad email once, then fill correctly).
5. **Customer login** — log in as `aarav@nova.bank` / `Customer@123`.
6. **Dashboard** — welcome name, total balance, account number/type, recent transactions, income vs expenditure chart.
7. **Account details** — open the savings account; show IFSC, branch, status.
8. **Transaction history** — search "Salary", filter by debit/credit.
9. **Money transfer** — transfer ₹1,000 from savings (1001001001) to Priya (beneficiary / account 1001002001), add description "Demo transfer". Show the confirmation and reference ID (starts `NOVA…`).
10. **Updated balances** — show sender balance down ₹1,000 and the new transaction in history. (If time is short, state both numbers aloud.)
11. **Employee interface** — log out, log in as `rohan.employee@nova.bank` / `Employee@123`; search for Aarav, flag one transaction.
12. **Administrator interface** — log in as `admin@nova.bank` / `Admin@123`; show totals, customer list, flagged transactions.
13. **Owner dashboard** — log in as `owner@nova.bank` / `Owner@123`; show overall statistics and audit logs.

### Fallback instructions (if something fails)
- **No internet / Supabase not connected:** say so plainly — "We are running in demo mode with seeded local data; the Supabase SQL is ready in `database/`." Continue the demo; do not pretend a live connection.
- **A feature errors:** do not keep clicking. Say "That step is blocked; here is the same result in the seeded data / test report," move on, and note it for the Testing Report.
- **Wrong password:** use the demo table in the README; passwords are case-sensitive (`Customer@123` etc.).
- **Port already in use:** run `npm run dev -- --port 5174` and use the new URL.
- **Blank page:** hard-refresh, check the terminal for the Vite error, and fall back to the screenshots in `documentation/` (state clearly they are screenshots, not a live demo).

---

## MEMBER 3 — SHASHANK: Software Testing (2–3 min)

**Responsibilities:** testing objectives, manual, automated, database, auth, authorization testing, test-case structure, selected cases, actual pass/fail, defects found/fixed, testing report.

### Speaking script
> "I'm Shashank, and I owned testing. Our objective was simple: never mark a test PASS unless we actually ran it.
>
> We documented 50 test cases in nine categories — authentication for all four roles, banking operations, admin and employee operations, database integrity, UI and validation, and security. Every case has an ID, preconditions, steps, input, expected and actual result, and a status.
>
> For automated testing we used Vitest and React Testing Library for login validation, transfer validation, protected routes and theme switching. For the database we verified primary keys, foreign keys, unique constraints and the balance check in SQL. For security we verified that a customer cannot open the admin dashboard by typing the URL, and cannot read another customer's accounts.
>
> Honestly, not everything is green. The tests that need a live Supabase project are marked BLOCKED, because no Supabase credentials were supplied before the deadline — the SQL is ready, but we did not execute it against a hosted database, and we will not pretend we did. The tests we could run locally are recorded with their real results in the Testing Report. Vinayak will now explain how the system is built to make those guarantees."

### 5 test cases to demonstrate live
| # | Case | How to demo it (30–60 s each) |
|---|------|---------------------------------|
| 1 | TC24 Transfer with insufficient balance | Try to transfer ₹9,99,999 — show the "insufficient funds" error, balance unchanged. |
| 2 | TC26 Transfer with negative amount | Enter −500 — show validation rejects it before any balance changes. |
| 3 | TC11 Employee attempts to access admin dashboard | As employee, paste `/admin/dashboard` in the address bar — show redirect/denied. |
| 4 | TC31 Prevent duplicate transaction execution | Submit the same transfer twice with the same idempotency key — show one reference ID, money moved once. (Demo store: resubmit quickly / show the reference-ID check.) |
| 5 | TC42/TC43 Dark mode + persistence | Toggle dark mode, refresh — show the theme is still dark. |

---

## MEMBER 4 — VINAYAK: Technical Architecture & Viva

**Responsibilities:** tech stack, React/Vite, Supabase, PostgreSQL, relationships, auth, RBAC, RLS, architecture, GitHub collaboration, viva answers.

### Architecture talk (60–90 s)
> "The frontend is React with Vite — components, routing and state in the browser. The backend is Supabase: Auth for login, PostgreSQL for data, and Row Level Security for authorization. The key decision is that the browser never decides who you are: your role lives in one server-controlled table, `profiles.role`, and every table has RLS policies built on it. Money only moves through one database function, `transfer_funds`, which locks both account rows, checks the balance, updates both balances and writes the transaction in a single database transaction, with an idempotency key so a retry cannot double-spend. Amounts are `numeric(15,2)`, never floats. On GitHub we work in `YUKTA2907/Bank_management-Sys`, with feature branches per member — I owned the database and the admin/owner interfaces."

### 25 likely viva questions with answers
1. **What is React?** A JavaScript library for building UIs from reusable components; state changes re-render only the affected components.
2. **What is Vite?** A fast build tool/dev server for frontend projects; instant hot reload and optimised production builds.
3. **What is a component?** A reusable, self-contained piece of UI (function + JSX) with its own props and state.
4. **What is state vs props?** State is data a component owns and can change; props are data passed in from a parent, read-only to the child.
5. **What is JSX?** JavaScript syntax that looks like HTML, compiled to `React.createElement` calls.
6. **What is React Router?** Client-side routing: maps URLs (`/customer/dashboard`) to components without a full page reload; used here for protected, role-based routes.
7. **What is the virtual DOM?** React's in-memory copy of the DOM; it diffs changes and updates only what changed in the real DOM.
8. **What is a hook?** A function like `useState`/`useEffect` that lets function components hold state and side effects.
9. **What is Supabase?** An open-source Firebase alternative built on PostgreSQL: Auth, database, storage and Edge Functions.
10. **What is PostgreSQL?** A relational database: data in tables with rows/columns, enforced relationships, ACID transactions.
11. **What is a primary key?** A column (here UUID `id`) that uniquely identifies each row; never null, never duplicated.
12. **What is a foreign key?** A column referencing another table's primary key (e.g. `bank_accounts.customer_id` → `customers.id`); enforces that the referenced row exists.
13. **What is normalization?** Organising tables to avoid duplication — e.g. customer details live once in `customers`, accounts reference them, instead of repeating the name on every transaction.
14. **What is 1:N vs 1:1?** 1:N: one customer has many accounts. 1:1: one profile has one customer row (`profile_id` unique).
15. **What is authentication vs authorization?** Authentication = who are you (login). Authorization = what may you do (role + RLS). NOVA BANK does both.
16. **What is JWT?** A signed JSON token issued at login; the server verifies the signature, so the client cannot forge its identity. We never trust role data the client sends.
17. **What is Row Level Security?** Postgres policies that filter rows per user/role at the database — e.g. a customer query on `bank_accounts` only returns their own accounts, even if the app code is bypassed.
18. **What is CRUD?** Create, Read, Update, Delete — the four basic data operations, implemented here via Supabase queries and SQL.
19. **What is an ACID transaction?** Atomic, Consistent, Isolated, Durable: a group of DB operations that all succeed or all roll back — exactly what `transfer_funds` relies on.
20. **How do you prevent a duplicate transfer?** An `idempotency_key` (unique) per transfer: a retry with the same key returns the original reference ID and moves no money (TC31).
21. **Why `numeric(15,2)` and not `float`?** Floats cannot represent decimal money exactly (0.1 + 0.2 ≠ 0.3); `numeric` stores paise exactly, and CHECKs enforce `balance >= 0`, `amount > 0`.
22. **What is a database index?** A lookup structure (e.g. on `account_number`, `reference_id`) that makes searches fast without scanning the whole table.
23. **Unit vs integration vs system testing?** Unit: one function/component in isolation (Vitest). Integration: parts working together (e.g. transfer form + store). System: the whole app end-to-end in a browser (Playwright checklist).
24. **What is responsive design?** Layout that adapts to screen width (Tailwind breakpoints, collapsing sidebar) so the dashboard works on mobile and desktop.
25. **Git vs GitHub?** Git is version control on your machine (commits, branches); GitHub hosts the repository remotely, enabling collaboration — our repo is https://github.com/YUKTA2907/Bank_management-Sys, with branches like `feature/customer-dashboard`.
26. **How is a password stored?** Never in plain text: Supabase Auth hashes it (bcrypt-style) server-side; our SQL/seed files contain no passwords.
27. **What happens if a customer types `/admin/dashboard`?** The route guard checks the server-side role, redirects to the customer login, and RLS would block the data anyway — defence in depth (TC11/TC19).

### Who did what (say it if asked)
- **Yukta** — integration, landing page, customer interface, coordination.
- **Yeshwanth** — banking operations, employee interface, transfers.
- **Shashank** — test cases, automated + manual testing, testing documentation.
- **Vinayak** — database architecture, admin/owner interfaces, auth/security review, technical documentation.
