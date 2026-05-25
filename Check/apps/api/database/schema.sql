-- ============================================================
-- Check Platform - PostgreSQL Database Schema
-- ============================================================
-- Design principles:
--   - Append-only telemetry (never UPDATE events)
--   - All IDs are UUIDs (no sequential integers exposed externally)
--   - Audit trail on all sensitive mutations
--   - Encryption at rest handled at infrastructure level
-- ============================================================

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ============================================================
-- COMPANIES (Clients using the platform)
-- ============================================================

CREATE TABLE companies (
  id            UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name          TEXT NOT NULL,
  slug          TEXT UNIQUE NOT NULL,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  is_active     BOOLEAN NOT NULL DEFAULT true,
  settings      JSONB NOT NULL DEFAULT '{}'   -- per-company config overrides
);

-- ============================================================
-- USERS (Company admins and internal staff)
-- ============================================================

CREATE TYPE user_role AS ENUM ('superadmin', 'company_admin', 'reviewer');

CREATE TABLE users (
  id            UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  company_id    UUID REFERENCES companies(id) ON DELETE CASCADE,
  email         TEXT UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,               -- bcrypt
  role          user_role NOT NULL DEFAULT 'company_admin',
  created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  last_login_at TIMESTAMPTZ,
  is_active     BOOLEAN NOT NULL DEFAULT true
);

-- ============================================================
-- SIMULATION TRACKS (reusable evaluation blueprints)
-- ============================================================

CREATE TYPE simulation_status AS ENUM ('draft', 'active', 'deprecated');

