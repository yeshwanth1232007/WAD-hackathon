# NOVA BANK — Test Cases (TC01–TC50)

**Team C3-16** · Repo: https://github.com/YUKTA2907/Bank_management-Sys

Categories: A Customer Auth · B Employee Auth · C Admin Auth · D Owner Auth · E Banking Operations · F Admin/Employee Ops · G Database · H UI/Validation · I Security/Session

> **Honesty rule:** Status is NOT RUN unless the case was actually executed. Do not change a status to PASS without evidence (see Testing_Report.md).

## TC01 — Customer signup with valid details

- **Category:** A - Customer Authentication
- **Description:** New customer registers with complete valid details.
- **Preconditions:** App running; no account exists for the email.
- **Test Steps:** 1. Open /customer/signup. 2. Fill all fields. 3. Submit.
- **Input Data:** Name: Test User, Email: testuser@nova.bank, Password: Test@1234, Phone: +91 98765 00001
- **Expected Result:** Account created; user redirected to customer dashboard; profile + customer + savings account rows exist.
- **Actual Result:** Not yet executed
- **Status:** NOT RUN
- **Remarks:** —

## TC02 — Customer signup with missing mandatory fields

- **Category:** A - Customer Authentication
- **Description:** Signup is rejected when mandatory fields are empty.
- **Preconditions:** App running on /customer/signup.
- **Test Steps:** 1. Leave full name and password blank. 2. Submit.
- **Input Data:** Name: (blank), Email: test2@nova.bank, Password: (blank)
- **Expected Result:** Inline 'required field' errors; no account created; no navigation.
- **Actual Result:** Not yet executed
- **Status:** NOT RUN
- **Remarks:** —

## TC03 — Customer signup with an invalid email

- **Category:** A - Customer Authentication
- **Description:** Signup rejects a malformed email address.
- **Preconditions:** App running on /customer/signup.
- **Test Steps:** 1. Enter email 'not-an-email'. 2. Fill other fields. 3. Submit.
- **Input Data:** Email: not-an-email
- **Expected Result:** 'Enter a valid email address' error; no account created.
- **Actual Result:** Not yet executed
- **Status:** NOT RUN
- **Remarks:** —

## TC04 — Customer signup with an existing email

- **Category:** A - Customer Authentication
- **Description:** Signup rejects an email that is already registered.
- **Preconditions:** Account aarav@nova.bank already exists.
- **Test Steps:** 1. Open /customer/signup. 2. Enter aarav@nova.bank. 3. Submit.
- **Input Data:** Email: aarav@nova.bank, other fields valid
- **Expected Result:** 'An account with this email already exists' error; no duplicate profile/customer row.
- **Actual Result:** Not yet executed
- **Status:** NOT RUN
- **Remarks:** —

## TC05 — Customer login with valid credentials

- **Category:** A - Customer Authentication
- **Description:** Registered customer can log in.
- **Preconditions:** Customer aarav@nova.bank exists.
- **Test Steps:** 1. Open /customer/login. 2. Enter credentials. 3. Submit.
- **Input Data:** aarav@nova.bank / Customer@123
- **Expected Result:** Redirect to /customer/dashboard; welcome shows 'Aarav Sharma'; session persists.
- **Actual Result:** Not yet executed
- **Status:** NOT RUN
- **Remarks:** —

## TC06 — Customer login with incorrect password

- **Category:** A - Customer Authentication
- **Description:** Login fails with a wrong password.
- **Preconditions:** Customer aarav@nova.bank exists.
- **Test Steps:** 1. Open /customer/login. 2. Enter correct email, wrong password. 3. Submit.
- **Input Data:** aarav@nova.bank / Wrong@123
- **Expected Result:** 'Invalid credentials' error; stays on login page; no session created.
- **Actual Result:** Not yet executed
- **Status:** NOT RUN
- **Remarks:** —

## TC07 — Customer logout

- **Category:** A - Customer Authentication
- **Description:** Logged-in customer can log out cleanly.
- **Preconditions:** Logged in as aarav@nova.bank.
- **Test Steps:** 1. Click Logout in sidebar/header. 2. Confirm if asked.
- **Input Data:** —
- **Expected Result:** Session cleared; redirected to landing/login; protected dashboard URL then redirects to login.
- **Actual Result:** Not yet executed
- **Status:** NOT RUN
- **Remarks:** —

## TC08 — Customer session persistence after refresh

