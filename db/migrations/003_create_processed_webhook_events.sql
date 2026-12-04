-- Migration: 003_create_processed_webhook_events.sql
-- Store provider event IDs so webhook retries cannot repeat processing.

CREATE TABLE IF NOT EXISTS processed_webhook_events (
  provider TEXT NOT NULL,
  provider_event_id TEXT NOT NULL,
  event_type TEXT NOT NULL,
  processed_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (provider, provider_event_id)
);
