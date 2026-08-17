# EquityHut — Software Requirements Specification (SRS)

| | |
|---|---|
| Document type | Software Requirements Specification |
| Source document | [REQUIREMENTS.md](../REQUIREMENTS.md) (product/business requirements) |
| Companion documents | [ARCHITECTURE.md](ARCHITECTURE.md), [DATA_MODEL.md](DATA_MODEL.md), [API_SPEC.md](API_SPEC.md) |
| Status | Draft v1.0 |
| Date | 2026-08-17 |

This document restates and expands the narrative requirements in `REQUIREMENTS.md` into individually identified, testable functional (FR) and non‑functional (NFR) requirements, each with a priority and acceptance criteria, so they can be tracked, implemented, and verified independently.

Priority uses MoSCoW: **Must** (release blocker), **Should** (important, negotiable for v1), **Could** (nice to have), **Future** (explicitly out of scope for v1, tracked for the production roadmap).

---

## 1. Purpose and Scope

EquityHut is a long-term equity and wealth-advisory web platform providing portfolio tracking, AI-assisted stock research, market dashboards, financial calculators, and investor education content. It is explicitly **informational/educational**, not a SEBI-registered investment advisory service.

This SRS covers the initial release (MVP/demo-capable product) and flags the additional requirements that gate promotion to a production, enterprise-grade deployment (see §10 of `REQUIREMENTS.md` and NFR items marked "pre-production gate" below).

## 2. Definitions, Acronyms, Glossary

| Term | Meaning |
|---|---|
| SIP | Systematic Investment Plan — recurring fixed investment calculator |
| EMI | Equated Monthly Installment — loan repayment calculator |
| MVP | Minimum Viable Product |
| SEBI | Securities and Exchange Board of India (regulator referenced in disclaimers) |
| TTL | Time-to-live, cache expiry duration |
| IDOR | Insecure Direct Object Reference (an authorization vulnerability class) |
| RBAC | Role-Based Access Control |
| JWT | JSON Web Token |
| P/L | Profit / Loss |
| Gemini | The AI provider used for structured, model-generated investment content |

## 3. User Classes

| Class | Description | Relevant sections |
|---|---|---|
| Guest / Demo user | Unauthenticated or seeded demo account; explores the product with prefilled data | FR-AUTH, FR-DASH, FR-PORT |
| Registered retail investor | Authenticated end user tracking a real (self-reported) portfolio | All FR groups |
| System Administrator *(future)* | Manages platform configuration, users | Future RBAC |
| Content Administrator *(future)* | Manages educational/marketing content | Future RBAC |
| Risk/Disclaimer Manager *(future)* | Owns legal disclosure copy and compliance posture | FR-LEGAL |
| Data Operations Manager *(future)* | Owns data quality/market-data pipelines | Future |
| Support Agent *(future)* | Assists end users, limited read access | Future RBAC |

## 4. Assumptions and Constraints

- No real brokerage integration, live exchange feed, or payment processing exists in v1; all such claims in the UI must be avoided (see FR-LEGAL, FR-CLUB).
- AI-generated content (Gemini) is probabilistic and must be schema-validated before being trusted by the UI — never rendered raw/unvalidated.
- MVP persistence is SQLite; production requires PostgreSQL (§7, §12 of REQUIREMENTS.md) — see [DATA_MODEL.md](DATA_MODEL.md).
- MVP session handling is client-side; production requires server-validated sessions — treated as a release-blocking NFR, not a v1 functional feature.

---

## 5. Functional Requirements

### 5.1 Authentication & Access Control (FR-AUTH)

