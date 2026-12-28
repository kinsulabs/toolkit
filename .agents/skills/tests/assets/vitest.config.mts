import { defineConfig } from "vitest/config";

// Dates give the same result on every computer.
process.env.TZ = "UTC";

// Unstable tests that the user set apart. Only the nightly run includes them.
const setApart =
  process.env.WITH_QUARANTINE === "true" ? [] : ["**/*.quarantine.test.*"];

export default defineConfig({
  // The short imports of the project, such as `@/lib/price`.
  resolve: { tsconfigPaths: true },

  test: {
    include: ["**/*.test.{ts,tsx,js,jsx}"],
    exclude: [
      "**/node_modules/**",
      "**/.next/**",
      "**/dist/**",
      "**/.worktrees/**",
      "e2e/**",
      ...setApart,
    ],
    setupFiles: ["./vitest.setup.ts"],

    // The order is mixed, so a test that needs another one fails. With the same number, the order is
    // always the same. The nightly run changes the number, and prints it when something fails.
    sequence: { shuffle: true, seed: Number(process.env.TEST_SEED ?? 1) },

    // A test that needs a second attempt is a broken test.
    retry: 0,
    allowOnly: false,

    // Each test starts without the replacements of the previous one.
    restoreMocks: true,
    unstubEnvs: true,
    unstubGlobals: true,
  },
});
