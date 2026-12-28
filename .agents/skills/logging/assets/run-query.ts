// The one place where the project runs its queries: it measures them, and cleans their errors.
import { recordQuery } from "./measures";
import { toSafeError } from "./safe-error";

// The error of the database says the values that failed, such as an email. The new one keeps the
// code, such as 23505, so the rest of the project can still recognize it.
function withoutPersonalData(error: unknown): Error {
  const databaseError =
    error instanceof Error && error.cause instanceof Error
      ? error.cause
      : error;
  const { code, message } = toSafeError(databaseError);
  return Object.assign(new Error(`Query failed: ${message}`), { code });
}

export async function runQuery<T>(work: () => Promise<T>): Promise<T> {
  const start = performance.now();
  try {
    return await work();
  } catch (error) {
    throw withoutPersonalData(error);
  } finally {
    recordQuery(performance.now() - start);
  }
}
