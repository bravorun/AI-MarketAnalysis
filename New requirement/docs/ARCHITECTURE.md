# EquityHut — System Architecture

Companion to [SRS.md](SRS.md). This document defines the technical architecture needed to satisfy the functional and non-functional requirements, for both the MVP/demo deployment and the production-hardened evolution.

---

## 1. Architectural Drivers

Pulled directly from the NFRs that most shape structural decisions:

| Driver | Requirement(s) | Architectural implication |
|---|---|---|
| AI provider is slow, rate-limited, and unreliable | NFR-PERF-03, NFR-AVAIL-01/02, FR-AI-03/04/05 | Dedicated **AI Gateway** layer with caching, sequencing, retry, and fallback — never called directly from the client. |
| Secrets must never reach the browser | NFR-SEC-01/02 | All external calls (AI, market data) are server-side only; strict client/server boundary. |
| Portfolio data is per-user sensitive financial data | NFR-SEC-05 | Server-derived identity for every data-access check; no client-trusted user IDs. |
| MVP now, enterprise later | REQUIREMENTS.md §12, SRS §9 | Architecture must support swapping SQLite→Postgres, in-memory cache→Redis, and client session→server session without a rewrite. |
| Five dashboard data sources, one page | FR-DASH-08/09 | Server-side orchestration/sequencing of AI calls, not five independent client fetches. |
| Modularity for a small team maintaining many domains | NFR-MAINT-01/02/03 | Domain-oriented modular monolith rather than premature microservices. |

## 2. Architecture Style

**Modular monolith**, deployed as a single full-stack web application (e.g., Next.js-style app with server-rendered pages and colocated API routes, or an equivalent React SPA + Node/Express API). Rationale:

- Team size and scope don't justify microservice operational overhead.
- Internal module boundaries (auth, portfolio, dashboard, stock-analysis, ai-gateway, calculators) give the same separation-of-concerns benefit as services, without network hops between them.
- The **AI Gateway** is the one component built with a clean internal interface so it *could* be extracted into its own service later (e.g., if AI traffic needs independent scaling) without disturbing the rest of the app.

---

## 3. System Context (C4 Level 1)

```mermaid
flowchart TB
    User["Retail Investor / Demo User<br/>(browser)"]
    EH["EquityHut Web Application"]
    Gemini["Gemini AI API<br/>(structured content generation)"]
    MarketFuture["Market Data Provider<br/>(future — live prices/indices)"]
    EmailFuture["Email/Newsletter Provider<br/>(future)"]

    User -->|HTTPS| EH
    EH -->|Server-side API calls, schema-constrained| Gemini
    EH -.->|planned| MarketFuture
    EH -.->|planned| EmailFuture
```

## 4. Container View (C4 Level 2)

```mermaid
flowchart TB
    subgraph Client["Browser"]
        SPA["Web Client<br/>(React UI: marketing, dashboard, portfolio, stock detail, calculators)"]
    end

    subgraph Server["EquityHut Application Server"]
        API["API Layer<br/>REST endpoints, request validation"]
        AuthSvc["Auth Service<br/>signup/login/session"]
        PortSvc["Portfolio Service<br/>CRUD + valuation math"]
        DashSvc["Dashboard Orchestrator<br/>sequenced data aggregation"]
        StockSvc["Stock Analysis Service"]
        CalcSvc["Calculator Service<br/>(pure functions, no I/O)"]
        AIGW["AI Gateway<br/>cache · schema validate · retry/backoff · rate limit · fallback"]
        Cache[("Cache<br/>MVP: in-process<br/>Prod: Redis")]
    end

    DB[("Relational DB<br/>MVP: SQLite<br/>Prod: PostgreSQL")]
    Gemini["Gemini AI API"]

    SPA -->|HTTPS/JSON| API
    API --> AuthSvc
    API --> PortSvc
    API --> DashSvc
    API --> StockSvc
    API --> CalcSvc

    DashSvc --> PortSvc
    DashSvc --> AIGW
    StockSvc --> AIGW

    AuthSvc --> DB
    PortSvc --> DB

    AIGW --> Cache
    AIGW -->|throttled, retried, server-side only| Gemini
```

**Key point:** `CalcSvc` (SIP/EMI) is pure client-computable logic — it has no external dependency and can run entirely in the browser for instant feedback (NFR-PERF-05), while still being unit-testable as a shared module.

## 5. AI Gateway — Component View (C4 Level 3)

This is the highest-risk component (external dependency, latency, cost, and legal-disclosure implications) and gets the most internal structure.

