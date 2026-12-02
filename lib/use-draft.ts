"use client";

import { useSyncExternalStore } from "react";
import {
  clearDraft,
  createDraft,
  loadDraft,
  saveDraft,
  type Draft,
} from "@/lib/drafts";

/**
 * Treats the local draft as an external store so components read it without
 * setState-in-effect hacks. The server snapshot is always null, so hydration
 * is safe and the restored draft appears on the first client pass.
 */
const listeners = new Set<() => void>();

let cache: Draft | null = null;
let hydrated = false;

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function getSnapshot(): Draft | null {
  if (!hydrated) {
    cache = loadDraft();
    hydrated = true;
  }
  return cache;
}

function getServerSnapshot(): Draft | null {
  return null;
}

function emit() {
  for (const listener of listeners) listener();
}

export function useDraft(): Draft | null {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}

export function selectCategory(slug: string): void {
  cache = saveDraft(cache ? { ...cache, categorySlug: slug } : createDraft({ categorySlug: slug }));
  hydrated = true;
  emit();
}

export function discardDraft(): void {
  clearDraft();
  cache = null;
  hydrated = true;
  emit();
}
