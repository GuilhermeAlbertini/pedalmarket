-- PedalMarket — schema completo
-- Execute no Supabase SQL Editor (painel → SQL Editor → New query)
-- Ordem importa: tabelas sem dependências primeiro

-- ─── listings ────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS listings (
  id                TEXT PRIMARY KEY,
  title             TEXT NOT NULL,
  description       TEXT NOT NULL,
  listing_group     TEXT NOT NULL,
  subcategory       TEXT NOT NULL,
  brand             TEXT NOT NULL,
  model             TEXT NOT NULL,
  year              INT  NOT NULL,
  frame_size        TEXT,
  frame_material    TEXT,
  groupset          TEXT,
  groupset_tier     TEXT,
  drivetrain_speeds TEXT,
  wheelset          TEXT,
  brake_type        TEXT,
  wheel_diameter    TEXT,
  suspension_type   TEXT,
  serial_number     TEXT,
  accepts_trade     BOOLEAN NOT NULL DEFAULT FALSE,
  negotiable        BOOLEAN NOT NULL DEFAULT FALSE,
  accepts_call      BOOLEAN NOT NULL DEFAULT FALSE,
  contact_email     TEXT,
  price_cents       INT  NOT NULL,
  condition         TEXT NOT NULL,
  city              TEXT NOT NULL,
  state             TEXT NOT NULL,
  photos            TEXT[] NOT NULL DEFAULT '{}',
  whatsapp          TEXT NOT NULL,
  plan              TEXT NOT NULL DEFAULT 'free',
  status            TEXT NOT NULL DEFAULT 'pending',
  created_at        TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS listings_status_idx    ON listings (status);
CREATE INDEX IF NOT EXISTS listings_group_idx     ON listings (listing_group);
CREATE INDEX IF NOT EXISTS listings_state_idx     ON listings (state);
CREATE INDEX IF NOT EXISTS listings_plan_idx      ON listings (plan);
CREATE INDEX IF NOT EXISTS listings_created_idx   ON listings (created_at DESC);

-- ─── listing_consent_audit ───────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS listing_consent_audit (
  id                    BIGSERIAL PRIMARY KEY,
  listing_id            TEXT NOT NULL REFERENCES listings(id) ON DELETE CASCADE,
  owner_cpf_hash        TEXT NOT NULL,
  submitter_ip          TEXT NOT NULL,
  submitter_ip_source   TEXT NOT NULL,
  consent_timestamp     TIMESTAMPTZ NOT NULL,
  terms_version         TEXT NOT NULL,
  consent_ip            TEXT NOT NULL,
  ownership_declared_at TIMESTAMPTZ NOT NULL
);

CREATE INDEX IF NOT EXISTS consent_listing_idx ON listing_consent_audit (listing_id);
CREATE INDEX IF NOT EXISTS consent_cpf_idx     ON listing_consent_audit (owner_cpf_hash);

-- ─── serial_registry ─────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS serial_registry (
  id            BIGSERIAL PRIMARY KEY,
  serial_norm   TEXT NOT NULL,
  listing_id    TEXT NOT NULL REFERENCES listings(id) ON DELETE CASCADE,
  registered_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE UNIQUE INDEX IF NOT EXISTS serial_norm_active_idx ON serial_registry (serial_norm);

-- ─── flagged_serials ──────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS flagged_serials (
  id              BIGSERIAL PRIMARY KEY,
  serial_norm     TEXT NOT NULL,
  listing_id      TEXT,
  reporter_ip     TEXT NOT NULL,
  reason          TEXT,
  status          TEXT NOT NULL DEFAULT 'pending',
  reported_at     TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  resolved_at     TIMESTAMPTZ
);

CREATE INDEX IF NOT EXISTS flagged_serial_norm_idx ON flagged_serials (serial_norm);
CREATE INDEX IF NOT EXISTS flagged_status_idx      ON flagged_serials (status);

-- ─── seller_profiles ─────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS seller_profiles (
  id          BIGSERIAL PRIMARY KEY,
  public_id   TEXT NOT NULL UNIQUE,
  cpf_hash    TEXT NOT NULL UNIQUE,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ─── partner_businesses ──────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS partner_businesses (
  id          BIGSERIAL PRIMARY KEY,
  slug        TEXT NOT NULL UNIQUE,
  type        TEXT NOT NULL,
  name        TEXT NOT NULL,
  city        TEXT NOT NULL,
  state       TEXT NOT NULL,
  whatsapp    TEXT NOT NULL,
  website     TEXT,
  description TEXT,
  services    TEXT[] NOT NULL DEFAULT '{}',
  owner_email TEXT NOT NULL,
  status      TEXT NOT NULL DEFAULT 'pending',
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS partner_state_idx  ON partner_businesses (state);
CREATE INDEX IF NOT EXISTS partner_type_idx   ON partner_businesses (type);
CREATE INDEX IF NOT EXISTS partner_status_idx ON partner_businesses (status);

-- ─── partner_leads ───────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS partner_leads (
  id          BIGSERIAL PRIMARY KEY,
  partner_id  BIGINT NOT NULL REFERENCES partner_businesses(id) ON DELETE CASCADE,
  source_ip   TEXT NOT NULL,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ─── reports ─────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS reports (
  id          BIGSERIAL PRIMARY KEY,
  listing_id  TEXT NOT NULL REFERENCES listings(id) ON DELETE CASCADE,
  reason      TEXT NOT NULL,
  details     TEXT,
  reporter_ip TEXT NOT NULL,
  status      TEXT NOT NULL DEFAULT 'pending',
  reported_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS reports_status_idx ON reports (status);

-- ─── privacy_requests (LGPD Art. 18) ─────────────────────────────────────────
CREATE TABLE IF NOT EXISTS privacy_requests (
  id              BIGSERIAL PRIMARY KEY,
  type            TEXT NOT NULL,
  cpf_hash        TEXT,
  email           TEXT,
  details         TEXT,
  requester_ip    TEXT NOT NULL,
  status          TEXT NOT NULL DEFAULT 'pending',
  requested_at    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  resolved_at     TIMESTAMPTZ
);

CREATE INDEX IF NOT EXISTS privacy_status_idx ON privacy_requests (status);

-- ─── NextAuth v5 — autenticação por magic link ────────────────────────────────
CREATE TABLE IF NOT EXISTS nextauth_users (
  id              TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
  name            TEXT,
  email           TEXT UNIQUE NOT NULL,
  "emailVerified" TIMESTAMPTZ,
  image           TEXT,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS nextauth_verification_tokens (
  identifier  TEXT NOT NULL,
  token       TEXT NOT NULL,
  expires     TIMESTAMPTZ NOT NULL,
  PRIMARY KEY (identifier, token)
);

-- Limpeza automática de tokens expirados (opcional, rode periodicamente)
-- DELETE FROM nextauth_verification_tokens WHERE expires < NOW();