| ID | Requirement | Priority | Acceptance Criteria |
|---|---|---|---|
| FR-AUTH-01 | System provides `POST /api/auth/signup` accepting `email`, `password`, `name`. | Must | Valid request creates a user record and returns 201/200 with `{id, email, name}` (no password). |
| FR-AUTH-02 | Email must be syntactically valid and unique across users. | Must | Invalid format or duplicate email returns 400 with a field-level error; no record created. |
| FR-AUTH-03 | Name is required and non-empty. | Must | Missing/blank name returns 400. |
| FR-AUTH-04 | Password must satisfy a minimum strength policy (length ≥ 8, at least one letter and one number). | Must | Weak password rejected with 400 and actionable message. |
| FR-AUTH-05 | System provides `POST /api/auth/login` accepting `email`, `password`. | Must | Valid credentials return 200 with `{id, email, name}` and establish a session. |
| FR-AUTH-06 | Invalid credentials are rejected. | Must | Wrong password or unknown email returns 401; response does not reveal which field was wrong. |
| FR-AUTH-07 | Authenticated routes (dashboard, portfolio, stock detail, tools) are inaccessible without a valid session. | Must | Direct navigation while unauthenticated redirects to `/login`; API calls return 401. |
| FR-AUTH-08 | Authenticated users are redirected away from `/login` and `/signup`. | Should | Visiting these routes while authenticated redirects to `/dashboard`. |
| FR-AUTH-09 | Logout fully terminates the session. | Must | After logout, protected routes/API calls require re-authentication; no cached session data grants access. |
| FR-AUTH-10 | A default demo/guest account is available, pre-seeded with sample portfolio data. | Must | Demo login immediately shows a populated dashboard and portfolio with no setup steps. |
| FR-AUTH-11 | Demo-mode sessions are visually distinguished from authenticated production-user sessions. | Should | A persistent "Demo mode" badge/indicator is visible while in demo mode. |
| FR-AUTH-12 *(pre-production gate)* | Session management is upgraded to a secure, server-validated mechanism (signed/httpOnly cookie or JWT with server-side revocation check) with expiry. | Must (prod) | Client-side-only session storage is removed; sessions expire and are validated server-side on every protected request. |
| FR-AUTH-13 *(future)* | RBAC supports the enterprise roles in §3. | Future | Not required for v1; tracked for roadmap. |

### 5.2 Portfolio Management (FR-PORT)

| ID | Requirement | Priority | Acceptance Criteria |
|---|---|---|---|
| FR-PORT-01 | `GET /api/portfolio/:userId` returns all holdings owned by that user. | Must | Response is an array of holdings; a user cannot retrieve another user's holdings (see NFR-SEC-05). |
| FR-PORT-02 | `POST /api/portfolio/add` creates a new holding (`symbol`, `shares`, `avg_price`) for the authenticated user. | Must | Valid payload persists a row scoped to the caller's `user_id`. |
| FR-PORT-03 | Stock symbols are normalized to uppercase before storage. | Must | Submitting `tcs` stores/display as `TCS`. |
| FR-PORT-04 | Shares and average price must be positive numeric values. | Must | Zero, negative, or non-numeric values are rejected with 400 before any write. |
| FR-PORT-05 | Malformed symbols (empty, non-alphanumeric, excessive length) are rejected. | Must | Invalid symbol returns 400; no partial record is created. |
| FR-PORT-06 | System computes, per holding: current value, invested value, absolute P/L, and percentage P/L. | Must | Values match `shares × price` arithmetic to 2 decimal places against a reference calculation. |
| FR-PORT-07 | Portfolio view shows aggregate summary totals (invested, current value, total P/L). | Must | Header/summary card totals equal the sum of per-holding values. |
| FR-PORT-08 | An allocation chart shows each holding's % contribution to total portfolio value. | Must | Percentages sum to 100% (± rounding) across all holdings. |
| FR-PORT-09 | Selecting a holding navigates to that stock's detail page. | Must | Click/tap on a row opens `/stocks/:symbol` (or equivalent route). |
| FR-PORT-10 | New/demo accounts are seeded with representative holdings. | Must | First login shows a non-empty portfolio without user action. |
| FR-PORT-11 *(pre-production gate)* | Users can edit and delete existing holdings. | Must (prod) | Edit/delete actions update or remove the persisted row and recalculate summaries. |
| FR-PORT-12 *(should, post-MVP)* | Adding a position in a symbol the user already holds merges into the existing row (weighted-average price, summed shares) instead of creating a duplicate. | Should | Adding 10 more shares of an existing holding updates one row, not two. |
| FR-PORT-13 *(future)* | Portfolio mutations are recorded in an audit trail. | Could | Not required for v1. |

