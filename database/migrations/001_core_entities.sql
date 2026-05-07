-- Core schema: users, jobs, applications
-- Aligns with docs/database/job-portal-core.dbml — review security notes there for OWASP context.
-- Requires: PostgreSQL 13+ (gen_random_uuid). Role: migration user with CREATE privileges.

CREATE EXTENSION IF NOT EXISTS pgcrypto;

CREATE TYPE user_role AS ENUM ('candidate', 'employer', 'admin');
CREATE TYPE employment_type AS ENUM ('full_time', 'part_time', 'contract', 'internship');
CREATE TYPE job_status AS ENUM ('draft', 'published', 'closed', 'archived');
CREATE TYPE application_status AS ENUM (
  'submitted',
  'reviewing',
  'interview',
  'offer',
  'rejected',
  'withdrawn'
);

CREATE TABLE users (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  email varchar(255) NOT NULL,
  password_hash varchar(255) NOT NULL,
  full_name varchar(200) NOT NULL,
  role user_role NOT NULL DEFAULT 'candidate',
  email_verified_at timestamptz,
  failed_login_attempts smallint NOT NULL DEFAULT 0,
  locked_until timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  deleted_at timestamptz,
  CONSTRAINT users_email_lower_chk CHECK (email = lower(email)),
  CONSTRAINT users_failed_login_non_negative CHECK (failed_login_attempts >= 0)
);

CREATE UNIQUE INDEX users_email_active_uq ON users (email) WHERE deleted_at IS NULL;

CREATE INDEX users_role_idx ON users (role);
CREATE INDEX users_deleted_at_idx ON users (deleted_at);

CREATE TABLE jobs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  employer_user_id uuid NOT NULL REFERENCES users (id) ON DELETE RESTRICT,
  title varchar(200) NOT NULL,
  description text NOT NULL,
  location varchar(200),
  employment_type employment_type NOT NULL,
  salary_min integer,
  salary_max integer,
  currency char(3) NOT NULL DEFAULT 'USD',
  status job_status NOT NULL DEFAULT 'draft',
  published_at timestamptz,
  closes_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT jobs_salary_range_chk CHECK (
    salary_min IS NULL
    OR salary_max IS NULL
    OR salary_min <= salary_max
  ),
  CONSTRAINT jobs_currency_iso_chk CHECK (currency ~ '^[A-Z]{3}$')
);

CREATE INDEX jobs_employer_user_id_idx ON jobs (employer_user_id);
CREATE INDEX jobs_status_published_idx ON jobs (status, published_at);

CREATE TABLE applications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  job_id uuid NOT NULL REFERENCES jobs (id) ON DELETE CASCADE,
  candidate_user_id uuid NOT NULL REFERENCES users (id) ON DELETE RESTRICT,
  status application_status NOT NULL DEFAULT 'submitted',
  cover_letter text,
  resume_storage_key varchar(1024),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT applications_one_per_job_candidate UNIQUE (job_id, candidate_user_id)
);

CREATE INDEX applications_job_id_idx ON applications (job_id);
CREATE INDEX applications_candidate_user_id_idx ON applications (candidate_user_id);
CREATE INDEX applications_status_idx ON applications (status);

COMMENT ON TABLE users IS 'Auth identity; password_hash only — Argon2id/bcrypt. Application enforces role-based actions.';
COMMENT ON COLUMN users.password_hash IS 'Never store plaintext passwords.';
COMMENT ON TABLE applications IS 'resume_storage_key points to object storage, not public URLs in DB.';
