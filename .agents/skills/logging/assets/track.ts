// Writes one log when a piece of work ends, and each error only once.
import { createErrorReference, isErrorReference } from "./error-reference";
import { logger } from "./logger";
import { elapsedSince } from "./measures";

export type Fields = Record<string, unknown>;

const FRAMEWORK_SIGNAL = /^[A-Z]+_/;

function digestOf(error: unknown): unknown {
  return error instanceof Error && "digest" in error ? error.digest : undefined;
}

// Next.js uses errors to redirect and to show "not found". They are not failures.
export function isFrameworkSignal(error: unknown): boolean {
  const digest = digestOf(error);
  return typeof digest === "string" && FRAMEWORK_SIGNAL.test(digest);
}

// Writes the complete error, and returns the number that the person will see.
export function logError(
  event: string,
  error: unknown,
  fields: Fields = {},
): string {
  const known = digestOf(error);
  if (isErrorReference(known)) return known;

  const reference = createErrorReference();
  logger.error(
    { ...fields, event, error_ref: reference, err: error },
    `${event} failed`,
  );
  // It marks the error as written. Next.js also gives this property to error.tsx.
  if (error instanceof Error) Object.assign(error, { digest: reference });
  return reference;
}

// For an error of a page that track() did not see. Next.js already chose the number that the
// page shows, so that one is saved.
export function logPageError(error: unknown, fields: Fields): void {
  const digest = digestOf(error);
  if (isErrorReference(digest)) return;
  logger.error(
    { ...fields, event: "page.render", error_ref: digest, err: error },
    "page.render failed",
  );
}

// For server actions, the data of a page, background jobs, and calls to other services.
export async function track<T>(
  event: string,
  work: () => Promise<T>,
  fields: Fields = {},
): Promise<T> {
  const start = performance.now();
  const finish = (outcome: "success" | "failure") => ({
    ...fields,
    outcome,
    duration_ms: elapsedSince(start),
  });

  try {
    const result = await work();
    logger.info({ ...finish("success"), event }, event);
    return result;
  } catch (error) {
    if (isFrameworkSignal(error))
      logger.info({ ...finish("success"), event }, event);
    else logError(event, error, finish("failure"));
    throw error;
  }
}

export function levelForStatus(status: number): "info" | "warn" | "error" {
  if (status >= 500) return "error";
  return status >= 400 ? "warn" : "info";
}