### 5.3 Dashboard (FR-DASH)

| ID | Requirement | Priority | Acceptance Criteria |
|---|---|---|---|
| FR-DASH-01 | Dashboard loads the user's portfolio as the anchor data source. | Must | Portfolio data is fetched first and used to drive personalized panels. |
| FR-DASH-02 | Dashboard shows major market indices/commodities with symbol, name, price, % change. | Must | Grid renders ≥1 index with all four fields populated. |
| FR-DASH-03 | Dashboard shows an AI-generated market news feed with source and time metadata per item. | Must | Each news card shows headline, source, and relative/absolute timestamp. |
| FR-DASH-04 | Dashboard shows long-term stock recommendations (stock, price, rating, horizon, action). | Must | Table renders all five columns per row. |
| FR-DASH-05 | Dashboard shows a sector performance summary. | Must | At least one sector-level performance visualization is present. |
| FR-DASH-06 | Dashboard shows AI-generated personalized investment advice derived from the user's current portfolio. | Must | Advice text/content changes when the underlying portfolio composition changes. |
| FR-DASH-07 | Dashboard provides quick-action shortcuts (calculators, search, key tools). | Should | Shortcuts navigate to the correct destination. |
| FR-DASH-08 | Data is fetched in the defined order: portfolio → indices → news → recommendations → advice. | Must | Network trace shows advice/recommendation calls only fire after portfolio data resolves. |
| FR-DASH-09 | Calls to external AI services are sequenced/throttled so dashboard load does not burst past provider rate limits. | Must | Concurrent outbound AI calls per dashboard load stay within a configured cap. |
| FR-DASH-10 | Each panel shows a loading skeleton while its data is pending. | Must | Skeleton is visible immediately on navigation, before data resolves. |
| FR-DASH-11 | Each panel fails independently with a friendly fallback message on error, without blocking other panels. | Must | Forcing one data source to error still renders the other panels normally. |

### 5.4 Search & Navigation (FR-SEARCH)

| ID | Requirement | Priority | Acceptance Criteria |
|---|---|---|---|
| FR-SEARCH-01 | A stock search control is available in global navigation and on the dashboard. | Must | Search input is reachable from both locations. |
| FR-SEARCH-02 | Search matches a curated symbol/name list, case-insensitively, on symbol and company name. | Must | Typing `tcs` or `Tata Cons` both surface the same result. |
| FR-SEARCH-03 | Search supports submission via Enter key, a Go button, and suggestion-item click. | Must | All three interaction paths navigate to the same result. |
| FR-SEARCH-04 | Selecting a result navigates to the corresponding stock detail page. | Must | Route matches the selected symbol. |
| FR-SEARCH-05 | The suggestion dropdown closes on outside click or on selection. | Must | Dropdown is not visible after either action. |
| FR-SEARCH-06 | Public navigation exposes Home, Calculators, Investor Club. | Must | All three links present and functional when unauthenticated. |
| FR-SEARCH-07 | Authenticated navigation exposes Dashboard, Portfolio, Stock Detail entry points, and Tools. | Must | All links present and functional when authenticated. |
| FR-SEARCH-08 | Navigation collapses to a mobile hamburger menu below defined breakpoints. | Must | At ≤768px width, primary nav collapses; menu opens/closes correctly. |
| FR-SEARCH-09 | Top bar shows user avatar/name and account context when authenticated. | Should | Avatar/name visible after login. |
| FR-SEARCH-10 | Footer presents standard business links and the legal disclaimer on every page. | Must | Disclaimer text present in footer DOM on all routes. |

### 5.5 Stock Detail / Research Page (FR-STOCK)