- **Category:** A - Customer Authentication
- **Description:** Session survives a page refresh.
- **Preconditions:** Logged in as aarav@nova.bank.
- **Test Steps:** 1. Log in. 2. Refresh the browser (F5).
- **Input Data:** —
- **Expected Result:** Still on /customer/dashboard as Aarav Sharma; no re-login prompt.
- **Actual Result:** Not yet executed
- **Status:** NOT RUN
- **Remarks:** —

## TC09 — Employee login with valid credentials

- **Category:** B - Employee Authentication
- **Description:** Registered employee can log in.
- **Preconditions:** Employee rohan.employee@nova.bank exists (provisioned by admin).
- **Test Steps:** 1. Open /employee/login. 2. Enter credentials. 3. Submit.
- **Input Data:** rohan.employee@nova.bank / Employee@123
- **Expected Result:** Redirect to /employee/dashboard; employee name shown.
- **Actual Result:** Not yet executed
- **Status:** NOT RUN
- **Remarks:** —

## TC10 — Employee login with incorrect credentials

- **Category:** B - Employee Authentication
- **Description:** Employee login fails with wrong credentials.
- **Preconditions:** Employee account exists.
- **Test Steps:** 1. Open /employee/login. 2. Enter wrong password. 3. Submit.
- **Input Data:** rohan.employee@nova.bank / Wrong@123
- **Expected Result:** 'Invalid credentials' error; no session; stays on login page.
- **Actual Result:** Not yet executed
- **Status:** NOT RUN
- **Remarks:** —

## TC11 — Employee attempts to access the admin dashboard

- **Category:** B - Employee Authentication
- **Description:** Employee must not reach admin functions by URL.
- **Preconditions:** Logged in as employee.
- **Test Steps:** 1. As employee, navigate directly to /admin/dashboard.
- **Input Data:** URL: /admin/dashboard
- **Expected Result:** Redirected to employee login/dashboard with 'unauthorized' message; no admin data shown.
- **Actual Result:** Not yet executed
- **Status:** NOT RUN
- **Remarks:** —

## TC12 — Unauthorized employee registration attempt

- **Category:** B - Employee Authentication
- **Description:** There is no public employee registration route.
- **Preconditions:** App running.
- **Test Steps:** 1. Try to open /employee/signup (or any public employee-register link).
- **Input Data:** —
- **Expected Result:** No such public route/form exists; user is redirected or shown 404/login.
- **Actual Result:** Not yet executed
- **Status:** NOT RUN
- **Remarks:** —

## TC13 — Admin login with valid credentials

- **Category:** C - Admin Authentication
- **Description:** Admin can log in.
- **Preconditions:** Admin admin@nova.bank exists.
- **Test Steps:** 1. Open /admin/login. 2. Enter credentials. 3. Submit.
- **Input Data:** admin@nova.bank / Admin@123
- **Expected Result:** Redirect to /admin/dashboard; totals (customers, accounts, employees, transactions) shown.
- **Actual Result:** Not yet executed
- **Status:** NOT RUN
- **Remarks:** —

## TC14 — Admin login with incorrect credentials

- **Category:** C - Admin Authentication
- **Description:** Admin login fails with wrong credentials.
- **Preconditions:** Admin account exists.
- **Test Steps:** 1. Open /admin/login. 2. Enter wrong password. 3. Submit.
- **Input Data:** admin@nova.bank / Wrong@123
- **Expected Result:** 'Invalid credentials' error; no session.
- **Actual Result:** Not yet executed
- **Status:** NOT RUN
- **Remarks:** —

## TC15 — Admin attempts to access owner dashboard

- **Category:** C - Admin Authentication
- **Description:** Admin must not reach owner-level functionality.
- **Preconditions:** Logged in as admin.
- **Test Steps:** 1. As admin, navigate directly to /owner/dashboard.
- **Input Data:** URL: /owner/dashboard
- **Expected Result:** Redirected/denied; no owner data shown; admin cannot change owner permissions.
- **Actual Result:** Not yet executed
- **Status:** NOT RUN
- **Remarks:** —

## TC16 — Unauthorized admin registration attempt

- **Category:** C - Admin Authentication
- **Description:** There is no public admin registration route.
- **Preconditions:** App running.
- **Test Steps:** 1. Try to open /admin/signup.
- **Input Data:** —
- **Expected Result:** No such public route/form exists; redirected or shown 404/login.
- **Actual Result:** Not yet executed
- **Status:** NOT RUN
- **Remarks:** —

## TC17 — Owner login with valid credentials

