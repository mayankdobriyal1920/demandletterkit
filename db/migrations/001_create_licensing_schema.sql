-- Migration: 001_create_licensing_schema.sql
-- LegalLetterHub licensing schema (Neon PostgreSQL)
-- Tables: licenses, license_activations

CREATE TABLE IF NOT EXISTS licenses (
  license_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  license_key_hash VARCHAR(64) NOT NULL UNIQUE,
  plan VARCHAR(50) NOT NULL DEFAULT 'free',
  status VARCHAR(20) NOT NULL DEFAULT 'active',
  max_activations INT NOT NULL DEFAULT 3,
  paddle_transaction_id VARCHAR(64),
  paddle_customer_id VARCHAR(64),
  paddle_subscription_id VARCHAR(64),
  customer_email VARCHAR(255),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS license_activations (
  activation_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  license_id UUID NOT NULL REFERENCES licenses(license_id) ON DELETE CASCADE,
  activation_identifier_hash VARCHAR(64) NOT NULL,
  device_name VARCHAR(255),
  last_validated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  status VARCHAR(20) NOT NULL DEFAULT 'active',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_licenses_hash ON licenses(license_key_hash);
CREATE INDEX IF NOT EXISTS idx_licenses_status ON licenses(status);
CREATE INDEX IF NOT EXISTS idx_activations_license ON license_activations(license_id);
CREATE UNIQUE INDEX IF NOT EXISTS idx_activations_license_device
  ON license_activations(license_id, activation_identifier_hash);
