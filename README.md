# Job Portal App — Authentication & Applications API

Node.js/Express service providing secure authentication and job application endpoints for the Job Portal MVP.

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

## Apply to a job

`POST /applications` with JSON body:

| Field          | Required | Description |
|----------------|----------|-------------|
| `jobId`        | Yes      | Positive integer; job must exist with `status` `published` |
| `applicantId`  | Yes      | UUID of an existing user with role `candidate` |
| `coverLetter`  | No       | Up to 10 000 characters |
| `resumeUrl`    | No       | Valid URL, max 500 characters |

The insert runs inside a **database transaction**; on failure the transaction rolls back. Duplicate applications for the same job and candidate return **409** (unique constraint). Successful creates return **201** with camelCase application fields.

## Endpoints

- `GET /health` — liveness
- `POST /auth/register` — create account
- `POST /applications` — submit an application (validated payload, transactional insert)

## Scripts

| Script        | Description              |
|---------------|--------------------------|
| `npm start`   | Run the server           |
| `npm run dev` | Run with `--watch`       |
| `npm run migrate` | Apply Knex migrations |