CREATE TABLE simulation_tracks (
  id            UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  slug          TEXT UNIQUE NOT NULL,        -- e.g. "qa-track-v1"
  title         TEXT NOT NULL,               -- e.g. "QA Engineer Simulation"
  role_type     TEXT NOT NULL,               -- "qa" | "backend" | "frontend" | "fullstack"
  version       INTEGER NOT NULL DEFAULT 1,
  status        simulation_status NOT NULL DEFAULT 'draft',
  time_limit_minutes INTEGER NOT NULL DEFAULT 120,
  weight_config JSONB NOT NULL,              -- role-specific scoring weights
  docker_image_tag TEXT NOT NULL,            -- workspace base image
  description   TEXT,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================
-- INVITATIONS (Secure, one-time invite tokens)
-- ============================================================

CREATE TYPE invite_status AS ENUM ('pending', 'accepted', 'expired', 'revoked');

CREATE TABLE invitations (
  id                UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  company_id        UUID NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
  simulation_track_id UUID NOT NULL REFERENCES simulation_tracks(id),
  candidate_email   TEXT NOT NULL,
  token_hash        TEXT UNIQUE NOT NULL,   -- SHA-256 of the one-time token
  status            invite_status NOT NULL DEFAULT 'pending',
  created_by        UUID REFERENCES users(id),
  created_at        TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  expires_at        TIMESTAMPTZ NOT NULL,
  accepted_at       TIMESTAMPTZ,
  revoked_at        TIMESTAMPTZ,
  CONSTRAINT no_duplicate_active_invite
    UNIQUE (company_id, candidate_email, simulation_track_id)
    DEFERRABLE INITIALLY DEFERRED
);

-- ============================================================
-- CANDIDATE SESSIONS (one per invitation acceptance)
-- ============================================================

CREATE TYPE session_status AS ENUM (
  'provisioning', 'active', 'submitted', 'timedout',
  'scoring', 'scored', 'error'
);

CREATE TABLE candidate_sessions (
  id                  UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  invitation_id       UUID UNIQUE NOT NULL REFERENCES invitations(id),
  simulation_track_id UUID NOT NULL REFERENCES simulation_tracks(id),
  company_id          UUID NOT NULL REFERENCES companies(id),
  candidate_email     TEXT NOT NULL,
  status              session_status NOT NULL DEFAULT 'provisioning',
  container_id        TEXT,                  -- Docker container ID
  workspace_volume    TEXT,                  -- Docker volume name
  started_at          TIMESTAMPTZ,
  submitted_at        TIMESTAMPTZ,
  timed_out_at        TIMESTAMPTZ,
  time_limit_minutes  INTEGER NOT NULL,
  created_at          TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================
-- TELEMETRY EVENTS (append-only, high-frequency)
-- ============================================================
-- Partitioned by created_at month for query performance
-- Primary key includes session_id for partition pruning

CREATE TABLE telemetry_events (
  id               UUID NOT NULL DEFAULT uuid_generate_v4(),
  session_id       UUID NOT NULL REFERENCES candidate_sessions(id),
  event_type       TEXT NOT NULL,
  sequence_number  BIGINT NOT NULL,
  client_timestamp TIMESTAMPTZ NOT NULL,
  server_timestamp TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  payload          JSONB NOT NULL,
  PRIMARY KEY (id, server_timestamp)
) PARTITION BY RANGE (server_timestamp);

-- Create monthly partitions (extend as needed)
CREATE TABLE telemetry_events_2026_03
  PARTITION OF telemetry_events
  FOR VALUES FROM ('2026-03-01') TO ('2026-04-01');

CREATE TABLE telemetry_events_2026_04
  PARTITION OF telemetry_events
  FOR VALUES FROM ('2026-04-01') TO ('2026-05-01');

-- Index for fast session-based telemetry queries
CREATE INDEX idx_telemetry_session_seq
  ON telemetry_events (session_id, sequence_number);

CREATE INDEX idx_telemetry_event_type
  ON telemetry_events (session_id, event_type);

-- ============================================================
-- DETERMINISTIC METRICS (computed post-session)
-- ============================================================

CREATE TABLE session_metrics (
  id                  UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  session_id          UUID UNIQUE NOT NULL REFERENCES candidate_sessions(id),
  role_type           TEXT NOT NULL,
  computed_at         TIMESTAMPTZ NOT NULL DEFAULT NOW(),

  -- QA-specific metrics (nullable for non-QA roles)
  flakiness_delta          NUMERIC(5,2),   -- % improvement in test stability
  assertion_depth_score    NUMERIC(5,2),   -- 0-100 score
  negative_case_coverage   NUMERIC(5,2),   -- % of negative cases added
  stability_index          NUMERIC(5,2),   -- composite stability metric
  test_run_attempts        INTEGER,
  final_pass_count         INTEGER,
  final_fail_count         INTEGER,

  -- Role-agnostic behavioral metrics
  total_duration_ms        BIGINT,
  time_debugging_ms        BIGINT,
  time_coding_ms           BIGINT,
  time_testing_ms          BIGINT,
  terminal_command_count   INTEGER,
  file_modification_count  INTEGER,
  integration_breaks       INTEGER,
  integration_restores     INTEGER,
  retry_loop_count         INTEGER,        -- consecutive failed test re-runs
  diff_complexity_score    NUMERIC(5,2),

  -- Full computed metrics as JSONB for extensibility
  metrics_json             JSONB NOT NULL DEFAULT '{}'
);

-- ============================================================
-- AI QUALITATIVE EVALUATION (structured JSON from LLM)
-- ============================================================

CREATE TABLE ai_evaluations (
  id                UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  session_id        UUID UNIQUE NOT NULL REFERENCES candidate_sessions(id),
  model_used        TEXT NOT NULL,          -- e.g. "gpt-4o"
  prompt_version    TEXT NOT NULL,          -- for reproducibility audit
  generated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  -- Structured JSON output — LLM never assigns a numeric score
  reasoning_summary     TEXT NOT NULL,
  code_clarity_analysis TEXT NOT NULL,
  architecture_maturity TEXT NOT NULL,
  stability_awareness   TEXT NOT NULL,
  system_thinking       TEXT NOT NULL,
  strengths             JSONB NOT NULL DEFAULT '[]',
  concerns              JSONB NOT NULL DEFAULT '[]',
  raw_llm_response      JSONB NOT NULL     -- stored for audit & reprocessing
);

-- ============================================================
-- WEIGHTED SCORES (final deterministic scoring output)
-- ============================================================

CREATE TABLE session_scores (
  id               UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  session_id       UUID UNIQUE NOT NULL REFERENCES candidate_sessions(id),
  company_id       UUID NOT NULL REFERENCES companies(id),
  computed_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  score_version    TEXT NOT NULL,           -- weight config version used

  -- Component scores (0-100 each)
  debugging_depth_score       NUMERIC(5,2),
  assertion_quality_score     NUMERIC(5,2),
  stability_engineering_score NUMERIC(5,2),
  test_architecture_score     NUMERIC(5,2),
  ci_awareness_score          NUMERIC(5,2),
  performance_awareness_score NUMERIC(5,2),

  -- Final weighted composite
  total_score                 NUMERIC(5,2) NOT NULL,

  -- Weight config snapshot (for audit reproducibility)
  weight_config_snapshot      JSONB NOT NULL,

  -- Hiring recommendation
  recommendation  TEXT NOT NULL CHECK (
    recommendation IN ('strong_hire', 'hire', 'no_hire', 'insufficient_signal')
  )
);

-- ============================================================
-- AUDIT LOG (immutable, security-critical actions)
-- ============================================================

CREATE TABLE audit_log (
  id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  actor_id    UUID,                         -- user or system
  actor_type  TEXT NOT NULL,                -- "user" | "system" | "api"
  action      TEXT NOT NULL,               -- e.g. "invite.created"
  resource_id UUID,
  resource_type TEXT,
  ip_address  INET,
  user_agent  TEXT,
  metadata    JSONB NOT NULL DEFAULT '{}',
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Index for security investigations
CREATE INDEX idx_audit_actor ON audit_log (actor_id, created_at DESC);
CREATE INDEX idx_audit_resource ON audit_log (resource_id, created_at DESC);
