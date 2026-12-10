#!/usr/bin/env python3
"""NOVA BANK — documentation generator.
Regenerates, from the single TEST_CASES list below:
  - documentation/Test_Cases.md
  - documentation/Test_Cases.xlsx  (openpyxl)
  - PDFs via reportlab (if installed) for every .md in documentation/:
      Test_Cases.pdf, Testing_Report.pdf, Project_Report.pdf,
      Team_Presentation_Guide.pdf, Database_Documentation.pdf (from ER_Diagram.md)
    plus Screenshots_Document.pdf as an honest placeholder (no fabricated screenshots).
Run:  python3 documentation/generate_docs.py   (from project root)
Rule: every test case ships Status=NOT RUN / Actual='Not yet executed' unless
a real run has updated it. This script never invents a PASS.
Repo: https://github.com/YUKTA2907/Bank_management-Sys
"""
import os, re, sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DOCS = ROOT / "documentation"
DB = ROOT / "database"

# (id, title, category, description, preconditions, steps, input, expected, remarks)
TEST_CASES = [
("TC01","Customer signup with valid details","A - Customer Authentication","New customer registers with complete valid details.","App running; no account exists for the email.","1. Open /customer/signup. 2. Fill all fields. 3. Submit.","Name: Test User, Email: testuser@nova.bank, Password: Test@1234, Phone: +91 98765 00001","Account created; user redirected to customer dashboard; profile + customer + savings account rows exist.","—"),
("TC02","Customer signup with missing mandatory fields","A - Customer Authentication","Signup is rejected when mandatory fields are empty.","App running on /customer/signup.","1. Leave full name and password blank. 2. Submit.","Name: (blank), Email: test2@nova.bank, Password: (blank)","Inline 'required field' errors; no account created; no navigation.","—"),
("TC03","Customer signup with an invalid email","A - Customer Authentication","Signup rejects a malformed email address.","App running on /customer/signup.","1. Enter email 'not-an-email'. 2. Fill other fields. 3. Submit.","Email: not-an-email","'Enter a valid email address' error; no account created.","—"),
("TC04","Customer signup with an existing email","A - Customer Authentication","Signup rejects an email that is already registered.","Account aarav@nova.bank already exists.","1. Open /customer/signup. 2. Enter aarav@nova.bank. 3. Submit.","Email: aarav@nova.bank, other fields valid","'An account with this email already exists' error; no duplicate profile/customer row.","—"),
("TC05","Customer login with valid credentials","A - Customer Authentication","Registered customer can log in.","Customer aarav@nova.bank exists.","1. Open /customer/login. 2. Enter credentials. 3. Submit.","aarav@nova.bank / Customer@123","Redirect to /customer/dashboard; welcome shows 'Aarav Sharma'; session persists.","—"),
("TC06","Customer login with incorrect password","A - Customer Authentication","Login fails with a wrong password.","Customer aarav@nova.bank exists.","1. Open /customer/login. 2. Enter correct email, wrong password. 3. Submit.","aarav@nova.bank / Wrong@123","'Invalid credentials' error; stays on login page; no session created.","—"),
("TC07","Customer logout","A - Customer Authentication","Logged-in customer can log out cleanly.","Logged in as aarav@nova.bank.","1. Click Logout in sidebar/header. 2. Confirm if asked.","—","Session cleared; redirected to landing/login; protected dashboard URL then redirects to login.","—"),
("TC08","Customer session persistence after refresh","A - Customer Authentication","Session survives a page refresh.","Logged in as aarav@nova.bank.","1. Log in. 2. Refresh the browser (F5).","—","Still on /customer/dashboard as Aarav Sharma; no re-login prompt.","—"),
("TC09","Employee login with valid credentials","B - Employee Authentication","Registered employee can log in.","Employee rohan.employee@nova.bank exists (provisioned by admin).","1. Open /employee/login. 2. Enter credentials. 3. Submit.","rohan.employee@nova.bank / Employee@123","Redirect to /employee/dashboard; employee name shown.","—"),
("TC10","Employee login with incorrect credentials","B - Employee Authentication","Employee login fails with wrong credentials.","Employee account exists.","1. Open /employee/login. 2. Enter wrong password. 3. Submit.","rohan.employee@nova.bank / Wrong@123","'Invalid credentials' error; no session; stays on login page.","—"),
("TC11","Employee attempts to access the admin dashboard","B - Employee Authentication","Employee must not reach admin functions by URL.","Logged in as employee.","1. As employee, navigate directly to /admin/dashboard.","URL: /admin/dashboard","Redirected to employee login/dashboard with 'unauthorized' message; no admin data shown.","—"),
("TC12","Unauthorized employee registration attempt","B - Employee Authentication","There is no public employee registration route.","App running.","1. Try to open /employee/signup (or any public employee-register link).","—","No such public route/form exists; user is redirected or shown 404/login.","—"),
("TC13","Admin login with valid credentials","C - Admin Authentication","Admin can log in.","Admin admin@nova.bank exists.","1. Open /admin/login. 2. Enter credentials. 3. Submit.","admin@nova.bank / Admin@123","Redirect to /admin/dashboard; totals (customers, accounts, employees, transactions) shown.","—"),
("TC14","Admin login with incorrect credentials","C - Admin Authentication","Admin login fails with wrong credentials.","Admin account exists.","1. Open /admin/login. 2. Enter wrong password. 3. Submit.","admin@nova.bank / Wrong@123","'Invalid credentials' error; no session.","—"),
("TC15","Admin attempts to access owner dashboard","C - Admin Authentication","Admin must not reach owner-level functionality.","Logged in as admin.","1. As admin, navigate directly to /owner/dashboard.","URL: /owner/dashboard","Redirected/denied; no owner data shown; admin cannot change owner permissions.","—"),
("TC16","Unauthorized admin registration attempt","C - Admin Authentication","There is no public admin registration route.","App running.","1. Try to open /admin/signup.","—","No such public route/form exists; redirected or shown 404/login.","—"),
("TC17","Owner login with valid credentials","D - Owner Authentication","Owner can log in.","Owner owner@nova.bank exists (preconfigured).","1. Open /owner/login. 2. Enter credentials. 3. Submit.","owner@nova.bank / Owner@123","Redirect to /owner/dashboard; whole-bank statistics and audit logs shown.","—"),
("TC18","Owner login with incorrect credentials","D - Owner Authentication","Owner login fails with wrong credentials.","Owner account exists.","1. Open /owner/login. 2. Enter wrong password. 3. Submit.","owner@nova.bank / Wrong@123","'Invalid credentials' error; no session.","—"),
("TC19","Customer attempts to access owner dashboard","D - Owner Authentication","Customer must not reach the owner dashboard by URL.","Logged in as customer.","1. As customer, navigate directly to /owner/dashboard.","URL: /owner/dashboard","Redirected to customer login/dashboard; no owner data shown.","—"),
("TC20","Employee attempts to access owner dashboard","D - Owner Authentication","Employee must not reach the owner dashboard by URL.","Logged in as employee.","1. As employee, navigate directly to /owner/dashboard.","URL: /owner/dashboard","Redirected/denied; no owner data shown.","—"),
("TC21","Display customer account details","E - Banking Operations","Customer dashboard shows correct account details.","Logged in as aarav@nova.bank; seeded accounts exist.","1. Open dashboard. 2. Open account details.","—","Account number 1001001001, type savings, balance, IFSC NOVA0001234, branch and status shown correctly.","—"),
("TC22","Retrieve transaction history","E - Banking Operations","Transaction history lists the customer's transactions.","Logged in as aarav@nova.bank; seeded txns exist.","1. Open Transaction History.","—","Seeded transactions listed newest-first with amount, type, description and reference id.","—"),
("TC23","Successful money transfer","E - Banking Operations","A valid transfer moves money and records it.","Logged in as Aarav; savings balance >= transfer amount.","1. Open Transfer. 2. Select source 1001001001, destination Priya 1001002001, amount 1000, description. 3. Confirm.","Amount: 1000, From: 1001001001, To: 1001002001","Success screen with reference id (NOVA…); both balances updated; transaction row created.","—"),
("TC24","Transfer with insufficient balance","E - Banking Operations","Transfer above the balance is rejected and moves nothing.","Logged in as Aarav; balance < 999999.","1. Attempt transfer of 999999.","Amount: 999999","'Insufficient funds' error; both balances unchanged; no transaction row.","—"),
("TC25","Transfer with zero amount","E - Banking Operations","A zero-amount transfer is rejected.","Logged in as Aarav.","1. Attempt transfer of 0.","Amount: 0","Validation error 'amount must be greater than zero'; no balance change.","—"),
("TC26","Transfer with negative amount","E - Banking Operations","A negative-amount transfer is rejected.","Logged in as Aarav.","1. Attempt transfer of -500.","Amount: -500","Validation error; no balance change; no transaction row.","—"),
("TC27","Transfer to invalid account","E - Banking Operations","Transfer to a non-existent account is rejected.","Logged in as Aarav.","1. Attempt transfer to account 9999999999.","To: 9999999999, Amount: 500","'Destination account not found' error; sender balance unchanged.","—"),
("TC28","Verify sender balance after transfer","E - Banking Operations","Sender balance decreases by exactly the transfer amount.","Transfer TC23 completed (amount 1000).","1. Read sender balance before and after TC23.","Amount: 1000","Sender balance after = before − 1000 (to the paise).","—"),
("TC29","Verify receiver balance after transfer","E - Banking Operations","Receiver balance increases by exactly the transfer amount.","Transfer TC23 completed (amount 1000).","1. Read receiver balance before and after TC23.","Amount: 1000","Receiver balance after = before + 1000.","—"),
("TC30","Verify transaction records after transfer","E - Banking Operations","A completed transfer leaves a correct transaction record.","Transfer TC23 completed.","1. Open transaction history / inspect transactions table.","Reference id from TC23","One transfer row with correct from/to accounts, amount, status completed, unique reference id.","—"),
("TC31","Prevent duplicate transaction execution","E - Banking Operations","Retrying the same transfer (same idempotency key) moves money once.","Logged in as Aarav; transfer prepared.","1. Submit transfer with idempotency key K. 2. Resubmit identical request with same key K.","Same amount/accounts, same idempotency key","Second submission returns the original reference id; balances moved only once; only one transaction row.","BLOCKED until verified against live transfer function; demo-store behaviour to be confirmed in run."),
("TC32","Admin retrieves customer information","F - Admin and Employee Operations","Admin can look up a customer and see their accounts.","Logged in as admin.","1. Open Customers. 2. Search 'Aarav'. 3. Open profile.","Search: Aarav","Customer profile, accounts and status shown; no other customer's private data leaked in the view.","—"),
("TC33","Admin creates an employee account","F - Admin and Employee Operations","Admin can provision a new employee.","Logged in as admin.","1. Open Employee Management. 2. Add employee with valid details. 3. Save.","Name: New Employee, Email: new.emp@nova.bank, Dept: Customer Service","Employee appears in list with code EMP…; new employee can log in at /employee/login.","—"),
("TC34","Admin updates customer account status","F - Admin and Employee Operations","Admin can freeze/activate an account.","Logged in as admin; customer account active.","1. Open Accounts. 2. Freeze account 1001001001. 3. Verify; then re-activate.","Account: 1001001001 → frozen","Status changes to frozen (and back to active); frozen account rejects transfers.","—"),
("TC35","Employee searches for a customer","F - Admin and Employee Operations","Employee can find a customer by name/email/account.","Logged in as employee.","1. Open Customer Lookup. 2. Search 'aarav@nova.bank'.","Search: aarav@nova.bank","Matching customer shown with accounts and recent activity; employee cannot edit balances.","—"),
("TC36","Employee flags a suspicious transaction","F - Admin and Employee Operations","Employee can flag a transaction for admin review.","Logged in as employee; transaction exists.","1. Open Transaction Monitoring. 2. Flag a transaction with a reason. 3. Save.","Reason: Unusually large debit — verify with customer","Flag appears in flagged_transactions with status under_review; admin sees it in their queue.","—"),
("TC37","Verify primary key uniqueness","G - Database Testing","Duplicate primary keys are rejected by the database.","Schema applied (Supabase/Postgres).","1. Insert a second row into profiles with an existing id. 2. Observe result.","Duplicate id","INSERT fails with unique/primary-key violation; original row unchanged.","BLOCKED until live Supabase project is available."),
("TC38","Verify foreign key integrity","G - Database Testing","Rows referencing non-existent parents are rejected.","Schema applied.","1. Insert bank_accounts with customer_id = random UUID. 2. Observe result.","customer_id: 00000000-0000-0000-0000-000000000000","INSERT fails with foreign-key violation.","BLOCKED until live Supabase project is available."),
("TC39","Verify invalid transaction records are rejected","G - Database Testing","Invalid amounts/accounts cannot be stored as transactions.","Schema applied.","1. Insert transaction amount 0 / −100 / from_account = to_account. 2. Observe result.","Amount: 0, then -100, then self-transfer","Each INSERT fails (CHECK constraint txn amount > 0 / not-self).","BLOCKED until live Supabase project is available."),
("TC40","Verify unauthorized database access is blocked through RLS","G - Database Testing","RLS prevents a customer reading another customer's rows.","Schema + RLS applied; two customers exist.","1. As customer A, query bank_accounts / transactions. 2. Attempt update of balance. 3. Attempt role change.","As aarav@nova.bank","Only A's rows returned; balance UPDATE returns 0 rows/denied; role UPDATE denied.","BLOCKED until live Supabase project is available."),
("TC41","Verify light mode","H - UI and Validation","Light theme renders correctly across pages.","App running.","1. Switch to light mode. 2. Visit landing, login, dashboard.","Theme: light","Light backgrounds, navy text, emerald accents, readable contrast, no broken layout.","—"),
("TC42","Verify dark mode","H - UI and Validation","Dark theme renders correctly across pages.","App running.","1. Switch to dark mode. 2. Visit landing, login, dashboard.","Theme: dark","Midnight navy background, soft white text, emerald/teal accents, readable contrast.","—"),
("TC43","Verify theme persistence after refresh","H - UI and Validation","Theme choice survives a refresh.","App running.","1. Select dark mode. 2. Refresh page.","Theme: dark → refresh","Dark mode still applied after refresh (localStorage).","—"),
("TC44","Verify responsive layout","H - UI and Validation","Layout works on mobile widths without overflow.","App running.","1. Resize viewport to 390×844. 2. Visit dashboard and login.","Viewport: 390×844","Sidebar collapses, cards stack, no horizontal scroll, all actions reachable.","—"),
("TC45","Verify transaction search and filtering","H - UI and Validation","Search/filter returns only matching transactions.","Logged in as Aarav; seeded txns exist.","1. Search 'Salary'. 2. Filter type=debit.","Search: Salary; Filter: debit","Only matching rows shown; clearing restores full list.","—"),
("TC46","Verify required field validation","H - UI and Validation","Required fields are validated on login, signup and transfer forms.","App running.","1. Submit login with blank email/password. 2. Submit transfer with blank amount.","Blank fields","Inline errors on each form; no submission / no transaction created.","—"),
("TC47","Verify protected routes","I - Security and Session Testing","Unauthenticated users cannot open dashboards by URL.","Logged out.","1. Visit /customer/dashboard, /admin/dashboard, /owner/dashboard while logged out.","URLs as listed","Each redirects to the relevant login page; no dashboard data rendered.","—"),
("TC48","Verify session expiration handling","I - Security and Session Testing","An expired session forces re-login gracefully.","Logged in; session expired/invalidated.","1. Invalidate session (or wait for expiry). 2. Try to open dashboard.","—","Redirected to login with a friendly 'session expired, please log in again' message.","May be BLOCKED without a live Supabase session to expire."),
("TC49","Verify customers cannot access other customers' private information","I - Security and Session Testing","Customer A cannot see Customer B's accounts/transactions.","Two customers exist; logged in as A.","1. As Aarav, try to view Priya's account/transactions (URL, search, API).","Target: Priya's data","No Priya data is shown; direct access attempts are denied/empty.","Live-DB part BLOCKED until Supabase RLS is connected."),
("TC50","Verify privileged role changes cannot be performed by unauthorized users","I - Security and Session Testing","No client can change its own or another user's role.","Logged in as customer.","1. As customer, attempt UPDATE profiles SET role='admin' (app UI if any, then direct DB call).","role: admin","Change is rejected (RLS: no role-update policy for clients); role remains 'customer'.","BLOCKED until live Supabase project is available."),
]

