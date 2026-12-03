// lib/logger.ts — Structured logging with PII redaction and correlation IDs

type LogLevel = "debug" | "info" | "warn" | "error";

interface LogContext {
  requestId?: string;
  userId?: string;
  path?: string;
  method?: string;
  statusCode?: number;
  durationMs?: number;
  [key: string]: unknown;
}

/** Fields that must never appear in logs */
const PII_FIELDS = new Set([
  "name",
  "email",
  "phone",
  "address",
  "line1",
  "line2",
  "city",
  "state",
  "postalCode",
  "entity",
  "amount",
  "amountRequested",
  "amountPaid",
  "depositAmount",
  "originalAmount",
  "paymentsReceived",
  "credits",
  "balance",
  "letterText",
  "letter",
  "text",
  "bodyOverride",
  "policyNumber",
  "ssn",
  "socialSecurity",
  "dateOfBirth",
  "dob",
  "ip",
  "ipAddress",
  "fingerprint",
  "cardNumber",
  "cvv",
  "expiry",
  "bankAccount",
  "routingNumber",
]);

/** Redact PII from an object */
export function redactPII(obj: unknown, depth = 0): unknown {
  if (depth > 10) return "[max depth]";
  if (obj === null || obj === undefined) return obj;
  if (typeof obj !== "object") return obj;
  if (Array.isArray(obj)) return obj.map((item) => redactPII(item, depth + 1));

  const result: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(obj)) {
    const lowerKey = key.toLowerCase();
    if (PII_FIELDS.has(lowerKey)) {
      result[key] = "[REDACTED]";
    } else if (typeof value === "object" && value !== null) {
      result[key] = redactPII(value, depth + 1);
    } else {
      result[key] = value;
    }
  }
  return result;
}

/** Create a child logger with bound context */
export function createLogger(defaultContext: LogContext = {}) {
  return {
    debug: (message: string, context: LogContext = {}) =>
      log("debug", message, { ...defaultContext, ...context }),
    info: (message: string, context: LogContext = {}) =>
      log("info", message, { ...defaultContext, ...context }),
    warn: (message: string, context: LogContext = {}) =>
      log("warn", message, { ...defaultContext, ...context }),
    error: (message: string, context: LogContext = {}) =>
      log("error", message, { ...defaultContext, ...context }),
  };
}

/** Core logging function */
function log(level: LogLevel, message: string, context: LogContext = {}) {
  const timestamp = new Date().toISOString();
  const { requestId, ...rest } = context;
  const redacted = redactPII(rest);

  const baseEntry = {
    timestamp,
    level,
    message,
    requestId: requestId ?? "none",
  };

  const logEntry = (typeof redacted === "object" && redacted !== null)
    ? { ...baseEntry, ...redacted }
    : baseEntry;

  // In production, send to structured log sink (Sentry, Datadog, etc.)
  // For now, use console with appropriate level
  const consoleMethod = level === "debug" ? "log" : level === "error" ? "error" : level;
  console[consoleMethod](JSON.stringify(logEntry));
}

/** Default logger instance */
export const logger = createLogger();

/** Log an API request */
export function logRequest(
  requestId: string,
  method: string,
  path: string,
  statusCode: number,
  durationMs: number,
  extra: LogContext = {}
) {
  logger.info("HTTP request", {
    requestId,
    method,
    path,
    statusCode,
    durationMs,
    ...extra,
  });
}

/** Log an error with context */
export function logError(
  requestId: string,
  error: Error | unknown,
  context: LogContext = {}
) {
  const errorObj = error instanceof Error ? { name: error.name, message: error.message, stack: error.stack } : error;
  logger.error("Error caught", {
    requestId,
    error: errorObj,
    ...context,
  });
}

/** Log a security-relevant event */
export function logSecurityEvent(
  requestId: string,
  event: "rate_limit" | "auth_failure" | "invalid_input" | "suspicious_activity",
  context: LogContext = {}
) {
  logger.warn(`Security event: ${event}`, {
    requestId,
    securityEvent: event,
    ...context,
  });
}