- **Category:** D - Owner Authentication
- **Description:** Owner can log in.
- **Preconditions:** Owner owner@nova.bank exists (preconfigured).
- **Test Steps:** 1. Open /owner/login. 2. Enter credentials. 3. Submit.
- **Input Data:** owner@nova.bank / Owner@123
- **Expected Result:** Redirect to /owner/dashboard; whole-bank statistics and audit logs shown.
- **Actual Result:** Not yet executed
- **Status:** NOT RUN
- **Remarks:** —

## TC18 — Owner login with incorrect credentials

- **Category:** D - Owner Authentication
- **Description:** Owner login fails with wrong credentials.
- **Preconditions:** Owner account exists.
- **Test Steps:** 1. Open /owner/login. 2. Enter wrong password. 3. Submit.
- **Input Data:** owner@nova.bank / Wrong@123
- **Expected Result:** 'Invalid credentials' error; no session.
- **Actual Result:** Not yet executed
- **Status:** NOT RUN
- **Remarks:** —

## TC19 — Customer attempts to access owner dashboard

- **Category:** D - Owner Authentication
- **Description:** Customer must not reach the owner dashboard by URL.
- **Preconditions:** Logged in as customer.
- **Test Steps:** 1. As customer, navigate directly to /owner/dashboard.
- **Input Data:** URL: /owner/dashboard
- **Expected Result:** Redirected to customer login/dashboard; no owner data shown.
- **Actual Result:** Not yet executed
- **Status:** NOT RUN
- **Remarks:** —

## TC20 — Employee attempts to access owner dashboard

- **Category:** D - Owner Authentication
- **Description:** Employee must not reach the owner dashboard by URL.
- **Preconditions:** Logged in as employee.
- **Test Steps:** 1. As employee, navigate directly to /owner/dashboard.
- **Input Data:** URL: /owner/dashboard
- **Expected Result:** Redirected/denied; no owner data shown.
- **Actual Result:** Not yet executed
- **Status:** NOT RUN
- **Remarks:** —

## TC21 — Display customer account details

- **Category:** E - Banking Operations
- **Description:** Customer dashboard shows correct account details.
- **Preconditions:** Logged in as aarav@nova.bank; seeded accounts exist.
- **Test Steps:** 1. Open dashboard. 2. Open account details.
- **Input Data:** —
- **Expected Result:** Account number 1001001001, type savings, balance, IFSC NOVA0001234, branch and status shown correctly.
- **Actual Result:** Not yet executed
- **Status:** NOT RUN
- **Remarks:** —

## TC22 — Retrieve transaction history

- **Category:** E - Banking Operations
- **Description:** Transaction history lists the customer's transactions.
- **Preconditions:** Logged in as aarav@nova.bank; seeded txns exist.
- **Test Steps:** 1. Open Transaction History.
- **Input Data:** —
- **Expected Result:** Seeded transactions listed newest-first with amount, type, description and reference id.
- **Actual Result:** Not yet executed
- **Status:** NOT RUN
- **Remarks:** —

## TC23 — Successful money transfer

- **Category:** E - Banking Operations
- **Description:** A valid transfer moves money and records it.
- **Preconditions:** Logged in as Aarav; savings balance >= transfer amount.
- **Test Steps:** 1. Open Transfer. 2. Select source 1001001001, destination Priya 1001002001, amount 1000, description. 3. Confirm.
- **Input Data:** Amount: 1000, From: 1001001001, To: 1001002001
- **Expected Result:** Success screen with reference id (NOVA…); both balances updated; transaction row created.
- **Actual Result:** Not yet executed
- **Status:** NOT RUN
- **Remarks:** —

## TC24 — Transfer with insufficient balance

- **Category:** E - Banking Operations
- **Description:** Transfer above the balance is rejected and moves nothing.
- **Preconditions:** Logged in as Aarav; balance < 999999.
- **Test Steps:** 1. Attempt transfer of 999999.
- **Input Data:** Amount: 999999
- **Expected Result:** 'Insufficient funds' error; both balances unchanged; no transaction row.
- **Actual Result:** Not yet executed
- **Status:** NOT RUN
- **Remarks:** —

## TC25 — Transfer with zero amount

- **Category:** E - Banking Operations
- **Description:** A zero-amount transfer is rejected.
- **Preconditions:** Logged in as Aarav.
- **Test Steps:** 1. Attempt transfer of 0.
- **Input Data:** Amount: 0
- **Expected Result:** Validation error 'amount must be greater than zero'; no balance change.
- **Actual Result:** Not yet executed
- **Status:** NOT RUN
- **Remarks:** —

