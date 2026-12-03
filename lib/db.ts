// lib/db.ts — IndexedDB client for LegalLetterHub license cache
// Runs only in the browser (client component)
// Uses idb library for IndexedDB storage
// Server-side (API routes, webhooks) use lib/server/db.ts (PostgreSQL)

import { openDB, type IDBPDatabase } from "idb";
import type { LicensePayload } from "@/lib/license";

const DB_NAME = "legalletterhub_db";
const DB_VERSION = 1;

export type LLHDBSchema = {
  settings: {
    key: string;
    value: { id: string; value: unknown; updatedAt: string };
  };
  // For future: cases, documents, profiles
  // cases: { key: string; value: Case; indexes: { "by-owner": string; "by-status": string } };
};

export type LLHDatabase = IDBPDatabase<LLHDBSchema>;

let dbPromise: Promise<LLHDatabase> | null = null;

export function getDB(): Promise<LLHDatabase> {
  if (!dbPromise) {
    dbPromise = openDB<LLHDBSchema>(DB_NAME, DB_VERSION, {
      upgrade(db) {
        // settings store for license token and app settings
        const storeNames = db.objectStoreNames as DOMStringList;
        if (!storeNames.contains("settings")) {
          db.createObjectStore("settings", { keyPath: "id" });
        }
      },
    });
  }
  return dbPromise as Promise<LLHDatabase>;
}

/** License cache stored in settings */
export interface LicenseCache {
  token: string;
  payload: LicensePayload;
  lastSeenAt: string;
}

/** Get the cached license from IndexedDB */
export async function getLicenseCache(): Promise<LicenseCache | null> {
  try {
    const db = await getDB();
    const rec = await db.get("settings", "app_settings");
    const val = (rec?.value as Record<string, unknown>) || {};
    return val.licenseCache as LicenseCache | undefined ?? null;
  } catch {
    return null;
  }
}

/** Save the license cache to IndexedDB */
export async function setLicenseCache(cache: LicenseCache): Promise<void> {
  try {
    const db = await getDB();
    const rec = await db.get("settings", "app_settings");
    const val = (rec?.value as Record<string, unknown>) || {};
    await db.put("settings", {
      id: "app_settings",
      value: { ...val, licenseCache: cache },
      updatedAt: new Date().toISOString(),
    });
  } catch {
    // Ignore storage errors
  }
}

/** Clear the license cache */
export async function clearLicenseCache(): Promise<void> {
  try {
    const db = await getDB();
    const rec = await db.get("settings", "app_settings");
    if (rec) {
      const val = { ...(rec.value as Record<string, unknown>), licenseCache: undefined };
      await db.put("settings", { id: "app_settings", value: val, updatedAt: new Date().toISOString() });
    }
  } catch {
    // Ignore
  }
}

/** Get any setting value */
export async function getSetting<T>(key: string): Promise<T | null> {
  try {
    const db = await getDB();
    const rec = await db.get("settings", "app_settings");
    const val = (rec?.value as Record<string, unknown>) || {};
    return (val[key] as T) ?? null;
  } catch {
    return null;
  }
}

/** Set any setting value */
export async function setSetting(key: string, value: unknown): Promise<void> {
  try {
    const db = await getDB();
    const rec = await db.get("settings", "app_settings");
    const val = (rec?.value as Record<string, unknown>) || {};
    await db.put("settings", {
      id: "app_settings",
      value: { ...val, [key]: value },
      updatedAt: new Date().toISOString(),
    });
  } catch {
    // Ignore
  }
}

export default { getDB, getLicenseCache, setLicenseCache, clearLicenseCache, getSetting, setSetting };