```mermaid
flowchart LR
    Caller["Dashboard Orchestrator /<br/>Stock Analysis Service"] --> Gate

    subgraph Gate["AI Gateway"]
        direction TB
        Key["Cache Key Builder<br/>hash(function, args)"]
        CacheCheck{"Cache hit<br/>within TTL?"}
        RateLimiter["Request Sequencer<br/>/ Rate Limiter"]
        Client["Gemini Client<br/>(structured-output mode)"]
        Validator["Response Schema Validator"]
        ErrClassifier{"Error type?"}
        Retry["Retry with exponential backoff<br/>(max 3 attempts)"]
        Fallback["Fallback Handler<br/>(stale cache / static content / explicit unavailable state)"]
    end

    Key --> CacheCheck
    CacheCheck -->|yes| Return1["Return cached result"]
    CacheCheck -->|no| RateLimiter --> Client --> Validator
    Validator -->|valid| StoreCache["Write-through cache (TTL by function)"] --> Return2["Return result"]
    Validator -->|invalid / exception| ErrClassifier
    ErrClassifier -->|throttling| Retry --> Client
    ErrClassifier -->|other| Fallback
    Retry -->|exhausted| Fallback
    Fallback --> Return3["Return safe fallback + log"]
```

Design contract for this component (traces to FR-AI-01…09):

- **Single entry point per capability**: `analyzeStock(symbol)`, `getIndices()`, `getMarketNews()`, `getPortfolioAdvice(portfolioSnapshot)`, `getRecommendations()`, `getLivePrices(symbols[])`. Callers never talk to the Gemini SDK directly.
- **Cache key = function name + normalized argument signature** (e.g., sorted/uppercased symbol list), so equivalent calls always hit the same cache entry.
- **TTL table is configuration, not code** — see §7.
- **Throttling detection is a typed error** (`AIThrottleError`), distinct from `AIValidationError` (schema mismatch) and generic `AIProviderError`, so retry logic and logging can branch cleanly (FR-AI-08).
- **Fallback never throws to the caller** — it always returns a well-formed "degraded" result object (`{status: 'unavailable', reason}`) so the UI can render a friendly empty/degraded state instead of crashing (NFR-AVAIL-01/03).

## 6. Key Sequence: Dashboard Load

Shows the sequencing/throttling requirement (FR-DASH-08/09) and independent panel failure (FR-DASH-11).

```mermaid
sequenceDiagram
    participant U as Browser
    participant D as Dashboard Orchestrator
    participant P as Portfolio Service
    participant G as AI Gateway
    participant C as Cache
    participant AI as Gemini API

    U->>D: GET /api/dashboard
    D->>P: fetch portfolio(userId from session)
    P-->>D: holdings[]
    par sequenced, not all-at-once
        D->>G: getIndices()
        G->>C: check cache
        alt cache miss
            G->>AI: request indices (schema-constrained)
            AI-->>G: structured response
            G->>C: store (TTL 10m)
        end
        G-->>D: indices
    and
        D->>G: getMarketNews()
        Note over D,G: fired after indices per sequencing policy
    and
        D->>G: getRecommendations()
    and
        D->>G: getPortfolioAdvice(holdings)
        Note over G: cache key includes portfolio-state hash, TTL 24h
    end
    D-->>U: stream/return panels independently
    Note over U: each panel renders its own skeleton -> data/error state
```

## 7. Caching Strategy

| Data | TTL | Cache key basis | Notes |
|---|---|---|---|
| Market indices | 10 min | `indices` (static function, no args) | High-read, low-cardinality — cheap to keep warm. |
| Market news | 15 min | `news` | |
| Recommendations | 60 min | `recommendations` | |
| Live prices | 5 min | `prices:<sorted-symbol-list>` | Shortest TTL — closest to "real time" claim. |
| Stock analysis (default) | 30 min | `analysis:<SYMBOL>` | |
| Portfolio advice | 24 hours | `advice:<userId>:<hash(portfolio holdings)>` | Invalidates automatically when the portfolio changes, without an explicit invalidation call. |

- **MVP backend**: in-process memory cache (single instance, acceptable since MVP runs as one process).
- **Production backend**: Redis (or equivalent managed cache), required once the API layer scales to multiple instances (NFR-SCALE-02) — otherwise each instance would have a cold, inconsistent cache.
- **Eviction**: TTL-based expiry only for v1; no manual invalidation endpoint is required by the requirements, but the advice cache key already self-invalidates on portfolio change by construction.