COLUMNS = ["ID","Title","Category","Description","Preconditions","Steps","Input Data","Expected Result","Actual Result","Status","Remarks"]

# ---------------------------------------------------------------------------
# Generators
# ---------------------------------------------------------------------------
def write_test_cases_md():
    lines = ["# NOVA BANK — Test Cases (TC01–TC50)\n",
             "**Team C3-16** · Repo: https://github.com/YUKTA2907/Bank_management-Sys\n",
             "Categories: A Customer Auth · B Employee Auth · C Admin Auth · D Owner Auth · "
             "E Banking Operations · F Admin/Employee Ops · G Database · H UI/Validation · I Security/Session\n",
             "> **Honesty rule:** Status is NOT RUN unless the case was actually executed. "
             "Do not change a status to PASS without evidence (see Testing_Report.md).\n"]
    for tc in TEST_CASES:
        tid, title, cat, desc, pre, steps, inp, exp, rem = tc
        lines.append(f"## {tid} — {title}\n")
        lines.append(f"- **Category:** {cat}")
        lines.append(f"- **Description:** {desc}")
        lines.append(f"- **Preconditions:** {pre}")
        lines.append(f"- **Test Steps:** {steps}")
        lines.append(f"- **Input Data:** {inp}")
        lines.append(f"- **Expected Result:** {exp}")
        lines.append(f"- **Actual Result:** Not yet executed")
        lines.append(f"- **Status:** NOT RUN")
        lines.append(f"- **Remarks:** {rem}\n")
    (DOCS / "Test_Cases.md").write_text("\n".join(lines), encoding="utf-8")
    print(f"wrote Test_Cases.md ({len(TEST_CASES)} cases)")

