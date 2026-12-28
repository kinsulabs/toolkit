// The number that a person sees when something fails, such as 7F3A-92C1.
// It works on the server and in the browser.
import { trace } from "@opentelemetry/api";

const REFERENCE_LENGTH = 8;
const REFERENCE_PATTERN = /^[0-9A-F]{4}-[0-9A-F]{4}$/;

function randomHex(): string {
  const bytes = crypto.getRandomValues(new Uint8Array(REFERENCE_LENGTH / 2));
  return Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join(
    "",
  );
}

// The end of a trace ID is its random part. In some systems, the start is a date.
export function createErrorReference(): string {
  const traceId = trace.getActiveSpan()?.spanContext().traceId ?? randomHex();
  const digits = traceId.slice(-REFERENCE_LENGTH).toUpperCase();
  return `${digits.slice(0, 4)}-${digits.slice(4)}`;
}

export function isErrorReference(value: unknown): value is string {
  return typeof value === "string" && REFERENCE_PATTERN.test(value);
}