## 8. Security Architecture

### 8.1 Trust boundary

```mermaid
flowchart LR
    subgraph Untrusted["Untrusted (Browser)"]
        UI["Web Client"]
    end
    subgraph Trusted["Trusted (Server)"]
        API["API Layer"]
        Secrets[("Secrets:<br/>DB creds, Gemini API key,<br/>session signing key")]
    end
    UI -->|"session cookie only —<br/>no API keys, no other users' data"| API
    API --> Secrets
```

Nothing in `Untrusted` ever holds a provider API key or another user's data. Every request that crosses into `Trusted` is re-authenticated and re-authorized server-side — the client is never trusted to say "I am user 42."

### 8.2 AuthN/AuthZ flow

**MVP** (acceptable only for a clearly-labeled demo/prototype, per SRS §9 pre-production gate):

```mermaid
sequenceDiagram
    participant U as Browser
    participant API as API Layer
    participant DB as SQLite
    U->>API: POST /api/auth/login {email, password}
    API->>DB: lookup user by email
    DB-->>API: user row (password compared in app code)
    API-->>U: {id, email, name} + session object stored client-side
    Note over U: MVP: session persisted in browser storage — NOT server-validated on each request
```

**Production** (required before any non-demo launch — FR-AUTH-12, NFR-SEC-03/04):

```mermaid
sequenceDiagram
    participant U as Browser
    participant API as API Layer
    participant DB as PostgreSQL
    U->>API: POST /api/auth/login {email, password}
    API->>DB: lookup user, compare bcrypt/argon2 hash
    DB-->>API: match
    API-->>U: Set-Cookie: session (HttpOnly, Secure, SameSite) — signed, server-verifiable
    U->>API: GET /api/portfolio/me (subsequent request)
    API->>API: verify session signature + expiry server-side
    API->>DB: fetch holdings WHERE user_id = session.userId
    Note over API: userId comes from session, never from a client-supplied path/body param
```

### 8.3 Authorization rule (IDOR prevention)

`GET /api/portfolio/:userId` as literally specified in REQUIREMENTS.md §8 is a foot-gun if `:userId` is trusted from the URL. The architecture requires:

- The server resolves the *effective* user from the session, and either (a) ignores the path param and always serves the session's own data, or (b) compares the path param to the session's user id and returns 403 on mismatch.
- This is a hard requirement (NFR-SEC-05), not an implementation detail — recommend exposing `GET /api/portfolio/me` publicly and treating `:userId` as an internal/admin-only variant gated by a future RBAC role.

### 8.4 Secrets management

