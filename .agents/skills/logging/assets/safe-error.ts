// What a log keeps of an error. The other properties can have headers, keys, or data of people.
type SafeError = {
  type: string;
  code?: string;
  message: string;
  stack?: string;
  cause?: SafeError;
};

const MAX_CAUSES = 3;

function codeOf(error: Error): string | undefined {
  return "code" in error && typeof error.code === "string"
    ? error.code
    : undefined;
}

// Some libraries, such as Drizzle, write the values of the query after this word.
function withoutValues(message: string): string {
  return message.split("\nparams:")[0];
}

// The stack repeats the message, so only its lines of code stay.
function linesOfCode(stack = ""): string {
  return stack
    .split("\n")
    .filter((line) => /^\s+at /.test(line))
    .join("\n");
}

export function toSafeError(error: unknown, depth = 0): SafeError {
  if (!(error instanceof Error))
    return { type: typeof error, message: "It is not an Error" };
  const hasCause = error.cause !== undefined && depth < MAX_CAUSES;
  return {
    type: error.name,
    code: codeOf(error),
    message: withoutValues(error.message),
    stack: linesOfCode(error.stack),
    cause: hasCause ? toSafeError(error.cause, depth + 1) : undefined,
  };
}