def write_xlsx():
    try:
        from openpyxl import Workbook
        from openpyxl.styles import Font, PatternFill, Alignment
    except ImportError:
        print("openpyxl NOT installed — xlsx skipped. Install with: pip install openpyxl")
        # CSV fallback so the data is still usable
        import csv
        with open(DOCS / "Test_Cases.csv", "w", newline="", encoding="utf-8") as f:
            w = csv.writer(f); w.writerow(COLUMNS)
            for tc in TEST_CASES:
                w.writerow([tc[0], tc[1], tc[2], tc[3], tc[4], tc[5], tc[6], tc[7], "Not yet executed", "NOT RUN", tc[8]])
        print("wrote Test_Cases.csv (fallback)")
        return False
    wb = Workbook(); ws = wb.active; ws.title = "Test Cases"
    ws.append(COLUMNS)
    for c in ws[1]:
        c.font = Font(bold=True, color="FFFFFF")
        c.fill = PatternFill("solid", fgColor="0F2A44")
        c.alignment = Alignment(wrap_text=True, vertical="top")
    for tc in TEST_CASES:
        ws.append([tc[0], tc[1], tc[2], tc[3], tc[4], tc[5], tc[6], tc[7], "Not yet executed", "NOT RUN", tc[8]])
    widths = [8, 42, 26, 48, 36, 52, 32, 48, 20, 11, 30]
    for i, w in enumerate(widths, 1):
        ws.column_dimensions[chr(64+i) if i <= 26 else "A"].width = w
    ws.freeze_panes = "A2"
    ws.auto_filter.ref = ws.dimensions
    for row in ws.iter_rows(min_row=2):
        for c in row:
            c.alignment = Alignment(wrap_text=True, vertical="top")
    wb.save(DOCS / "Test_Cases.xlsx")
    print(f"wrote Test_Cases.xlsx ({len(TEST_CASES)} rows)")
    return True

