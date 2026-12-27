# Koa Authentication and Access Control API

A lightweight Node.js (CommonJS) authentication and access-control service built with **Koa**, **jsonwebtoken**, and **cors**.

## Endpoints

- `GET /health` — Public health check
- `GET /api/public` — Public API endpoint
- `POST /auth/token` — Issue a signed JWT for demo users (`alice`, `admin`)
- `GET /api/profile` — Protected endpoint returning the authenticated user's profile
- `GET /api/admin` — Protected endpoint restricted to `admin` role

## Configuration

- `PORT` — HTTP port (default: `3000`)
- `JWT_SECRET` — Secret used to sign/verify JWTs
- `JWT_EXPIRES_IN` — Token lifetime (default: `1h`)
- `ALLOWED_ORIGINS` — Comma-separated list of allowed CORS origins

## Testing

```bash
npm install
npm test
```

Uses the built-in Node.js test runner (`node --test`).