| ID | Requirement | Priority | Acceptance Criteria |
|---|---|---|---|
| FR-STOCK-01 | Page header shows symbol, name, and a risk rating label. | Must | Risk label renders one of a fixed enum (e.g., Low/Medium/High). |
| FR-STOCK-02 | Page shows an AI-generated analyst-consensus summary. | Must | Summary text is present and non-empty when AI call succeeds. |
| FR-STOCK-03 | Page shows the EquityHut composite score plus its five sub-scores: growth, profitability, financial health, valuation, consistency. | Must | All five sub-scores plus a composite are rendered with numeric or letter-grade values. |
| FR-STOCK-04 | Page shows a key financial metrics grid. | Must | Grid includes at minimum the metrics enumerated in FR-STOCK-14's schema. |
| FR-STOCK-05 | Page shows a price-performance chart with daily/weekly/monthly toggles. | Must | Toggling the range re-renders the chart with the corresponding data granularity. |
| FR-STOCK-06 | Page shows a business brief and sector/industry background. | Must | Text block present, tagged with sector and industry. |
| FR-STOCK-07 | Page shows pros/moat analysis. | Must | At least one qualitative "pros" item rendered. |
| FR-STOCK-08 | Page shows a key-risk assessment. | Must | At least one qualitative "risk" item rendered. |
| FR-STOCK-09 | Page shows a competitor comparison. | Must | At least one competitor with comparable metrics is listed. |
| FR-STOCK-10 | Page shows a financial statement table covering the three most recent years. | Must | Table has 3 year columns and standard line items (revenue, profit, etc.). |
| FR-STOCK-11 | Page shows a shareholding pattern breakdown. | Must | Breakdown sums to 100% (± rounding) across categories (promoter/institutional/public/etc.). |
| FR-STOCK-12 | Page shows latest news and sentiment framing for the stock. | Must | At least one news item with an associated sentiment tag. |
| FR-STOCK-13 | Page shows a long-term outlook with fair-value commentary. | Must | Outlook text references a valuation stance (e.g., undervalued/fair/overvalued). |
| FR-STOCK-14 | The underlying AI stock-analysis output is a single structured, machine-readable object containing: summary, risk level, business brief, sector/industry, pros, risks, valuation notes, key metrics, ratios, competitors, financial statement data, shareholding distribution, news/sentiment, and score breakdown. | Must | Output validates against a defined JSON schema before being rendered; invalid payloads are rejected, not displayed. |

### 5.6 AI / Gemini Integration (FR-AI)

| ID | Requirement | Priority | Acceptance Criteria |
|---|---|---|---|
| FR-AI-01 | All AI calls use a model/mode compatible with structured (schema-constrained) output. | Must | Provider is invoked with a response schema, not free-text parsing alone. |
| FR-AI-02 | Every AI response is validated against its expected schema before use. | Must | Schema-invalid responses are rejected and routed to fallback handling, never rendered. |
| FR-AI-03 | Responses are cached by function name + argument signature. | Must | Identical calls within the TTL window return a cached result without a new provider call. |
| FR-AI-04 | Rate-limit/throttling errors are retried up to 3 times with exponential backoff; non-throttling errors are not retried. | Must | Simulated 429/throttle response is retried per policy; a simulated 500/validation error is not retried. |
| FR-AI-05 | On missing/unparsable AI output (after retries), the system falls back safely (cached-stale data, static fallback content, or an explicit "unavailable" state) rather than crashing or rendering garbage. | Must | Forcing a permanent AI failure still yields a renderable page state. |
| FR-AI-06 | The system provides: (a) long-term fundamental stock analysis, (b) market index values & % change, (c) market news, (d) portfolio-based personalized advice, (e) long-term stock recommendations, (f) live price lookup for a symbol list. | Must | Each capability has a callable service function with defined input/output contracts. |
| FR-AI-07 | Cache TTLs are configurable and default to: index data 10 min, news 15 min, default/general 30 min, recommendations 60 min, live price 5 min, advice 24 hours (keyed to portfolio state). | Must | Cache entries expire and refetch after their configured TTL, not before. |
| FR-AI-08 | Throttling errors are detected via a distinct error type/code, separate from generic exceptions. | Must | Logs/telemetry distinguish throttling events from other failure classes. |
| FR-AI-09 | Non-throttling AI errors surface a clear failure state to the user without exposing internal implementation detail (stack traces, provider error bodies, API keys). | Must | Error UI shows a generic, safe message; server logs retain the detail. |

