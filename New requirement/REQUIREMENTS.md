# EquityHut — Enterprise-Grade Requirements Specification

## 1. Product Summary

EquityHut is a long-term equity and wealth advisory web application designed to help retail and aspiring investors explore stock opportunities, track portfolio performance, and access AI-assisted market insights. The system combines marketing pages, financial planning tools, portfolio tracking, investment research, and educational content within a single user-facing platform.

The product is positioned as an informational and educational advisory platform, not a regulated investment advisory service. It must include clear and persistent disclosure that the content is not a substitute for professional financial advice and is not regulated as an investment advisory service.

---

## 2. Business Objectives

The product should:

- Help users monitor and understand portfolio performance over time.
- Provide AI-assisted market and stock analysis for long-term investing decisions.
- Offer simple financial planning tools such as SIP and EMI calculators.
- Increase user engagement through educational content and a newsletter/community experience.
- Present a polished, responsive, investor-facing interface that looks credible and trustworthy.
- Support a demonstration / prototype environment with seeded demo content for immediate usability.

---

## 3. Scope

### In Scope

- Public marketing site and product landing page
- User registration and login
- Portfolio creation and tracking
- Dashboard with market overview and recommendations
- Stock search and stock insights pages
- AI-based stock analysis and summary generation
- SIP and EMI calculators
- Investor Club membership signup page
- Responsive web application behavior on desktop and mobile
- Regulatory disclaimers and disclosure language in the UI

### Out of Scope for the Initial Release

- Real-time broker integration
- Actual regulated financial advisory workflows
- Real market data feeds from live exchanges
- Portfolio rebalancing automation
- Payment processing or subscriptions
- Real newsletter email delivery infrastructure
- Multi-tenant enterprise admin console
- Advanced compliance and investor onboarding workflows

---

## 4. Target Users

### 4.1 End Users

- Retail investors seeking simple portfolio tracking and educational insights
- Beginner to intermediate investors who need understandable financial explanations
- Users interested in long-term equity investing and financial planning

### 4.2 Demo / Guest Users

- A default demo user account, used to showcase the product without requiring onboarding
- This user should be able to access the dashboard, portfolio, and stock pages with a prefilled portfolio

### 4.3 Future Enterprise Roles

While the initial product may be single-user oriented, the enterprise-grade design should anticipate future roles such as:

- System administrator
- Content administrator
- Risk/disclaimer manager
- Data operations manager
- Support agent

---

## 5. Core User Experience Requirements

### 5.1 Landing / Marketing Experience

The public landing page must:

- Present a modern investor-focused brand message centered on purposeful investing
- Clearly communicate the platform value proposition
- Include CTAs leading to login or onboarding
- Highlight the core product features:
  - Quality-first investment philosophy
  - Portfolio tracking
  - AI-assisted advisory insights
- Include an industry breakdown section showing major sectors and sample stock tickers
- Embed SIP and EMI calculators so users can evaluate financial planning without logging in
- Maintain a polished, responsive design consistent with a premium finance brand

### 5.2 Dashboard Experience

The authenticated dashboard must:

- Load the user’s portfolio data as the primary source for personalized insights
- Display market indices and general market-state information
- Show AI-generated recommendations and market news
- Present a user-specific investment opinion based on the existing portfolio
- Maintain a clear visual hierarchy, consistent spacing, and accessible charting
- Show loading states and graceful error handling for delayed or failed AI responses

### 5.3 Portfolio Experience

The portfolio page must allow the user to:

- View all current stock holdings
- Add new positions with symbol, quantity, and average purchase price
- View current value, invested value, and return metrics
- Navigate to a stock detail page for a selected holding
- Understand allocation by stock and overall portfolio contribution

### 5.4 Stock Insight Experience

The stock detail page must provide:

- A clear stock overview with risk label and scoring summary
- AI-generated evaluation of fundamentals and qualitative insights
- Key valuation and financial metrics
- Performance charting and competitive analysis
- News and sentiment framing
- Long-term outlook with fair value commentary and investment context

---

## 6. Functional Requirements

### 6.1 Authentication and Access Control

#### User Registration

The system shall support registration through the following API behavior:

