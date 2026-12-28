// The only logger of the server. Never import it in code of the browser.
import { trace } from "@opentelemetry/api";
import { pino } from "pino";

import { toSafeError } from "./safe-error";

const HIDDEN_FIELDS = [
  "password",
  "token",
  "secret",
  "authorization",
  "cookie",
  "otp",
  "name",
  "email",
  "phone",
];

function defaultLevel(): string {
  return process.env.NODE_ENV === "production" ? "info" : "debug";
}

export const logger = pino({
  // An empty variable counts as missing.
  level: process.env.LOG_LEVEL || defaultLevel(),
  base: {
    service: process.env.SERVICE_NAME || "app",
    environment: process.env.APP_ENV || process.env.NODE_ENV,
    version: process.env.APP_VERSION,
  },
  messageKey: "message",
  timestamp: pino.stdTimeFunctions.isoTime,
  serializers: { err: (error: unknown) => toSafeError(error) },
  formatters: { level: (label) => ({ level: label }) },
  // A safety net for the first two levels of the fields. It does not read the messages.
  redact: HIDDEN_FIELDS.flatMap((field) => [field, `*.${field}`]),
  // Every log gets the trace of its request, without passing it by hand.
  mixin() {
    const span = trace.getActiveSpan()?.spanContext();
    return span ? { trace_id: span.traceId, span_id: span.spanId } : {};
  },
});
