/**
 * Deterministic date and amount helpers (spec §6, §17, §25).
 *
 * Dates are handled as calendar dates in US English. A `YYYY-MM-DD` string is
 * never passed through `new Date(string)` because that parses as UTC and can
 * shift a day in negative-offset time zones.
 */

const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;

export function parseIsoDate(value: string): Date | null {
  if (!ISO_DATE.test(value)) return null;
  const [year, month, day] = value.split("-").map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  if (
    date.getUTCFullYear() !== year ||
    date.getUTCMonth() !== month - 1 ||
    date.getUTCDate() !== day
  ) {
    return null;
  }
  return date;
}

export function isValidIsoDate(value: string): boolean {
  return parseIsoDate(value) !== null;
}

/** `2026-03-09` → `March 9, 2026`, or `""` when invalid. */
export function formatIsoDate(value: string): string {
  const date = parseIsoDate(value);
  if (!date) return "";
  return new Intl.DateTimeFormat("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  }).format(date);
}

export function formatDate(date: Date): string {
  return new Intl.DateTimeFormat("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  }).format(date);
}

export function todayIso(date: Date): string {
  return date.toISOString().slice(0, 10);
}

/** Adds calendar days in UTC. Returns `null` when the input is not a real date. */
export function addDays(value: string, days: number): string | null {
  const date = parseIsoDate(value);
  if (!date || !Number.isInteger(days)) return null;
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
}

/** Parses `1,234.50`, `$1,234.50` or `1234.5` into a number. */
export function parseAmount(value: string): number | null {
  const cleaned = value.replace(/[$,\s]/g, "");
  if (!cleaned) return null;
  if (!/^-?\d+(\.\d{1,2})?$/.test(cleaned)) return null;
  const amount = Number(cleaned);
  return Number.isFinite(amount) ? amount : null;
}

export function formatCurrency(value: string | number): string {
  const amount = typeof value === "number" ? value : parseAmount(value);
  if (amount === null || !Number.isFinite(amount)) return "";
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(amount);
}

export function isPositiveAmount(value: string): boolean {
  const amount = parseAmount(value);
  return amount !== null && amount > 0;
}

/** Two amounts added without floating-point surprises in the displayed result. */
export function sumAmounts(...values: string[]): number {
  return values.reduce((total, value) => {
    const amount = parseAmount(value);
    return total + (amount ?? 0);
  }, 0);
}

export function isBefore(first: string, second: string): boolean {
  const a = parseIsoDate(first);
  const b = parseIsoDate(second);
  if (!a || !b) return false;
  return a.getTime() < b.getTime();
}

export function isOnOrBefore(first: string, second: string): boolean {
  const a = parseIsoDate(first);
  const b = parseIsoDate(second);
  if (!a || !b) return false;
  return a.getTime() <= b.getTime();
}

/** Safe filename fragment: no punctuation that shells or mail clients mangle. */
export function slugify(value: string): string {
  return value
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 40);
}
