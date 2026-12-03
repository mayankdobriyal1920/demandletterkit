-- Migration: 002_create_recovery_tokens.sql
-- Single-use license recovery tokens (email-verified key rotation)

CREATE TABLE IF NOT EXISTS license_recovery_tokens (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email VARCHAR(255) NOT NULL,
  email_hash VARCHAR(64) NOT NULL,
  token_hash VARCHAR(64) NOT NULL UNIQUE,
  expires_at TIMESTAMPTZ NOT NULL,
  used_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_recovery_tokens_hash ON license_recovery_tokens(token_hash);
