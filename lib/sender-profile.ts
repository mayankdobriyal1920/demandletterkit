import { useSyncExternalStore } from "react";
import { z } from "zod";
import type { Party } from "@/lib/letter/types";

export const SENDER_PROFILE_KEY = "legalletterhub.sender-profile";

export type SenderProfileSnapshot = {
  profile: Party | null;
  error: string | null;
};

const EMPTY_SNAPSHOT: SenderProfileSnapshot = { profile: null, error: null };
const listeners = new Set<() => void>();
let snapshot: SenderProfileSnapshot | null = null;

const senderProfileSchema = z.object({
  name: z.string().max(120),
  entity: z.string().max(160),
  line1: z.string().max(200),
  line2: z.string().max(120),
  city: z.string().max(120),
  state: z.string().max(2),
  postalCode: z.string().max(10),
  email: z.string().max(160),
  phone: z.string().max(40),
});

function getStorage(): Storage {
  if (typeof window === "undefined") {
    throw new Error("Sender profiles are only available in a browser.");
  }
  return window.localStorage;
}

export function loadSenderProfile(): Party | null {
  const raw = getStorage().getItem(SENDER_PROFILE_KEY);
  if (raw === null) return null;

  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    throw new Error("The saved sender profile is not valid JSON.");
  }

  const result = senderProfileSchema.safeParse(parsed);
  if (!result.success) {
    throw new Error("The saved sender profile has an invalid format.");
  }
  return result.data;
}

function getSnapshot(): SenderProfileSnapshot {
  if (!snapshot) {
    try {
      snapshot = { profile: loadSenderProfile(), error: null };
    } catch {
      snapshot = {
        profile: null,
        error:
          "Saved sender details could not be read. You can remove them and save a new profile.",
      };
    }
  }
  return snapshot;
}

function getServerSnapshot(): SenderProfileSnapshot {
  return EMPTY_SNAPSHOT;
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function publish(next: SenderProfileSnapshot) {
  snapshot = next;
  for (const listener of listeners) listener();
}

export function useSenderProfile(): SenderProfileSnapshot {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}

export function saveSenderProfile(profile: Party): void {
  const result = senderProfileSchema.safeParse(profile);
  if (!result.success) {
    throw new Error("Sender details have an invalid format and were not saved.");
  }
  getStorage().setItem(SENDER_PROFILE_KEY, JSON.stringify(result.data));
  publish({ profile: result.data, error: null });
}

export function clearSenderProfile(): void {
  getStorage().removeItem(SENDER_PROFILE_KEY);
  publish(EMPTY_SNAPSHOT);
}
