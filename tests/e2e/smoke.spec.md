# NOVA BANK — E2E Smoke Checklist (Playwright-style, manual)

> **Status: CHECKLIST, not an executed Playwright suite.** Playwright browsers were
> not installed in this environment at writing time, so no browser run is claimed.
> To execute for real: `npm i -D @playwright/test && npx playwright install chromium`
> then convert each step below into a `test()` in `tests/e2e/smoke.spec.ts`
> (baseURL `http://localhost:5173`, app running via `npm run dev`).
> Record the real result per step in `documentation/Test_Cases.xlsx` (TC01–TC50).

## Setup
- [ ] App running: `npm run dev` → http://localhost:5173 responds 200.
- [ ] Demo data seeded (demo mode) or Supabase seed applied.

## Smoke steps (each: action → expected → actual)
1. **Landing** — visit `/` → NOVA BANK hero, tagline, four login links visible.
2. **Theme** — toggle dark mode → `dark` class / dark background; refresh → theme persists (TC42/TC43).
3. **Customer signup validation** — `/customer/signup`, submit empty → required-field errors, no account created (TC02).
4. **Customer signup invalid email** — email `not-an-email` → validation error (TC03).
5. **Customer login** — `aarav@nova.bank` / `Customer@123` → `/customer/dashboard`, welcome "Aarav Sharma" (TC05).
6. **Dashboard data** — total balance, account `1001001001`, recent transactions visible (TC21/TC22).
7. **Transfer success** — transfer ₹1,000 savings → Priya `1001002001` → success + reference id `NOVA…`, sender balance −₹1,000 (TC23/TC28/TC29/TC30).
8. **Transfer insufficient** — transfer ₹9,99,999 → "insufficient funds", balances unchanged (TC24).
9. **Transfer zero/negative** — amount `0` / `-500` → validation error, no transaction row (TC25/TC26).
10. **Transfer invalid account** — destination `9999999999` → "account not found" error (TC27).
11. **Duplicate transfer** — resubmit same transfer with same idempotency key → same reference id, money moved once (TC31).
12. **Search/filter** — search "Salary", filter debit → only matching rows (TC45).
13. **Logout + persistence** — logout → login page; login then refresh → still logged in (TC07/TC08).
14. **Employee login** — `rohan.employee@nova.bank` / `Employee@123` → employee dashboard; search "Aarav" finds customer (TC09/TC35).
15. **Employee blocked from admin** — as employee, visit `/admin/dashboard` → redirected/denied (TC11).
16. **Admin login** — `admin@nova.bank` / `Admin@123` → admin dashboard totals visible (TC13).
17. **Admin blocked from owner** — as admin, visit `/owner/dashboard` → redirected/denied (TC15).
18. **Owner login** — `owner@nova.bank` / `Owner@123` → owner dashboard, audit logs visible (TC17).
19. **Customer blocked from owner** — as customer, visit `/owner/dashboard` → redirected/denied (TC19).
20. **Responsive** — viewport 390×844 → sidebar collapses, no horizontal overflow, cards stack (TC44).

## Playwright sketch (convert, do not paste as "executed")
```ts
// tests/e2e/smoke.spec.ts  — sketch only
import { test, expect } from '@playwright/test';
test('customer login + transfer', async ({ page }) => {
  await page.goto('/customer/login');
  await page.fill('input[type="email"]', 'aarav@nova.bank');
  await page.fill('input[type="password"]', 'Customer@123');
  await page.click('button[type="submit"]');
  await expect(page).toHaveURL(/customer\/dashboard/);
  await expect(page.getByText('Aarav Sharma')).toBeVisible();
});
```
