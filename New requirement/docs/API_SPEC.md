# EquityHut — API Specification

Companion to [SRS.md](SRS.md) §5.11 (FR-API) and [ARCHITECTURE.md](ARCHITECTURE.md). Expands REQUIREMENTS.md §8 into concrete request/response contracts.

All responses share a common envelope:

```json
// success
{ "data": { /* payload */ } }

// error
{ "error": { "code": "VALIDATION_ERROR", "message": "Email is already in use." } }
```

Authentication for protected endpoints is via the session established at login (cookie in production; see ARCHITECTURE.md §8.2). No endpoint should trust a client-supplied user identifier for authorization — see NFR-SEC-05.

---

## 1. Auth

### `POST /api/auth/signup`

Request:
```json
{ "email": "jane@example.com", "password": "Str0ngPass!", "name": "Jane Doe" }
```

Success `200/201`:
```json
{ "data": { "id": 42, "email": "jane@example.com", "name": "Jane Doe" } }
```

Errors:
| Status | Code | Condition |
|---|---|---|
| 400 | `VALIDATION_ERROR` | Invalid email format, missing name, weak password |
| 409 | `EMAIL_IN_USE` | Email already registered |

### `POST /api/auth/login`

Request: `{ "email": "jane@example.com", "password": "Str0ngPass!" }`

Success `200`: `{ "data": { "id": 42, "email": "jane@example.com", "name": "Jane Doe" } }` (+ session cookie set in production)

Errors: `401 INVALID_CREDENTIALS` (generic — does not indicate which field was wrong)

### `POST /api/auth/logout`

No body. Success `200`: `{ "data": { "loggedOut": true } }`. Terminates the session server-side in production (FR-AUTH-09/12).

---

## 2. Portfolio

### `GET /api/portfolio/me`

*(Recommended primary form — see ARCHITECTURE.md §8.3. `GET /api/portfolio/:userId` may exist as an internal/admin variant once RBAC exists, but must verify the caller is authorized for that `:userId`.)*

Success `200`:
```json
{
  "data": [
    {
      "id": 1, "symbol": "TCS", "shares": 10, "avgPrice": 3550.00,
      "currentPrice": 3820.10, "currentValue": 38201.00, "investedValue": 35500.00,
      "pnl": 2701.00, "pnlPercent": 7.61
    }
  ]
}
```

Errors: `401 UNAUTHENTICATED`

### `POST /api/portfolio/add`

Request: `{ "symbol": "tcs", "shares": 10, "avgPrice": 3550.00 }`

Success `201`: `{ "data": { "id": 1, "symbol": "TCS", "shares": 10, "avgPrice": 3550.00 } }`

Errors:
| Status | Code | Condition |
|---|---|---|
| 400 | `VALIDATION_ERROR` | Non-numeric/non-positive shares or price, malformed symbol |
| 401 | `UNAUTHENTICATED` | No valid session |

### `PATCH /api/portfolio/:id` *(pre-production gate — FR-PORT-11)*

Request: `{ "shares": 15 }` and/or `{ "avgPrice": 3600.00 }`

Success `200`: updated holding object. Errors: `403 FORBIDDEN` if the holding does not belong to the caller; `404 NOT_FOUND` if it doesn't exist.

### `DELETE /api/portfolio/:id` *(pre-production gate — FR-PORT-11)*

Success `200`: `{ "data": { "deleted": true } }`. Same ownership checks as `PATCH`.

---

## 3. Dashboard

### `GET /api/dashboard`

Server-side orchestrated endpoint implementing FR-DASH-08/09 — the client makes **one** call; the server sequences the underlying AI Gateway calls.

Success `200`:
```json
{
  "data": {
    "portfolio": { "totalInvested": 100000, "totalCurrent": 108500, "pnlPercent": 8.5 },
    "indices": [ { "symbol": "NIFTY50", "name": "Nifty 50", "price": 24800.5, "changePercent": 0.42 } ],
    "news": [ { "headline": "...", "source": "...", "publishedAt": "2026-08-17T05:00:00Z" } ],
    "recommendations": [ { "symbol": "INFY", "price": 1560, "rating": "Buy", "horizon": "3-5 yrs" } ],
    "advice": { "summary": "...", "generatedAt": "2026-08-16T00:00:00Z" }
  }
}
```

Each top-level key may independently carry a degraded marker instead of data, per FR-DASH-11:
```json
"news": { "status": "unavailable", "reason": "AI_PROVIDER_ERROR" }
```