## TC26 — Transfer with negative amount

- **Category:** E - Banking Operations
- **Description:** A negative-amount transfer is rejected.
- **Preconditions:** Logged in as Aarav.
- **Test Steps:** 1. Attempt transfer of -500.
- **Input Data:** Amount: -500
- **Expected Result:** Validation error; no balance change; no transaction row.
- **Actual Result:** Not yet executed
- **Status:** NOT RUN
- **Remarks:** —

## TC27 — Transfer to invalid account

- **Category:** E - Banking Operations
- **Description:** Transfer to a non-existent account is rejected.
- **Preconditions:** Logged in as Aarav.
- **Test Steps:** 1. Attempt transfer to account 9999999999.
- **Input Data:** To: 9999999999, Amount: 500
- **Expected Result:** 'Destination account not found' error; sender balance unchanged.
- **Actual Result:** Not yet executed
- **Status:** NOT RUN
- **Remarks:** —

## TC28 — Verify sender balance after transfer

- **Category:** E - Banking Operations
- **Description:** Sender balance decreases by exactly the transfer amount.
- **Preconditions:** Transfer TC23 completed (amount 1000).
- **Test Steps:** 1. Read sender balance before and after TC23.
- **Input Data:** Amount: 1000
- **Expected Result:** Sender balance after = before − 1000 (to the paise).
- **Actual Result:** Not yet executed
- **Status:** NOT RUN
- **Remarks:** —

## TC29 — Verify receiver balance after transfer

- **Category:** E - Banking Operations
- **Description:** Receiver balance increases by exactly the transfer amount.
- **Preconditions:** Transfer TC23 completed (amount 1000).
- **Test Steps:** 1. Read receiver balance before and after TC23.
- **Input Data:** Amount: 1000
- **Expected Result:** Receiver balance after = before + 1000.
- **Actual Result:** Not yet executed
- **Status:** NOT RUN
- **Remarks:** —

## TC30 — Verify transaction records after transfer

- **Category:** E - Banking Operations
- **Description:** A completed transfer leaves a correct transaction record.
- **Preconditions:** Transfer TC23 completed.
- **Test Steps:** 1. Open transaction history / inspect transactions table.
- **Input Data:** Reference id from TC23
- **Expected Result:** One transfer row with correct from/to accounts, amount, status completed, unique reference id.
- **Actual Result:** Not yet executed
- **Status:** NOT RUN
- **Remarks:** —

## TC31 — Prevent duplicate transaction execution

- **Category:** E - Banking Operations
- **Description:** Retrying the same transfer (same idempotency key) moves money once.
- **Preconditions:** Logged in as Aarav; transfer prepared.
- **Test Steps:** 1. Submit transfer with idempotency key K. 2. Resubmit identical request with same key K.
- **Input Data:** Same amount/accounts, same idempotency key
- **Expected Result:** Second submission returns the original reference id; balances moved only once; only one transaction row.
- **Actual Result:** Not yet executed
- **Status:** NOT RUN
- **Remarks:** BLOCKED until verified against live transfer function; demo-store behaviour to be confirmed in run.

## TC32 — Admin retrieves customer information

- **Category:** F - Admin and Employee Operations
- **Description:** Admin can look up a customer and see their accounts.
- **Preconditions:** Logged in as admin.
- **Test Steps:** 1. Open Customers. 2. Search 'Aarav'. 3. Open profile.
- **Input Data:** Search: Aarav
- **Expected Result:** Customer profile, accounts and status shown; no other customer's private data leaked in the view.
- **Actual Result:** Not yet executed
- **Status:** NOT RUN
- **Remarks:** —

## TC33 — Admin creates an employee account

- **Category:** F - Admin and Employee Operations
- **Description:** Admin can provision a new employee.
- **Preconditions:** Logged in as admin.
- **Test Steps:** 1. Open Employee Management. 2. Add employee with valid details. 3. Save.
- **Input Data:** Name: New Employee, Email: new.emp@nova.bank, Dept: Customer Service
- **Expected Result:** Employee appears in list with code EMP…; new employee can log in at /employee/login.
- **Actual Result:** Not yet executed
- **Status:** NOT RUN
- **Remarks:** —

## TC34 — Admin updates customer account status

