# EquityHut Backend

Spring Boot 3.4 / Java 17 backend for EquityHut. See [../docs/ARCHITECTURE.md](../docs/ARCHITECTURE.md), [../docs/API_SPEC.md](../docs/API_SPEC.md), and [../docs/DATA_MODEL.md](../docs/DATA_MODEL.md) for the design this implements.

## Stack

- Java 17, Spring Boot 3.4, Gradle
- Spring Security + JWT (short-lived access token, rotating refresh token in an HttpOnly cookie)
- Spring Data JPA + PostgreSQL + Flyway migrations
- Spring AI (AWS Bedrock Converse — Anthropic Claude) behind a custom AI Gateway (`com.equityhut.backend.aigateway`) with a two-tier cache, classified retry, and safe fallback

## Prerequisites

- Java 17+
- PostgreSQL 14+ running locally (or update `DB_URL`/`DB_USERNAME`/`DB_PASSWORD`)
- An AWS account with Bedrock access to the chosen Claude model in your region (enable model access in the Bedrock console under "Model access"), and credentials with `bedrock:InvokeModel`/`bedrock:Converse` permissions

## Configuration

All configuration is environment-variable driven — see `src/main/resources/application.yml` for defaults. Minimum required to run:

| Variable | Purpose |
|---|---|
| `DB_URL`, `DB_USERNAME`, `DB_PASSWORD` | PostgreSQL connection |
| `JWT_SECRET` | HMAC signing key for access tokens — **must** be overridden outside local dev |
| `AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY` | AWS credentials for Bedrock calls |
| `AWS_REGION` | AWS region with Bedrock model access enabled, e.g. `us-east-1` |
| `BEDROCK_MODEL_ID` | Bedrock model id, defaults to `anthropic.claude-3-5-sonnet-20241022-v2:0` |
| `CORS_ALLOWED_ORIGINS` | Comma-separated origins allowed to call the API (defaults to the Vite dev server) |

The app boots fine without AWS credentials configured (`spring.main.lazy-initialization` defers Bedrock client construction) — AI-backed features (dashboard panels, stock research) just return a degraded state until real credentials are supplied.

Create a local Postgres database and role matching the defaults, or override via env vars:

```bash
createdb equityhut
createuser equityhut --pwprompt
```

## Running

```bash
./gradlew bootRun
```

The API listens on `http://localhost:8080`. Swagger UI is at `/swagger-ui.html`.

Flyway runs migrations (including demo seed data) automatically on startup. The seeded demo account is `demo@equityhut.app` / `Demo@1234`.

## Testing

```bash
./gradlew test
```