def md_to_pdf(md_path, pdf_path, title):
    """Minimal Markdown -> PDF via reportlab. Falls back to an HTML file."""
    try:
        from reportlab.lib.pagesizes import A4
        from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
        from reportlab.lib.units import mm
        from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, PageBreak
        from reportlab.lib.enums import TA_LEFT
    except ImportError:
        html = "<html><body><h1>" + title + "</h1><pre>" + md_path.read_text(encoding="utf-8").replace("&","&amp;").replace("<","&lt;") + "</pre></body></html>"
        (pdf_path.with_suffix(".html")).write_text(html, encoding="utf-8")
        print(f"reportlab missing — wrote {pdf_path.with_suffix('.html').name} instead of PDF")
        return False
    text = md_path.read_text(encoding="utf-8")
    styles = getSampleStyleSheet()
    h1 = ParagraphStyle("h1", parent=styles["Heading1"], fontSize=18, spaceAfter=8, textColor="#0F2A44")
    h2 = ParagraphStyle("h2", parent=styles["Heading2"], fontSize=13, spaceAfter=6, textColor="#0F766E")
    h3 = ParagraphStyle("h3", parent=styles["Heading3"], fontSize=11, spaceAfter=4)
    body = ParagraphStyle("body", parent=styles["BodyText"], fontSize=9.5, leading=13, spaceAfter=5)
    story = [Paragraph(title, h1), Spacer(1, 4*mm)]
    def esc(s):
        return s.replace("&","&amp;").replace("<","&lt;").replace(">","&gt;")
    for line in text.splitlines():
        line = line.strip()
        if not line: continue
        if line.startswith("### "): story.append(Paragraph(esc(line[4:]), h3))
        elif line.startswith("## "): story.append(Paragraph(esc(line[3:]), h2))
        elif line.startswith("# "): continue
        elif line.startswith("|") and line.endswith("|"): continue  # tables omitted in PDF; see .md
        else:
            # strip markdown emphasis/code markers for clean PDF text
            clean = re.sub(r"[*_`]+", "", line)
            story.append(Paragraph(esc(clean), body))
    SimpleDocTemplate(str(pdf_path), pagesize=A4, topMargin=18*mm, bottomMargin=18*mm,
                      leftMargin=18*mm, rightMargin=18*mm, title=title).build(story)
    print(f"wrote {pdf_path.name}")
    return True