| Environment | Mechanism |
|---|---|
| Local/dev | `.env` file, git-ignored |
| MVP hosting | Platform environment variables (e.g., host's secret/env store) — never bundled into client JS |
| Production | Managed secrets manager (e.g., cloud provider secret store), injected at deploy time, rotated periodically |

---

## 9. Data Architecture

Full entity detail: [DATA_MODEL.md](DATA_MODEL.md).

```mermaid
erDiagram
    USERS ||--o{ PORTFOLIO : owns
    USERS ||--o{ WATCHLIST : owns
    USERS {
        int id PK
        string email UK
        string password
        string name
    }
    PORTFOLIO {
        int id PK
        int user_id FK
        string symbol
        int shares
        real avg_price
    }
    WATCHLIST {
        int id PK
        int user_id FK
        string symbol
    }
```

| Concern | MVP | Production |
|---|---|---|
| Engine | SQLite (file-based) | PostgreSQL (managed) |
| Access layer | Lightweight query builder / ORM | Same ORM, swap connection driver — recommend an ORM (e.g., Prisma/Drizzle-equivalent) from day one specifically so this swap is a config change, not a rewrite |
| Password storage | Plaintext acceptable *only* if explicitly demo-only and disclosed — **not acceptable for any real user data** | bcrypt/argon2 hash, per-user salt |
| Migrations | Ad hoc / manual | Versioned migration tool, applied via CI/CD |
| Backups | None required | Automated daily snapshot, RPO ≤ 1h |

## 10. Technology Stack

| Layer | MVP choice | Production recommendation |
|---|---|---|
| Frontend | React-based SPA/SSR framework, component library, chart library | Same, hardened build (CSP headers, bundle secret scanning in CI) |
| Backend/API | Colocated API routes within the same app (Node.js) | Same runtime; consider extracting AI Gateway if traffic demands independent scaling |
| Auth | Client-side session object | Server-signed session cookie or JWT + refresh, bcrypt/argon2 |
| Database | SQLite | PostgreSQL (managed, e.g., RDS/Cloud SQL-equivalent) |
| Cache | In-process memory | Redis (managed) |
| AI provider | Gemini (structured output mode) | Same, with a provider-abstraction interface to allow a second provider for failover if needed |
| Hosting | Single-instance PaaS deployment | Containerized (Docker), behind a load balancer, autoscaled |
| CI/CD | Basic build/lint/test on push | Full pipeline: lint, type-check, unit/integration tests, dependency audit, secret scan, staged deploy |
| Observability | Console/basic logs | Centralized structured logging, metrics, alerting, request tracing/correlation IDs |

## 11. Deployment Architecture (Production Target)

```mermaid
flowchart TB
    Users["Users"] -->|HTTPS| CDN["CDN / Edge<br/>static assets"]
    Users -->|HTTPS| LB["Load Balancer / WAF"]
    LB --> App1["App Instance 1"]
    LB --> App2["App Instance 2"]
    LB --> AppN["App Instance N (autoscaled)"]
    App1 & App2 & AppN --> Redis[("Redis Cache")]
    App1 & App2 & AppN --> PG[("PostgreSQL<br/>primary + read replica")]
    App1 & App2 & AppN --> SecretsMgr[("Secrets Manager")]
    App1 & App2 & AppN -->|server-side only| Gemini["Gemini AI API"]
    App1 & App2 & AppN --> Logs["Centralized Logging / Metrics / Alerting"]
```

MVP deployment is the single-`App1` degenerate case of this same diagram (no LB/autoscaling required, SQLite instead of PostgreSQL, in-process cache instead of Redis) — chosen specifically so the production diagram is an *extension*, not a redesign.

## 12. Cross-Cutting Concerns

- **Error handling**: every API error resolves to a shared error envelope `{error: {code, message}}`; internal exceptions are never serialized to the client (NFR-SEC / FR-AI-09).
- **Content provenance labeling**: recommend a shared `<DataSourceBadge>`-style UI element used wherever content is AI-generated, seeded/demo, or (future) live, so users can always tell which is which — this directly closes the "gap" flagged in SRS §9.
- **Rate limiting**: applied at two levels — (1) AI Gateway → Gemini (provider-side protection, FR-AI-04), and (2) production auth endpoints → brute-force protection (NFR-SEC-07).
- **Feature flag for demo mode**: a single config flag distinguishes demo/seeded accounts from real accounts, driving both FR-AUTH-11's UI badge and any future gating of AI cost-incurring calls for anonymous demo traffic.

## 13. Evolution Roadmap (MVP → Enterprise)

| Phase | Scope | Key requirement IDs closed |
|---|---|---|
| 0 — Current MVP | Everything in SRS §5 Must-priority items, demo-usable | FR-* Must items |
| 1 — Security hardening (pre-production gate) | Server-backed sessions, password hashing, secrets audit, ownership checks | FR-AUTH-12, NFR-SEC-01…09 |
| 2 — Data durability | Postgres migration, backups, portfolio edit/delete, watchlist decision | FR-PORT-11/12, FR-DATA-06, NFR-AVAIL-04/05 |
| 3 — Scale & observability | Redis cache, horizontal scaling, monitoring/alerting | NFR-SCALE-01/02, NFR-OBS-03 |
| 4 — Enterprise features | RBAC, admin console, real market data feed, newsletter backend, audit logs | FR-AUTH-13, REQUIREMENTS.md §12 |

## 14. Architecture Decision Records (summary — expand as ADRs if the team wants full history)

| Decision | Options considered | Choice | Rationale |
|---|---|---|---|
| Monolith vs. microservices | Modular monolith / full microservices | Modular monolith | Team size and traffic don't justify service-mesh overhead; domain modules give equivalent maintainability (NFR-MAINT-01). |
| Session strategy (production) | JWT (stateless) / server session store | Server session store (or JWT + short TTL + revocation list) | Needs to support real logout (FR-AUTH-09) with immediate effect; pure stateless JWT makes revocation hard. Final choice is an open decision — see SRS §10. |
| Cache backend (production) | In-process / Redis | Redis | Required once horizontally scaled (NFR-SCALE-02); in-process cache would fragment across instances. |
| AI Gateway extraction | Inline in monolith / separate service | Inline now, service-ready interface | No current load justifies a separate service; interface is kept clean so extraction is possible later without touching callers. |