### 5.7 Financial Calculators (FR-CALC)

| ID | Requirement | Priority | Acceptance Criteria |
|---|---|---|---|
| FR-CALC-01 | SIP calculator accepts monthly investment amount, expected annual return %, and tenure in years. | Must | All three inputs are present and validated as positive numbers. |
| FR-CALC-02 | SIP calculator computes total invested amount, estimated gain, and total corpus value using the standard SIP future-value formula. | Must | Output matches reference formula `FV = P × [((1+r)^n - 1)/r] × (1+r)` (monthly compounding) within rounding tolerance. |
| FR-CALC-03 | EMI calculator accepts loan amount, annual interest rate, and tenure. | Must | All three inputs present and validated as positive numbers. |
| FR-CALC-04 | EMI calculator computes monthly EMI, total interest payable, and total payment using the standard reducing-balance formula. | Must | Output matches reference formula `EMI = P × r × (1+r)^n / ((1+r)^n - 1)` within rounding tolerance. |
| FR-CALC-05 | Both calculators are available unauthenticated, on the landing page and on a dedicated `/calculators` page. | Must | Both surfaces render functioning calculators without login. |
| FR-CALC-06 | Invalid inputs (negative, zero where not permitted, non-numeric) are rejected with inline validation messages. | Must | Submitting invalid input shows an error and suppresses a stale/incorrect result. |

### 5.8 Investor Club / Newsletter (FR-CLUB)

| ID | Requirement | Priority | Acceptance Criteria |
|---|---|---|---|
| FR-CLUB-01 | Page presents a clear educational value proposition and four membership benefits. | Must | Four distinct benefit items are rendered. |
| FR-CLUB-02 | Page includes a hero visual with a caption. | Should | Hero element and caption text both present. |
| FR-CLUB-03 | Page includes a signup form capturing full name and email. | Must | Form validates both fields before submission. |
| FR-CLUB-04 | Submission shows a success confirmation state. | Must | Confirmation UI appears after valid submit. |
| FR-CLUB-05 | In v1, member data is not persisted; the UI must not claim actual subscription fulfillment. | Must | Copy avoids "you're subscribed"-style claims that imply backend fulfillment; states next steps instead. |
| FR-CLUB-06 *(pre-production gate)* | Before claiming real subscription, signup is backed by real persistence and/or email delivery. | Must (prod) | A stored member record and/or delivered confirmation email exists. |

### 5.9 Legal, Risk & Disclosure (FR-LEGAL)

| ID | Requirement | Priority | Acceptance Criteria |
|---|---|---|---|
| FR-LEGAL-01 | A site-wide disclaimer states the platform is informational/educational only. | Must | Disclaimer text present and discoverable from every page (footer at minimum). |
| FR-LEGAL-02 | A visible statement declares the company is not a SEBI-registered investment adviser. | Must | Exact/near-exact wording present in footer and on dashboard/stock-detail pages. |
| FR-LEGAL-03 | No UI copy implies personalized advice is a regulated service. | Must | Content review finds no claims of regulated advisory status. |
| FR-LEGAL-04 | Disclosure is present specifically on the highest-risk surfaces: dashboard advice panel and stock-detail AI analysis. | Must | Disclaimer/disclosure element visible adjacent to AI-generated advice content, not only in the footer. |

### 5.10 Data & Persistence (FR-DATA)

See [DATA_MODEL.md](DATA_MODEL.md) for full entity definitions.

