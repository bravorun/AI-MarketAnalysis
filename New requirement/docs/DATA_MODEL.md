# EquityHut — Data Model

Companion to [SRS.md](SRS.md) §5.10 (FR-DATA) and [ARCHITECTURE.md](ARCHITECTURE.md) §9.

## 1. Entity-Relationship Diagram

```mermaid
erDiagram
    USERS ||--o{ PORTFOLIO : owns
    USERS ||--o{ WATCHLIST : owns
    USERS {
        int id PK
        string email UK "unique, required"
        string password "hashed in production"
        string name "required"
    }
    PORTFOLIO {
        int id PK
        int user_id FK "-> users.id"
        string symbol "normalized uppercase"
        int shares "> 0"
        real avg_price "> 0"
    }
    WATCHLIST {
        int id PK
        int user_id FK "-> users.id"
        string symbol "normalized uppercase"
    }
```

## 2. Table Definitions

### 2.1 `users`

| Column | Type | Constraints | Notes |
|---|---|---|---|
| `id` | INTEGER | PK, autoincrement | |
| `email` | TEXT | UNIQUE, NOT NULL | Validated format at API layer (FR-AUTH-02) |
| `password` | TEXT | NOT NULL | Plaintext in MVP demo only; bcrypt/argon2 hash required in production (NFR-SEC-03) |
| `name` | TEXT | NOT NULL | FR-AUTH-03 |

**Production additions to consider:** `created_at`, `updated_at`, `role` (for future RBAC — SRS §3), `is_demo` (boolean, drives FR-AUTH-11 demo badge).

### 2.2 `portfolio`

| Column | Type | Constraints | Notes |
|---|---|---|---|
| `id` | INTEGER | PK, autoincrement | |
| `user_id` | INTEGER | FK → `users.id`, NOT NULL | Ownership boundary — see NFR-SEC-05 |
| `symbol` | TEXT | NOT NULL | Uppercase-normalized before write (FR-PORT-03); validated format (FR-PORT-05) |
| `shares` | INTEGER | NOT NULL, > 0 | FR-PORT-04 |
| `avg_price` | REAL | NOT NULL, > 0 | FR-PORT-04 |

**Production additions to consider:** `acquisition_date`, `notes`, `source_ref` (per REQUIREMENTS.md §6.2 optional metadata), `updated_at` for audit (FR-PORT-13), and a unique constraint on `(user_id, symbol)` once position-merging (FR-PORT-12) is implemented, so a symbol can only appear once per user.

### 2.3 `watchlist`

| Column | Type | Constraints | Notes |
|---|---|---|---|
| `id` | INTEGER | PK, autoincrement | |
| `user_id` | INTEGER | FK → `users.id`, NOT NULL | |
| `symbol` | TEXT | NOT NULL | Uppercase-normalized |

**Status flag:** This table exists in the MVP schema but has no corresponding functional requirement describing add/remove/view behavior in REQUIREMENTS.md. Per FR-DATA-06, this must be resolved before release: either implement the full watchlist feature (recommend: `POST /api/watchlist/add`, `DELETE /api/watchlist/:id`, `GET /api/watchlist/:userId` mirroring the portfolio endpoints) or remove any UI affordance that references it.

## 3. Derived / Computed Values (not persisted)

These are computed at read time from `portfolio` rows plus a live/cached price lookup (FR-AI capability "live price fetch") — they are **not** stored columns, to avoid staleness:

| Value | Formula |
|---|---|
| Current value (per holding) | `shares × current_price` |
| Invested value (per holding) | `shares × avg_price` |
| P/L (₹) | `current_value − invested_value` |
| P/L (%) | `(current_value − invested_value) / invested_value × 100` |
| Portfolio allocation % | `holding.current_value / sum(all current_values) × 100` |

## 4. Integrity Rules (application-enforced, DB-enforced where the engine allows)

- `users.email` uniqueness: DB-level `UNIQUE` constraint (works in both SQLite and PostgreSQL).
- `portfolio.user_id` / `watchlist.user_id` referential integrity: `FOREIGN KEY` constraint. Note SQLite requires `PRAGMA foreign_keys = ON` per connection — must be enabled explicitly in the MVP, otherwise the constraint is silently unenforced.
- Numeric positivity (`shares > 0`, `avg_price > 0`): enforced at the API validation layer for both engines; add a `CHECK` constraint in the PostgreSQL production schema as defense-in-depth.
- Symbol normalization (uppercase) and format validation (alphanumeric, max length e.g. 10 chars): enforced at the API layer before any INSERT — never rely on the database to normalize.
- All writes are transactional: validation failures must leave zero rows written (FR-DATA-05) — straightforward in SQLite/PostgreSQL since a single-row insert is already atomic; matters more once multi-row operations (e.g., position merge) are introduced.

## 5. Migration Path: SQLite (MVP) → PostgreSQL (Production)

1. Introduce an ORM/query-builder abstraction in the MVP itself (even against SQLite) so no query is hand-written against SQLite-specific syntax.
2. Author schema as versioned migrations from day one (not a hand-edited `.sqlite` file), using a migration tool compatible with both engines.
3. Add production-only columns (`created_at`, `updated_at`, password hash length accommodation, `role`) via a migration, not a schema rewrite.
4. Cut over: provision managed PostgreSQL, run migrations, backfill/export existing demo data if it needs to persist, point the connection string at PostgreSQL via environment configuration only.
5. Enable connection pooling (e.g., PgBouncer or platform-managed pooling) once horizontally scaled (NFR-SCALE-01/02).

## 6. Sample Seed Data (Demo Account)

To satisfy FR-AUTH-10 / FR-PORT-10 (non-empty demo experience on first load):

```json
{
  "user": { "email": "demo@equityhut.app", "name": "Demo Investor" },
  "portfolio": [
    { "symbol": "TCS", "shares": 10, "avg_price": 3550.00 },
    { "symbol": "HDFCBANK", "shares": 25, "avg_price": 1480.50 },
    { "symbol": "INFY", "shares": 15, "avg_price": 1420.00 }
  ]
}
```
