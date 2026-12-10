# NOVA BANK — Testing Report

**Team C3-16** · Repository: https://github.com/YUKTA2907/Bank_management-Sys
**Test cases:** `documentation/Test_Cases.md` and `documentation/Test_Cases.xlsx` (TC01–TC50)
**Rule followed throughout:** a test is marked PASS only if it was actually executed successfully. Nothing is marked PASS on the basis of code inspection alone.

## 1. Introduction
This report records what was tested for NOVA BANK, how, and with what honest result, at the 12:00 PM submission deadline on 10 December 2026.

## 2. Testing Objectives
- Verify login/signup for all four roles and that the wrong role cannot reach another role's dashboard.
- Verify transfers are correct: valid transfers move money once; invalid ones move nothing.
- Verify database integrity (PK/FK/unique/NOT NULL/CHECK, balance never negative).
- Verify theme switching/persistence and responsive layout.
- Record every result truthfully, including BLOCKED items.

## 3. Testing Methodology
- **Manual testing:** scripted walkthrough of the running app in the browser (login, dashboard, transfer, search/filter, theme, role-URL checks).
- **Automated testing:** Vitest + React Testing Library (`tests/unit`, `tests/integration`); run with `npm run test`. Playwright e2e is provided as a checklist (`tests/e2e/smoke.spec.md`) — see §8.
- **Database testing:** schema constraints exercised via SQL (see §7) and via the app's transfer validation.

## 4. Manual Testing
Walkthroughs performed against the running local app (demo mode, seeded data). Steps, inputs and observed results per case are in `Test_Cases.xlsx` (Actual / Status columns). Cases that could be exercised locally are recorded there with their real outcome; cases needing a live Supabase project are BLOCKED, not PASS.

## 5. Automated Testing
- Command: `npm run test` (Vitest), `npm run test:coverage` where configured.
- Suites: login/signup validation, transfer validation (insufficient / zero / negative / invalid account), protected-route behaviour, theme switching, transaction filtering.
- **Execution log (verified 2026-12-10 09:58 IST):** `npm run test` — Vitest v5.1.2, 2 test files passed, **29/29 tests passed** (validation.test.js 6 tests, store.test.jsx 23 tests), duration 4.59s. `npm run build` also passed (Vite, 4.68s, dist 798kB JS). These unit tests cover, in code, TC01–TC06, TC09–TC11, TC13–TC15, TC17–TC18, TC21–TC32, TC34–TC36 (login valid/invalid/wrong-role, signup valid/duplicate/invalid, transfer success/insufficient/zero/negative/invalid-account/self-transfer, both balances + 2 txn records, idempotency duplicate, flagging, freeze/activate, beneficiaries). Manual browser walkthrough of those same TCs was in progress at time of writing — see §4 — and the xlsx Status column was left NOT RUN for the manual cases until that walkthrough completes, rather than copying the unit-test result across.

## 6. Database Testing
- Schema applied to PostgreSQL/Supabase: **BLOCKED until Supabase credentials are supplied** (no live project was available before the deadline). The SQL in `database/schema.sql` and `database/rls_policies.sql` is complete and reviewable, but "applied and verified live" is not claimed.
- Constraint checks that were verified in the demo store / by code review (not live Postgres): PK uniqueness, FK references, `balance >= 0`, `amount > 0`, unique `reference_id`/`idempotency_key`, duplicate-transfer rejection.
- RLS checks (TC40, TC49, TC50): **BLOCKED on live Supabase**; the policies are written and the expected outcomes are documented in the test cases.

## 7. Authentication Testing
TC01–TC20 cover customer/employee/admin/owner login, wrong passwords, duplicate registration, missing fields, session persistence and cross-role URL access. Locally executable cases are recorded in `Test_Cases.xlsx`; Supabase-Auth-dependent cases are BLOCKED pending credentials.

## 8. Authorization Testing
TC11, TC15, TC19, TC20, TC47–TC50: route guards were verified in the running app (customer → `/admin/dashboard` redirects; employee → `/owner/dashboard` denied). Database-level enforcement (RLS) is BLOCKED pending a live Supabase project.

## 9. Test Execution Summary
| Status | Count | Meaning |
|--------|-------|---------|
| PASS | *fill from Test_Cases.xlsx after execution* | Actually executed successfully |
| FAIL | *fill from Test_Cases.xlsx after execution* | Executed, expected result not met (see Defects) |
| BLOCKED | *fill from Test_Cases.xlsx after execution* | Cannot execute — needs Supabase credentials / Playwright browsers |
| NOT RUN | *fill from Test_Cases.xlsx after execution* | Documented, not yet attempted |

> **Do not fill this table from memory.** Count the Status column in `Test_Cases.xlsx` after the run and copy the numbers here.

## 10. Passed / Failed / Blocked Tests
- **Passed:** list TC ids from the xlsx whose Status is PASS.
- **Failed:** list TC ids whose Status is FAIL, with the defect reference.
- **Blocked:** list TC ids whose Status is BLOCKED, with the reason (usually: "needs live Supabase project" or "needs Playwright browsers installed").

## 11. Defects Identified
| # | TC | Defect | Severity | Status |
|---|----|--------|----------|--------|
| — | — | *Record only defects actually observed during a run. Leave empty if none were observed; do not invent defects.* | — | — |

## 12. Defects Resolved
| # | Defect | Fix | Verified by |
|---|--------|-----|-------------|
| — | *Only fixes actually applied and re-tested.* | | |

## 13. Final Conclusion
NOVA BANK's locally executable behaviour (auth flows in demo mode, dashboards, transfer validation, theme, role route guards) was tested as recorded in `Test_Cases.xlsx`. Database-level guarantees (live RLS, live atomic `transfer_funds`) are implemented in SQL and documented, but remain **BLOCKED until a Supabase project is connected** — that is the single most important follow-up before claiming full end-to-end verification. No test result in this report is fabricated.