| ID | Requirement | Priority | Acceptance Criteria |
|---|---|---|---|
| FR-DATA-01 | System persists `users`, `portfolio`, and `watchlist` entities per the schema in DATA_MODEL.md. | Must | Schema present in the database with declared constraints. |
| FR-DATA-02 | `users.email` is unique. | Must | Duplicate insert fails at the database constraint level, not only in application code. |
| FR-DATA-03 | `portfolio.user_id` references an existing `users.id`. | Must | Foreign-key constraint enforced (or application-level equivalent for SQLite/MVP). |
| FR-DATA-04 | Symbol format and numeric fields are validated before persistence, at the API layer. | Must | Invalid data cannot bypass validation via direct API call. |
| FR-DATA-05 | No partial records are ever persisted on a failed validation. | Must | A rejected write leaves zero rows behind (verified via transaction/row-count check). |
| FR-DATA-06 *(decision required)* | `watchlist` is either fully implemented (add/remove/view) or removed from the UI entirely — it must not be presented as functional if it is a stub. | Must | Either a working watchlist feature exists, or no watchlist UI affordance is shown to users. |

### 5.11 API Contract Quality (FR-API)

See [API_SPEC.md](API_SPEC.md) for full endpoint definitions.

| ID | Requirement | Priority | Acceptance Criteria |
|---|---|---|---|
| FR-API-01 | All API responses use a predictable, consistent JSON envelope. | Must | Success and error responses share a common shape across endpoints. |
| FR-API-02 | Errors return meaningful HTTP status codes and human-readable messages. | Must | 400/401/403/404/409/500 used correctly per failure class. |
| FR-API-03 | Invalid input never results in partial persistence. | Must | Same guarantee as FR-DATA-05, verified at the API boundary. |
| FR-API-04 | Protected endpoints enforce authentication and ownership (authorization) checks. | Must | Requests without a valid session are rejected; requests for another user's resource are rejected even with a valid session. |

---

## 6. Non-Functional Requirements

### 6.1 Performance (NFR-PERF)

| ID | Requirement | Priority | Metric / Acceptance Criteria |
|---|---|---|---|
| NFR-PERF-01 | Marketing landing page loads quickly on standard broadband. | Must | Largest Contentful Paint < 2.5s on a throttled "Fast 3G/4G" profile. |
| NFR-PERF-02 | Dashboard shows first meaningful content quickly, even while AI panels are pending. | Must | Skeletons visible < 200ms after navigation; portfolio panel populated < 1s after data resolves. |
| NFR-PERF-03 | AI-backed panels respond within an acceptable bound. | Must | P95 latency: cache hit < 300ms; cache miss (incl. provider round-trip) < 6s. |
| NFR-PERF-04 | Non-AI API endpoints are fast. | Must | P95 latency < 400ms under nominal load. |
| NFR-PERF-05 | Calculators recompute instantly on input change. | Should | Recalculation < 50ms, client-side only, no network round-trip. |

### 6.2 Availability & Reliability (NFR-AVAIL)

| ID | Requirement | Priority | Metric / Acceptance Criteria |
|---|---|---|---|
| NFR-AVAIL-01 | The application degrades gracefully when AI services are unavailable. | Must | Dashboard/stock pages render with an explicit "insights unavailable" state; no full-page crash. |
| NFR-AVAIL-02 | Caching reduces repeated calls to external providers. | Must | Cache-hit rate for repeated identical requests within TTL ≥ 90% in load testing. |
| NFR-AVAIL-03 | UI handles timeouts/API failures without crashing. | Must | A forced network failure on any panel leaves the rest of the app usable; error boundaries catch render failures. |
| NFR-AVAIL-04 *(production)* | Target application uptime. | Should | 99.5% monthly uptime, measured via external health checks. |
| NFR-AVAIL-05 *(production)* | Defined recovery objectives for the database. | Should | RPO ≤ 1 hour, RTO ≤ 4 hours for production Postgres. |

### 6.3 Security (NFR-SEC)

