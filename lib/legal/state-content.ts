/**
 * State-specific legal content registry (spec §8).
 *
 * Holds verified state rules (deposit deadlines, notice periods, etc.) keyed
 * by state code. Each rule is a LegalContent record with an official source,
 * effective date, verified date, review status, reviewer and version.
 *
 * Fail-closed: `getStateContent(stateCode)` returns null unless the state has
 * at least one verified rule. `getPublishedStateCodes()` lists only states
 * with verified content. In the launch build no state batch has been verified
 * (requires legal counsel sign-off), so both are empty.
 */

import type { LegalContent } from "./content";

export type StateContent = {
  /** Two-letter state code, e.g. "CA". */
  stateCode: string;
  /** State name, e.g. "California". */
  stateName: string;
  /** Rules for this state, each verified independently. */
  rules: LegalContent[];
};

/** Internal mutable registry. Empty in the launch build. */
const registry: StateContent[] = [];

/** Read-only view of the registry. */
export const stateContentRegistry: ReadonlyArray<StateContent> = registry;

/**
 * Register state content. Used when a verified state batch is added after
 * legal counsel sign-off.
 */
export function registerStateContent(content: StateContent): void {
  const existing = registry.findIndex((item) => item.stateCode === content.stateCode);
  if (existing === -1) {
    registry.push(content);
  } else {
    registry[existing] = content;
  }
}

/**
 * Get verified content for a state. Fail-closed: returns null when the state
 * has no verified rules.
 */
export function getStateContent(stateCode: string): StateContent | null {
  const normalized = stateCode.toUpperCase();
  const entry = registry.find((item) => item.stateCode === normalized);
  if (!entry) return null;
  const verifiedRules = entry.rules.filter(
    (rule) => rule.review_status === "verified",
  );
  if (verifiedRules.length === 0) return null;
  return { ...entry, rules: verifiedRules };
}

/** List state codes that have at least one verified rule. */
export function getPublishedStateCodes(): string[] {
  return registry
    .filter((item) => item.rules.some((rule) => rule.review_status === "verified"))
    .map((item) => item.stateCode);
}

/**
 * True when the state has verified content and a state page may render.
 */
export function isStatePublishable(stateCode: string): boolean {
  return getStateContent(stateCode) !== null;
}
