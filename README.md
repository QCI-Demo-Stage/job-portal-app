# Job Portal App

Lightweight job portal MVP backend. This branch adds **POST /auth/login**: credential verification with **bcrypt**, **HS256** JWT access and refresh tokens, tokens returned in the JSON body, and an **HttpOnly** `refreshToken` cookie.

## Requirements

- Node.js 20+
- PostgreSQL with a `users` table (see `migrations/001_users.sql` for a compatible reference schema).

Expected columns: `id` (UUID), `email`, `password_hash`, `role`.

## Setup

```bash
cp .env.example .env
# Edit .env: DATABASE_URL, JWT_SECRET (32+ characters)
npm install
npm start
```

## Login

`POST /auth/login`

```json
{ "email": "user@example.com", "password": "your-password" }
```

**Response** `200`:

- `accessToken`, `refreshToken`, `tokenType`, `expiresIn`, `user`
- `Set-Cookie`: `refreshToken=…` (HttpOnly, SameSite=Strict, `Secure` when `NODE_ENV=production`)

**Errors**: `400` validation, `401` invalid credentials, `503` missing `DATABASE_URL` / weak `JWT_SECRET`.

## Health

`GET /health` — `{ "status": "ok" }`.