| ID | Requirement | Priority | Metric / Acceptance Criteria |
|---|---|---|---|
| NFR-SEC-01 | No API keys or secrets are present in the client-side bundle. | Must | Automated bundle scan finds zero provider keys/secrets in shipped JS. |
| NFR-SEC-02 | All AI and market-data provider calls are proxied server-side. | Must | Network inspection shows the browser never calls the provider domain directly. |
| NFR-SEC-03 *(production)* | Passwords are hashed with a strong, salted algorithm (bcrypt/argon2). | Must (prod) | No plaintext password ever appears in the database or logs. |
| NFR-SEC-04 *(production)* | Session cookies are `HttpOnly`, `Secure`, and `SameSite`-restricted; sessions are server-validated. | Must (prod) | Cookie inspection confirms all three flags; a forged/stale session is rejected server-side. |
| NFR-SEC-05 | Portfolio/holding access is restricted to the resource owner; the effective user id is derived from the server-side session, never trusted from client-supplied input. | Must | Requesting another user's `userId` while authenticated as a different user returns 403/404, not their data. |
| NFR-SEC-06 | All inputs are validated/sanitized server-side, not only in the client UI. | Must | Direct API calls bypassing the UI still enforce the same validation rules. |
| NFR-SEC-07 *(production)* | Auth endpoints have basic abuse/brute-force protection. | Should (prod) | Repeated failed logins from the same source are throttled or locked out. |
| NFR-SEC-08 *(production)* | Dependencies are scanned for known vulnerabilities in CI. | Should (prod) | CI pipeline includes a dependency audit step; high/critical findings block merge. |
| NFR-SEC-09 *(production)* | All traffic is served over HTTPS. | Must (prod) | HTTP requests are redirected to HTTPS; HSTS enabled. |

### 6.4 Maintainability (NFR-MAINT)

| ID | Requirement | Priority | Metric / Acceptance Criteria |
|---|---|---|---|
| NFR-MAINT-01 | Code is modularized by business domain (auth, portfolio, dashboard, stock analysis, calculators, AI gateway). | Must | Directory/module structure reflects these boundaries; no domain's logic is scattered ad hoc across others. |
| NFR-MAINT-02 | UI components are separated from service/data-access logic. | Must | Components call typed service functions/hooks, not inline fetch + business logic. |
| NFR-MAINT-03 | AI response parsing and schema validation are centralized in one service layer. | Must | A single module owns schema definitions and validation for all AI calls. |
| NFR-MAINT-04 | Core business logic (calculators, P/L math, scoring) has automated unit tests. | Should | Defined coverage threshold (e.g., ≥80%) on these modules in CI. |

### 6.5 Usability & Accessibility (NFR-USE)

| ID | Requirement | Priority | Metric / Acceptance Criteria |
|---|---|---|---|
| NFR-USE-01 | Interface works on desktop, tablet, and mobile. | Must | Manual/automated checks pass at 360px, 768px, 1024px, 1440px widths. |
| NFR-USE-02 | Text and charts remain readable at all supported resolutions. | Must | No text/chart clipping or overlap at supported breakpoints. |
| NFR-USE-03 | User actions provide visible feedback (loading, success, error states). | Must | Every mutating action (signup, login, add holding, calculator submit, club signup) has a visible state change. |
| NFR-USE-04 | Baseline accessibility for a data-dense financial UI. | Should | WCAG 2.1 AA color contrast; keyboard-navigable forms and nav; charts have a text/tabular alternative. |

### 6.6 Observability (NFR-OBS)

| ID | Requirement | Priority | Metric / Acceptance Criteria |
|---|---|---|---|
| NFR-OBS-01 | Critical operations are logged: auth attempts, AI call errors, portfolio writes. | Must | Log entries exist for each event class with timestamp, actor (where known), and outcome. |
| NFR-OBS-02 | Error logs are actionable for diagnosing rate-limiting and failure states. | Must | Throttling vs. non-throttling AI errors are distinguishable in logs (ties to FR-AI-08). |
| NFR-OBS-03 *(production)* | External API health and latency are monitored, with alerting on SLO breach. | Should (prod) | Dashboard/alert exists for AI provider error rate and latency. |

### 6.7 Scalability (NFR-SCALE) — production target

| ID | Requirement | Priority | Metric / Acceptance Criteria |
|---|---|---|---|
| NFR-SCALE-01 | The API layer is stateless so it can scale horizontally. | Should (prod) | No in-process session/user state that would break under multiple instances. |
| NFR-SCALE-02 | The cache layer is shared across instances (e.g., Redis), not per-process memory, once horizontally scaled. | Should (prod) | Cache hits are consistent regardless of which instance served a prior request. |