def main():
    DOCS.mkdir(parents=True, exist_ok=True)
    write_test_cases_md()
    write_xlsx()
    # PDFs from the .md docs (only if the source .md exists)
    pdf_map = [
        (DOCS / "Test_Cases.md", DOCS / "Test_Cases.pdf", "NOVA BANK — Test Cases TC01–TC50"),
        (DOCS / "Testing_Report.md", DOCS / "Testing_Report.pdf", "NOVA BANK — Testing Report"),
        (DOCS / "Project_Report.md", DOCS / "Project_Report.pdf", "NOVA BANK — Project Report"),
        (DOCS / "Team_Presentation_Guide.md", DOCS / "Team_Presentation_Guide.pdf", "NOVA BANK — Team Presentation Guide"),
        (DB / "ER_Diagram.md", DOCS / "Database_Documentation.pdf", "NOVA BANK — Database Documentation"),
    ]
    for md_path, pdf_path, title in pdf_map:
        if md_path.exists():
            md_to_pdf(md_path, pdf_path, title)
        else:
            print(f"SKIP {pdf_path.name}: source {md_path.name} not found")
    # Screenshots document — honest placeholder, never fabricated screenshots
    shots = DOCS / "Screenshots_Document.md"
    shots.write_text(
        "# NOVA BANK — Screenshot Documentation\n\n"
        "**Status: PLACEHOLDER — no screenshots have been captured yet.**\n\n"
        "Screenshots must be captured from the actual running application "
        "(`npm run dev` → http://localhost:5173) and pasted/embedded here. "
        "Do not use mockups as evidence.\n\n"
        "Checklist: 1 Landing · 2 Customer login · 3 Customer signup · 4 Customer dashboard · "
        "5 Account details · 6 Transaction history · 7 Money transfer · 8 Employee login · "
        "9 Employee dashboard · 10 Admin login · 11 Admin dashboard · 12 Owner login · "
        "13 Owner dashboard · 14 Light mode · 15 Dark mode · 16 Responsive (mobile width) · "
        "17 Test execution (`npm run test` terminal output).\n", encoding="utf-8")
    md_to_pdf(shots, DOCS / "Screenshots_Document.pdf", "NOVA BANK — Screenshot Documentation")
    print("done.")

if __name__ == "__main__":
    main()
