# NOVA BANK — ER Diagram

## Mermaid ER Diagram

```mermaid
erDiagram
    profiles ||--o| customers : "has (1:1)"
    profiles ||--o| employees : "has (1:1)"
    profiles ||--o| administrators : "has (1:1)"
    profiles ||--o{ notifications : "receives"
    profiles ||--o{ audit_logs : "performs"
    customers ||--o{ bank_accounts : "owns"
    customers ||--o{ beneficiaries : "saves"
    customers ||--o{ customer_support : "raises"
    bank_accounts ||--o{ transactions : "sends (from_account_id)"
    bank_accounts ||--o{ transactions : "receives (to_account_id)"
    employees ||--o{ customer_support : "handles"
    transactions ||--o{ flagged_transactions : "flagged as"
    profiles ||--o{ flagged_transactions : "flags / reviews"

    profiles {
        uuid id PK "FK auth.users.id"
        citext email UK
        text full_name
        text role "customer|employee|admin|owner"
        boolean is_active
        timestamptz created_at
        timestamptz updated_at
    }
    customers {
        uuid id PK
        uuid profile_id FK_UK
        citext email UK
        text kyc_status
        text status
    }
    employees {
        uuid id PK
        uuid profile_id FK_UK
        text employee_code UK
        text department
        text status
    }
    administrators {
        uuid id PK
        uuid profile_id FK_UK
        text admin_level "admin|owner"
        text status
    }
    bank_accounts {
        uuid id PK
        uuid customer_id FK
        text account_number UK
        text account_type
        numeric balance "numeric(15,2) >= 0"
        text currency "INR"
        text status
    }
    transactions {
        uuid id PK
        uuid from_account_id FK
        uuid to_account_id FK
        numeric amount "numeric(15,2) > 0"
        text type "credit|debit|transfer"
        text status
        text reference_id UK
        text idempotency_key UK
    }
    beneficiaries {
        uuid id PK
        uuid customer_id FK
        text account_number
        text nickname
    }
    notifications {
        uuid id PK
        uuid profile_id FK
        text type
        boolean is_read
    }
    audit_logs {
        uuid id PK
        uuid actor_id FK
        text action
        jsonb details
    }
    customer_support {
        uuid id PK
        uuid customer_id FK
        uuid employee_id FK
        text status
        text priority
    }
    flagged_transactions {
        uuid id PK
        uuid transaction_id FK
        uuid flagged_by FK
        text status
    }
```

## Relationship Table

| # | Parent | Child | Cardinality | FK | On delete |
|---|--------|-------|-------------|----|-----------|
| 1 | auth.users | profiles | 1 : 1 | profiles.id | CASCADE |
| 2 | profiles | customers | 1 : 1 | customers.profile_id (unique) | CASCADE |
| 3 | profiles | employees | 1 : 1 | employees.profile_id (unique) | CASCADE |
| 4 | profiles | administrators | 1 : 1 | administrators.profile_id (unique) | CASCADE |
| 5 | customers | bank_accounts | 1 : N | bank_accounts.customer_id | RESTRICT |
| 6 | bank_accounts | transactions (from) | 1 : N | transactions.from_account_id | RESTRICT |
| 7 | bank_accounts | transactions (to) | 1 : N | transactions.to_account_id | RESTRICT |
| 8 | customers | beneficiaries | 1 : N | beneficiaries.customer_id | CASCADE |
| 9 | profiles | notifications | 1 : N | notifications.profile_id | CASCADE |
| 10 | profiles | audit_logs | 1 : N | audit_logs.actor_id | SET NULL |
| 11 | customers | customer_support | 1 : N | customer_support.customer_id | CASCADE |
| 12 | employees | customer_support | 1 : N | customer_support.employee_id | SET NULL |
| 13 | transactions | flagged_transactions | 1 : N | flagged_transactions.transaction_id | CASCADE |
| 14 | profiles | flagged_transactions | 1 : N | flagged_transactions.flagged_by / reviewed_by | — |

## Key Design Decisions

- **One profile, one role.** `profiles.role` is the single server-controlled source of truth; `customers` / `employees` / `administrators` are role-specific extensions, not separate logins.
- **Money is `numeric(15,2)`.** Never `float`/`double precision` — avoids rounding errors on paise.
- **Accounts are never deleted while they hold transactions** (`ON DELETE RESTRICT` on `bank_accounts.customer_id` and on transaction FKs), preserving financial history.
- **A transaction needs at least one account** (`txn_needs_an_account`) and can never be self-transfer (`txn_not_self`).
- **Idempotency:** `transactions.idempotency_key` (unique) + `reference_id` (unique) prevent duplicate execution (TC31).
- **Audit trail is append-only:** no UPDATE/DELETE RLS policy exists for `audit_logs`.