### 6.8 Compatibility (NFR-COMPAT)

| ID | Requirement | Priority | Metric / Acceptance Criteria |
|---|---|---|---|
| NFR-COMPAT-01 | Supports the latest two versions of major evergreen browsers (Chrome, Edge, Firefox, Safari). | Should | Smoke tests pass on all four. |

---

## 7. Traceability Matrix (Business Objective → Requirement Groups)

| Business Objective (REQUIREMENTS.md §2) | Primary FR groups | Primary NFR groups |
|---|---|---|
| Monitor/understand portfolio performance | FR-PORT, FR-DASH | NFR-PERF, NFR-SEC-05 |
| AI-assisted market/stock analysis | FR-AI, FR-STOCK, FR-DASH | NFR-PERF, NFR-AVAIL |
| Simple financial planning tools | FR-CALC | NFR-USE |
| Engagement via education/newsletter | FR-CLUB | NFR-USE |
| Polished, credible, responsive UI | FR-SEARCH, FR-DASH, FR-STOCK | NFR-USE, NFR-PERF |
| Demo/prototype usability | FR-AUTH-10/11, FR-PORT-10 | — |
| Legal risk reduction | FR-LEGAL | NFR-SEC |

## 8. Acceptance Criteria for Release (v1 / MVP)

Reproduced and formalized from REQUIREMENTS.md §11 — all must pass:

1. FR-AUTH-01…09 verified end-to-end (signup → login → protected route access → logout).
2. FR-PORT-01…10 verified (view/add holdings, totals, allocation chart, navigation, demo seed data).
3. FR-DASH-01…11 verified (all five data sources load in order, with skeletons and independent failure handling).
4. FR-SEARCH-01…10 verified.
5. FR-STOCK-01…14 verified, including schema-validated AI output.
6. FR-CALC-01…06 verified with formula-accurate output.
7. FR-CLUB-01…05 verified, including the no-false-fulfillment business rule.
8. FR-LEGAL-01…04 verified on every route.
9. FR-AI-04, FR-AI-05, FR-AI-08 verified under simulated throttling and simulated permanent failure.
10. NFR-SEC-01 verified via bundle scan — zero secrets in client output.

## 9. Pre-Production Gate (must pass before any real-money-adjacent or public-non-demo launch)

Reproduced from REQUIREMENTS.md §10, mapped to requirement IDs:

| Gap | Requirement ID(s) |
|---|---|
| API keys exposed in browser bundle | NFR-SEC-01, NFR-SEC-02 |
| Plaintext password storage | NFR-SEC-03 |
| Client-side-only session management | FR-AUTH-12, NFR-SEC-04 |
| Logout not truly terminating access | FR-AUTH-09 (must hold under FR-AUTH-12's server-backed session) |
| No visual distinction between AI-generated, mock, and real data | *(new)* FR-STOCK/FR-DASH content labeling — recommend adding explicit "AI-generated" / "Demo data" tags |
| No portfolio edit/delete | FR-PORT-11 |
| Newsletter signup not persisted / miscommunicated as fulfilled | FR-CLUB-05, FR-CLUB-06 |
| Watchlist half-implemented | FR-DATA-06 |
| Non-functional legal links | *(new)* — footer links must resolve to real pages or a clearly labeled placeholder, not a dead link |

## 10. Open Decisions Requiring Product/Stakeholder Input

- **Watchlist**: build it out fully or remove it from v1 UI (FR-DATA-06). Recommendation: remove from v1 nav if not funded, re-add when scoped.
- **Session strategy for production**: JWT (stateless, needs revocation strategy) vs. server-side session store (simpler revocation, needs shared session storage for horizontal scale). See ARCHITECTURE.md §8.
- **Content-source labeling**: how explicitly AI-generated vs. seeded/mock data should be tagged in the UI — currently implied by NFR/legal intent but not specified as a concrete UI pattern.
