// Type records for type-safe query building.
// These are TYPE ONLY — use them as return types or parameter types in your
// query functions, not as runtime values.

export type LicenseRecord = {
  license_id: string;
  license_key_hash: string;
  plan: "free" | "case-kit" | "case-plus" | "business-pro" | "business-pro-annual";
  status: "active" | "expired" | "revoked";
  max_activations: number;
  created_at: Date;
  updated_at: Date;
};

export type ActivationRecord = {
  activation_id: string;
  license_id: string;
  activation_identifier_hash: string;
  device_name: string;
  last_validated_at: Date;
  status: "active" | "revoked";
  created_at: Date;
};

// PostgreSQL client for LegalLetterHub (Neon serverless)
// Uses the `pg` driver with neon-optimized connection settings.
// Reads DATABASE_URL from .env.local (neon env pull provides both pooled and unpooled)

// For: serverless functions, API routes, webhooks, background jobs
// Do NOT use in client components — this file must stay server-side only.

import { Pool } from "pg";

let pool: Pool | null = null;

/**
 * Get the connection pool, initializing from DATABASE_URL env var.
 * The DATABASE_URL should be in Neon format:
 *   postgresql://neondb_owner:PASSWORD@ep-xxx.neon.tech/neondb?sslmode=require
 * 
 * NOTE: Use DATABASE_URL_UNPOOLED for migrations, dumps, and anything needing
 * session-level operations (SET, pg_temp, prepared statements). The pooled
 * DATABASE_URL routes through PgBouncer in transaction mode.
 */
export function getPool(): Pool {
  if (!pool) {
    const url = process.env.DATABASE_URL;
    if (!url) {
      console.warn(
        "DATABASE_URL not set — Neon PostgreSQL features will be disabled"
      );
      // Return a no-op pool so the app doesn't crash, but DB features are disabled
      return new Pool({});
    }
    pool = new Pool({
      connectionString: url,
      ssl: { rejectUnauthorized: false }, // Neon requires ssl
      max: 20, // cap connections for serverless
      idleTimeoutMillis: 30000,
    });

    // Log connection events for debugging
    pool.on("connect", () => {
      console.log("✅ Neon PostgreSQL client connected");
    });

    pool.on("error", (err) => {
      console.error("❌ Neon PostgreSQL error:", err);
      // Don't crash the app, just log
    });
  }
  return pool;
}

/**
 * End the pool (useful for shutdown/cleanup)
 */
export async function endPool(): Promise<void> {
  if (pool) {
    await pool.end();
    pool = null;
    console.log("🔌 Neon PostgreSQL pool ended");
  }
};

/**
 * Get the unpooled connection string for migrations/dumps.
 * Use this instead of DATABASE_URL for: schema migrations, pg_dump, pg_restore,
 * logical replication, LISTEN/NOTIFY, SET session state, prepared statements.
 */
export function getUnpooledUrl(): string | null {
  return process.env.DATABASE_URL_UNPOOLED || null;
}

// eslint-disable-next-line import/no-anonymous-default-export
export default { getPool, endPool, getUnpooledUrl };