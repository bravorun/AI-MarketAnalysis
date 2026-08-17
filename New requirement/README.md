# EquityHut

Long-term equity and wealth advisory web application. See [REQUIREMENTS.md](REQUIREMENTS.md) and [docs/](docs/) (SRS, architecture, data model, API spec) for the full specification this implements.

## Tech stack

- **Frontend**: React + TypeScript (Vite), MUI, react-router, Recharts — [frontend/](frontend/)
- **Backend**: Java 17, Spring Boot, Spring Security (JWT), Spring Data JPA, Spring AI (AWS Bedrock Converse — Anthropic Claude), PostgreSQL, Gradle — [backend/](backend/)

The two are independent projects with their own dependency management, deployable separately. The frontend talks to the backend only over its REST API (`/api/**`).

## Running locally

1. Start PostgreSQL: `docker compose up -d` (see [docker-compose.yml](docker-compose.yml)).
2. Configure and run the backend — see [backend/README.md](backend/README.md). At minimum it needs AWS credentials with Bedrock model access enabled for AI-backed features (dashboard insights, stock research, recommendations) to return real content; the app still starts and the rest of the product works without it, with AI panels showing a degraded state.
3. Run the frontend:
   ```bash
   cd frontend
   npm install
   npm run dev
   ```
   The dev server runs at `http://localhost:5173` and is pre-configured (`.env.development`) to call the backend at `http://localhost:8080/api`.
4. Log in with the seeded demo account: `demo@equityhut.app` / `Demo@1234`.

## Project layout

```
backend/    Spring Boot API — auth, portfolio, dashboard, stock research, calculators, AI gateway
frontend/   React SPA — marketing site, dashboard, portfolio, stock research, calculators
docs/       Architecture, data model, API spec, SRS
```