- **Category:** F - Admin and Employee Operations
- **Description:** Admin can freeze/activate an account.
- **Preconditions:** Logged in as admin; customer account active.
- **Test Steps:** 1. Open Accounts. 2. Freeze account 1001001001. 3. Verify; then re-activate.
- **Input Data:** Account: 1001001001 → frozen
- **Expected Result:** Status changes to frozen (and back to active); frozen account rejects transfers.
- **Actual Result:** Not yet executed
- **Status:** NOT RUN
- **Remarks:** —

## TC35 — Employee searches for a customer

- **Category:** F - Admin and Employee Operations
- **Description:** Employee can find a customer by name/email/account.
- **Preconditions:** Logged in as employee.
- **Test Steps:** 1. Open Customer Lookup. 2. Search 'aarav@nova.bank'.
- **Input Data:** Search: aarav@nova.bank
- **Expected Result:** Matching customer shown with accounts and recent activity; employee cannot edit balances.
- **Actual Result:** Not yet executed
- **Status:** NOT RUN
- **Remarks:** —

## TC36 — Employee flags a suspicious transaction

- **Category:** F - Admin and Employee Operations
- **Description:** Employee can flag a transaction for admin review.
- **Preconditions:** Logged in as employee; transaction exists.
- **Test Steps:** 1. Open Transaction Monitoring. 2. Flag a transaction with a reason. 3. Save.
- **Input Data:** Reason: Unusually large debit — verify with customer
- **Expected Result:** Flag appears in flagged_transactions with status under_review; admin sees it in their queue.
- **Actual Result:** Not yet executed
- **Status:** NOT RUN
- **Remarks:** —

## TC37 — Verify primary key uniqueness

- **Category:** G - Database Testing
- **Description:** Duplicate primary keys are rejected by the database.
- **Preconditions:** Schema applied (Supabase/Postgres).
- **Test Steps:** 1. Insert a second row into profiles with an existing id. 2. Observe result.
- **Input Data:** Duplicate id
- **Expected Result:** INSERT fails with unique/primary-key violation; original row unchanged.
- **Actual Result:** Not yet executed
- **Status:** NOT RUN
- **Remarks:** BLOCKED until live Supabase project is available.

## TC38 — Verify foreign key integrity

- **Category:** G - Database Testing
- **Description:** Rows referencing non-existent parents are rejected.
- **Preconditions:** Schema applied.
- **Test Steps:** 1. Insert bank_accounts with customer_id = random UUID. 2. Observe result.
- **Input Data:** customer_id: 00000000-0000-0000-0000-000000000000
- **Expected Result:** INSERT fails with foreign-key violation.
- **Actual Result:** Not yet executed
- **Status:** NOT RUN
- **Remarks:** BLOCKED until live Supabase project is available.

## TC39 — Verify invalid transaction records are rejected

- **Category:** G - Database Testing
- **Description:** Invalid amounts/accounts cannot be stored as transactions.
- **Preconditions:** Schema applied.
- **Test Steps:** 1. Insert transaction amount 0 / −100 / from_account = to_account. 2. Observe result.
- **Input Data:** Amount: 0, then -100, then self-transfer
- **Expected Result:** Each INSERT fails (CHECK constraint txn amount > 0 / not-self).
- **Actual Result:** Not yet executed
- **Status:** NOT RUN
- **Remarks:** BLOCKED until live Supabase project is available.

## TC40 — Verify unauthorized database access is blocked through RLS

- **Category:** G - Database Testing
- **Description:** RLS prevents a customer reading another customer's rows.
- **Preconditions:** Schema + RLS applied; two customers exist.
- **Test Steps:** 1. As customer A, query bank_accounts / transactions. 2. Attempt update of balance. 3. Attempt role change.
- **Input Data:** As aarav@nova.bank
- **Expected Result:** Only A's rows returned; balance UPDATE returns 0 rows/denied; role UPDATE denied.
- **Actual Result:** Not yet executed
- **Status:** NOT RUN
- **Remarks:** BLOCKED until live Supabase project is available.

## TC41 — Verify light mode

- **Category:** H - UI and Validation
- **Description:** Light theme renders correctly across pages.
- **Preconditions:** App running.
- **Test Steps:** 1. Switch to light mode. 2. Visit landing, login, dashboard.
- **Input Data:** Theme: light
- **Expected Result:** Light backgrounds, navy text, emerald accents, readable contrast, no broken layout.
- **Actual Result:** Not yet executed
- **Status:** NOT RUN
- **Remarks:** —

## TC42 — Verify dark mode

