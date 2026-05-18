# Job Portal App — Authentication API

Node.js/Express service providing secure authentication endpoints for the Job Portal MVP.

## Prerequisites

- Node.js 18+
- PostgreSQL 13+ (`gen_random_uuid()` used for user primary keys)

## Setup

```bash
cp .env.example .env
# Edit .env with your DATABASE_URL or PG* settings

npm install
npm run migrate
npm start
```

The API listens on `PORT` (default `3000`).

## Registration

`POST /auth/register` with JSON body:

| Field       | Required | Description |
|------------|----------|-------------|
| `email`    | Yes      | Valid email; normalized and checked for duplicates |
| `password` | Yes      | 10–128 chars, upper, lower, number, special character |
| `firstName`| No       | Max 100 characters |
| `lastName` | No       | Max 100 characters |
| `role`     | No       | `candidate` (default) or `employer` |

Passwords are hashed with **bcrypt** before persistence. A verification token is stored on the user row; **email sending** is stubbed via `src/services/email.js` (console placeholder until a provider is wired).

Validation uses **express-validator**; failed checks return `400` with an `errors` array.

## Endpoints

- `GET /health` — liveness
- `POST /auth/register` — create account

## Scripts

| Script        | Description              |
|---------------|--------------------------|
| `npm start`   | Run the server           |
| `npm run dev` | Run with `--watch`       |
| `npm run migrate` | Apply Knex migrations |