- Endpoint: POST /api/auth/signup
- Input: email, password, name
- Validation rules:
  - Email must be valid and unique
  - Name must be present
  - Password must meet minimum security requirements
- Behavior:
  - If the email already exists, the system rejects the request with a 400 or equivalent validation error
  - On success, a user record is created in the database

#### User Login

- Endpoint: POST /api/auth/login
- Input: email, password
- Authentication rules:
  - Match against the stored user record
  - Return a user payload on success containing id, email, name
  - Return 401 when credentials are invalid

#### Session and State Management

- The application must maintain authenticated state in a secure and predictable way
- In the current MVP, the browser stores the session object locally; however, in the enterprise-grade version, the system must be upgraded to use secure session mechanisms with server-side validation
- Authenticated routes must protect access to dashboard, portfolio, and stock detail views
- Users who are not authenticated must be redirected to login
- Users already authenticated must be redirected away from public pages such as login and signup when appropriate

#### Guest User Flow

- The application should support a default demo account for immediate product access
- The system must clearly distinguish between demo mode and production-user access in the enterprise-grade version
- The logout action should truly end the user session and require re-authentication

---

### 6.2 Portfolio Management

#### Portfolio Structure

The portfolio shall store the following details for each holding:

- User identifier
- Stock symbol
- Number of shares
- Average purchase price
- Optional metadata: acquisition date, source-of-truth reference, and notes in future revisions

#### Portfolio Requirements

- The system shall expose an endpoint to retrieve a user’s holdings
- The system shall allow creation of a new holding record
- The application must support formula-based calculation of:
  - Current value
  - Investment value
  - Profit / loss in rupees
  - Profit / loss percentage
- The UI must show portfolio summary totals in the header and summary cards
- The stock allocation chart shall display each position’s contribution to total value
- Portfolio must support seeded demo data so the product is usable immediately on first load

#### Portfolio Integrity Rules

- A symbol must be normalized to uppercase before storage
- Duplicate positions may be allowed in MVP but future enterprise design should support position merging and update logic
- The system must prevent invalid numeric inputs and malformed stock symbols
- Invalid shares or average prices should be rejected before write operations

---

### 6.3 Dashboard Functional Requirements

The dashboard is the primary decision-support page and must include:

- Market index overview of major benchmarks and commodity indicators
- AI-generated market news feed
- Long-term stock picks and recommendations
- Sector performance summary
- Quick actions and navigation shortcuts
- User-specific investment advice
- Loading skeletons and graceful fallback behavior

#### Dashboard Data Flow

On dashboard load, the system shall retrieve, in logical order:

1. Portfolio data
2. Market index data
3. Market news content
4. Long-term recommendations
5. Personalized investment advice

The system must avoid overwhelming external AI services by rate-limiting or sequencing calls.

#### Dashboard UI Requirements

- Market indices grid shall show symbol, name, current price, and percentage change
- Recommendations table shall show stock, price, rating, horizon, and action path
- News feed shall show top stories with source and time metadata
-Quick actions panel shall include access to Logging/Calculators and search
- Errors during API calls must be logged and should surface user-friendly behavior where feasible

---

### 6.4 Search and Navigation

#### Stock Search Requirements

- The system must provide a reusable stock search component in the top navigation and dashboard
- It must support keyword-based search on a curated list of popular stocks
- Matching must be case-insensitive on symbol and stock name
- Search must support Enter key, Go button, or suggestion selection
- The system must navigate to a stock detail page for the selected symbol
- Search suggestions must close on outside click or selection

#### Navigation Requirements

The interface shall include:

- Public navigation for home, calculators, and investor club
- Authenticated navigation for dashboard, portfolio, stock detail, and tools
- Mobile-friendly hamburger navigation
- User avatar and account context in the top bar
- Footer with standard business links and legal disclaimer

---

### 6.5 Stock Detail / Research Page

The stock detail page shall provide a research experience with the following sections:

- Stock header with symbol and risk rating
- AI-generated analyst consensus summary
- EquityHut scoring model based on growth, profitability, financial health, valuation, and consistency
- Key metric grid covering required financial indicators
- Price-performance chart with daily, weekly, monthly toggles
- Business brief and sector background
- Pros and moat analysis
- Key risk assessment
- Competitor comparison
- Financial statement table over three recent years
- Shareholding pattern breakdown
- Latest news and sentiment
- Long-term outlook and valuation commentary

#### Stock Analysis Output Requirements

The stock analysis output must be structured and machine-readable and must include the following data categories:

- Summary
- Risk level
- Business brief
- Sector and industry
- Pros and risks
- Valuation notes
- Key metrics
- Ratios
- Competitors
- Financial statement data
- Shareholding distribution
- News and sentiment
- Score breakdown

---

### 6.6 AI and Gemini Integration Requirements

The system shall use AI-backed services to generate investor-facing insights. All AI calls must respect the following architectural principles:

- Use a model compatible with structured output generation
- Validate that returned payloads match the expected response schema
- Cache responses by function and arguments to reduce API churn
- Retry selectively for rate-limit-related errors
- Fallback safely when AI output is missing or unparsable

#### Required AI Services

The system must provide the following capabilities:

- Analyze a stock and produce a long-term fundamental assessment
- Retrieve market index values and percentage change
- Retrieve current market news
- Generate strategic investment advice from the user’s portfolio
- Retrieve stock recommendations for long-term holding ideas
- Fetch live price data for a symbol list

#### Caching and Throttling Requirements

- Default cache TTL: 30 minutes
- Index data TTL: 10 minutes
- News TTL: 15 minutes
- Recommendation TTL: 1 hour
- Live price TTL: 5 minutes
- Advice TTL: 24 hours keyed to portfolio state
- Retry policy: up to 3 retries with exponential delays after identified throttling events only

#### Error Handling

- Throttling errors must be specifically detected and treated differently from normal exceptions
- Non-throttling AI errors must surface clear failure states without exposing sensitive implementation details
- Structured JSON parse failures must be handled as part of the resilience layer

---

### 6.7 Financial Calculators

#### SIP Calculator

The SIP calculator must allow users to input:

- Monthly investment amount
- Expected annual return
- Investment period in years

It must calculate:

- Monthly invested amount
- Estimated gain
- Total corpus value

#### EMI / Loan Calculator

The EMI calculator must allow users to input:

- Loan amount
- Annual interest rate
- Loan tenure

It must calculate:

- Monthly EMI
- Total interest payable
- Total payment amount

Both calculators must be available:

- On the landing page
- On a dedicated calculators page
- Without requiring authentication

---

### 6.8 Investor Club / Newsletter

The Investor Club page shall provide:

- A clear educational value proposition
- Four benefits or membership features
- A hero visual with a caption
- A signup form with full name and email
- A success confirmation state after submission without storing member data in the initial version

Business rule:

- The system should not claim actual subscription fulfillment if no backend workflow exists
- It must clearly indicate the next steps for the user in the UI

---

### 6.9 Legal, Risk, and Disclosure Requirements

The application shall include the following legal design requirements:

- A site-wide disclaimer stating that the platform is informational and educational only
- A visible statement that the company is not a SEBI-registered investment adviser
- A standard disclosure in the footer and relevant pages
- No claim that the product gives personalized investment advice as a regulated service

This requirement is critical to ensure the product is used responsibly and to reduce legal risk.

---

## 7. Data Requirements

### 7.1 Data Entities

The system shall support at least the following data entities:

```sql
users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  email TEXT UNIQUE,
  password TEXT,
  name TEXT
)

portfolio (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER REFERENCES users(id),
  symbol TEXT,
  shares INTEGER,
  avg_price REAL
)

watchlist (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER REFERENCES users(id),
  symbol TEXT
)
```

### 7.2 Data Handling Rules

- User credentials must be protected with secure hashing in the production version
- Password storage in plaintext is not acceptable for enterprise deployment
- All user-level record access must enforce ownership checks
- The system must validate symbol format and numeric values before persistence
- Portfolio data should be auditable for future administrative and reporting functions

---

## 8. Application Programming Interface Requirements

The application shall expose the following major API functions:

| Method | Path | Purpose |
|---|---|---|
| POST | /api/auth/login | Authenticate a user |
| POST | /api/auth/signup | Register a new user |
| GET | /api/portfolio/:userId | Fetch user holdings |
| POST | /api/portfolio/add | Add a stock position |
| GET | /api/market/recommendations | Return recommendation mock or fallback data |

### API Quality Requirements

- Responses must use predictable JSON structures
- Errors must return meaningful codes and messages
- Invalid data must not create partial persistence
- Authentication and authorization checks must be enforced on protected endpoints in production

---

## 9. Non-Functional Requirements

### 9.1 Performance

- Initial page loads must feel fast and responsive on standard broadband connections
- Dashboard data fetches must be sequenced or cached to reduce external dependency latency
- Skeleton loaders must be displayed while content is loading
- Stock detail pages should show partial progress states before AI analysis completes

### 9.2 Availability and Reliability

- The application must degrade gracefully when third-party AI services are unavailable
- Cached responses must reduce repeated network calls
- The UI must handle timeouts and API failures without full-page crashes

### 9.3 Security

- No secrets shall be embedded in the frontend bundle in a production environment
- API keys must be handled server-side and never exposed to end users
- Secure session management must replace client-side-only authentication in the enterprise-grade version
- Passwords must not be stored in plaintext
- Access control must restrict portfolio access to the authenticated owner

### 9.4 Maintainability

- Code must be modularized by business area such as auth, portfolio, dashboard, stock analysis, and calculators
- UI and service logic must be separated to allow independent testing and future extension
- AI response parsing and schema validation should be centralized in a service layer

### 9.5 Usability

- Interface must work on desktop, tablet, and mobile screens
- Text and charts must remain readable at all supported resolutions
- User actions must provide visible feedback and clear state transitions

### 9.6 Observability

- The system shall log critical operations, including authentication attempts, AI call errors, and portfolio updates
- Error logs must be actionable and help diagnose rate limiting and failure states
- Monitoring should be enabled for external API health and response latency

---

## 10. Enterprise Risks and Gaps to Address Before Production

The current MVP contains several issues that must be treated as release blockers for a production-grade financial product:

1. API keys must not be exposed in browser bundles
2. Passwords must be encrypted with a strong hashing algorithm
3. Session management must be server-backed and secure
4. “Logout” must terminate real access
5. User interface must clearly distinguish AI-generated, mock, and actual data sources
6. Portfolio editing and deletion flows should be implemented
7. Newsletter signup should be backed by proper persistence or clearly marked as demo-only
8. Watchlist functionality should either be implemented or removed
9. Legal links must be functional or intentionally placeholder with risk notice

These are not optional enhancements; they are foundational requirements for enterprise readiness.

---

## 11. Acceptance Criteria

The project will be considered feature-complete for the envisioned MVP if the following acceptance checks pass:

- User can sign up and log in
- User can view and add holdings in a portfolio
- Dashboard loads portfolio, market data, news, recommendations, and advice
- User can search stocks and navigate to a detail page
- Stock detail page presents a complete investment research experience
- SIP and EMI calculators work correctly and are visible publicly
- Investor Club page displays membership benefits and signup flow
- Footer includes a legal disclaimer visible on all pages
- The system handles AI throttling and invalid data gracefully
- No sensitive secrets are exposed in the frontend build

---

## 12. Recommended Production Evolution

To mature this application into a true enterprise-grade financial platform, the following should be added in the next release phase:

- Secure backend authentication with JWT or session cookies
- PostgreSQL instead of SQLite for enterprise data durability
- Role-based access control
- Server-side API integration for all AI and market data access
- Real market data provider integration
- Audit logs and user activity tracking
- Regulatory and privacy compliance review
- Newsletter subscription storage and email integration
- Subscription management and premium feature gating
- Admin panel for content and monitoring

---

## 13. Final Requirement Statement

EquityHut shall be implemented as a responsive, investor-focused, AI-assisted financial advisory web application that supports portfolio tracking, market intelligence, educational content, and planning tools, while maintaining strong disclosure, security, usability, and operational resilience standards. The product must provide a credible user experience for retail investors while clearly communicating its informational nature and avoiding misleading or unqualified financial claims.