---

## 4. Stock Research

### `GET /api/stocks/search?q=tcs`

Success `200`: `{ "data": [ { "symbol": "TCS", "name": "Tata Consultancy Services" } ] }` — case-insensitive match on symbol or name (FR-SEARCH-02).

### `GET /api/stocks/:symbol`

Returns the full structured research object described in FR-STOCK-14.

Success `200` (abbreviated):
```json
{
  "data": {
    "symbol": "TCS", "riskLevel": "Low",
    "summary": "...", "businessBrief": "...", "sector": "IT Services", "industry": "IT Consulting",
    "pros": ["..."], "risks": ["..."],
    "scoreBreakdown": { "growth": 78, "profitability": 85, "financialHealth": 90, "valuation": 60, "consistency": 82, "composite": 79 },
    "keyMetrics": { "peRatio": 28.4, "marketCap": 1382000000000 },
    "ratios": { "roe": 0.42, "debtToEquity": 0.08 },
    "competitors": [ { "symbol": "INFY", "peRatio": 25.1 } ],
    "financials": { "years": ["FY24","FY23","FY22"], "revenue": [225000,196000,167000], "netProfit": [46000,42000,38000] },
    "shareholding": { "promoter": 72.3, "institutional": 18.4, "public": 9.3 },
    "news": [ { "headline": "...", "sentiment": "positive" } ],
    "outlook": { "stance": "fairly-valued", "commentary": "..." }
  }
}
```

Errors: `404 SYMBOL_NOT_FOUND`; `503 AI_UNAVAILABLE` with a partial/fallback payload where feasible (never a bare 500).

---

## 5. Calculators

Calculators are pure functions and **should run client-side** (NFR-PERF-05); an API surface is optional but documented here for completeness/testability.

### `POST /api/calculators/sip`
Request: `{ "monthlyInvestment": 10000, "annualReturnPercent": 12, "years": 10 }`
Success `200`: `{ "data": { "investedAmount": 1200000, "estimatedGain": 1124000, "totalCorpus": 2324000 } }`

### `POST /api/calculators/emi`
Request: `{ "loanAmount": 2500000, "annualInterestRate": 8.5, "tenureYears": 20 }`
Success `200`: `{ "data": { "monthlyEmi": 21696, "totalInterest": 2707040, "totalPayment": 5207040 } }`

---

## 6. Investor Club

### `POST /api/club/signup`
Request: `{ "name": "Jane Doe", "email": "jane@example.com" }`

MVP success `200`: `{ "data": { "received": true } }` — **not persisted** in v1 (FR-CLUB-05); response and UI copy must not claim subscription is active.

Production: persists to a `members` table and/or triggers a confirmation email (FR-CLUB-06).

---

## 7. Market Data (internal, AI-Gateway backed — not directly client-callable)

These map 1:1 to the AI Gateway capabilities in ARCHITECTURE.md §5 and are consumed by `/api/dashboard` and `/api/stocks/:symbol` server-side, not exposed as public endpoints, to keep provider calls sequenced and cached centrally.

| Capability | Internal function | Cache TTL |
|---|---|---|
| Stock fundamental analysis | `analyzeStock(symbol)` | 30 min |
| Market indices | `getIndices()` | 10 min |
| Market news | `getMarketNews()` | 15 min |
| Portfolio advice | `getPortfolioAdvice(portfolioSnapshot)` | 24 h (keyed to portfolio state) |
| Recommendations | `getRecommendations()` | 60 min |
| Live prices | `getLivePrices(symbols[])` | 5 min |

---

## 8. Standard Error Codes

| Code | HTTP status | Meaning |
|---|---|---|
| `VALIDATION_ERROR` | 400 | Malformed/invalid request payload |
| `UNAUTHENTICATED` | 401 | No valid session |
| `INVALID_CREDENTIALS` | 401 | Login failed |
| `FORBIDDEN` | 403 | Authenticated but not authorized for this resource |
| `NOT_FOUND` | 404 | Resource does not exist |
| `EMAIL_IN_USE` | 409 | Signup conflict |
| `AI_UNAVAILABLE` | 503 | AI provider failed after retries; degraded/fallback response returned where possible |
| `INTERNAL_ERROR` | 500 | Unexpected server error — message must never include stack traces or provider error bodies (FR-AI-09) |