- **Category:** H - UI and Validation
- **Description:** Dark theme renders correctly across pages.
- **Preconditions:** App running.
- **Test Steps:** 1. Switch to dark mode. 2. Visit landing, login, dashboard.
- **Input Data:** Theme: dark
- **Expected Result:** Midnight navy background, soft white text, emerald/teal accents, readable contrast.
- **Actual Result:** Not yet executed
- **Status:** NOT RUN
- **Remarks:** —

## TC43 — Verify theme persistence after refresh

- **Category:** H - UI and Validation
- **Description:** Theme choice survives a refresh.
- **Preconditions:** App running.
- **Test Steps:** 1. Select dark mode. 2. Refresh page.
- **Input Data:** Theme: dark → refresh
- **Expected Result:** Dark mode still applied after refresh (localStorage).
- **Actual Result:** Not yet executed
- **Status:** NOT RUN
- **Remarks:** —

## TC44 — Verify responsive layout

- **Category:** H - UI and Validation
- **Description:** Layout works on mobile widths without overflow.
- **Preconditions:** App running.
- **Test Steps:** 1. Resize viewport to 390×844. 2. Visit dashboard and login.
- **Input Data:** Viewport: 390×844
- **Expected Result:** Sidebar collapses, cards stack, no horizontal scroll, all actions reachable.
- **Actual Result:** Not yet executed
- **Status:** NOT RUN
- **Remarks:** —

## TC45 — Verify transaction search and filtering

- **Category:** H - UI and Validation
- **Description:** Search/filter returns only matching transactions.
- **Preconditions:** Logged in as Aarav; seeded txns exist.
- **Test Steps:** 1. Search 'Salary'. 2. Filter type=debit.
- **Input Data:** Search: Salary; Filter: debit
- **Expected Result:** Only matching rows shown; clearing restores full list.
- **Actual Result:** Not yet executed
- **Status:** NOT RUN
- **Remarks:** —

## TC46 — Verify required field validation

- **Category:** H - UI and Validation
- **Description:** Required fields are validated on login, signup and transfer forms.
- **Preconditions:** App running.
- **Test Steps:** 1. Submit login with blank email/password. 2. Submit transfer with blank amount.
- **Input Data:** Blank fields
- **Expected Result:** Inline errors on each form; no submission / no transaction created.
- **Actual Result:** Not yet executed
- **Status:** NOT RUN
- **Remarks:** —

## TC47 — Verify protected routes

- **Category:** I - Security and Session Testing
- **Description:** Unauthenticated users cannot open dashboards by URL.
- **Preconditions:** Logged out.
- **Test Steps:** 1. Visit /customer/dashboard, /admin/dashboard, /owner/dashboard while logged out.
- **Input Data:** URLs as listed
- **Expected Result:** Each redirects to the relevant login page; no dashboard data rendered.
- **Actual Result:** Not yet executed
- **Status:** NOT RUN
- **Remarks:** —

## TC48 — Verify session expiration handling

- **Category:** I - Security and Session Testing
- **Description:** An expired session forces re-login gracefully.
- **Preconditions:** Logged in; session expired/invalidated.
- **Test Steps:** 1. Invalidate session (or wait for expiry). 2. Try to open dashboard.
- **Input Data:** —
- **Expected Result:** Redirected to login with a friendly 'session expired, please log in again' message.
- **Actual Result:** Not yet executed
- **Status:** NOT RUN
- **Remarks:** May be BLOCKED without a live Supabase session to expire.

## TC49 — Verify customers cannot access other customers' private information

- **Category:** I - Security and Session Testing
- **Description:** Customer A cannot see Customer B's accounts/transactions.
- **Preconditions:** Two customers exist; logged in as A.
- **Test Steps:** 1. As Aarav, try to view Priya's account/transactions (URL, search, API).
- **Input Data:** Target: Priya's data
- **Expected Result:** No Priya data is shown; direct access attempts are denied/empty.
- **Actual Result:** Not yet executed
- **Status:** NOT RUN
- **Remarks:** Live-DB part BLOCKED until Supabase RLS is connected.

## TC50 — Verify privileged role changes cannot be performed by unauthorized users

- **Category:** I - Security and Session Testing
- **Description:** No client can change its own or another user's role.
- **Preconditions:** Logged in as customer.
- **Test Steps:** 1. As customer, attempt UPDATE profiles SET role='admin' (app UI if any, then direct DB call).
- **Input Data:** role: admin
- **Expected Result:** Change is rejected (RLS: no role-update policy for clients); role remains 'customer'.
- **Actual Result:** Not yet executed
- **Status:** NOT RUN
- **Remarks:** BLOCKED until live Supabase project is available.
