import { defineConfig, devices } from "@playwright/test";

const onGitHub = Boolean(process.env.CI);
const allBrowsers = process.env.ALL_BROWSERS === "true";
// An address that is already published, such as staging. Without it, the tests start the application.
const publishedUrl = process.env.BASE_URL;
const baseURL = publishedUrl ?? `http://localhost:${process.env.PORT ?? 3000}`;

// Only for the protected addresses of Vercel. The browser also sends it to the other services that the page
// calls, so use a key only for tests.
const vercelKey = process.env.VERCEL_AUTOMATION_BYPASS_SECRET;

const chromium = { name: "chromium", use: { ...devices["Desktop Chrome"] } };
const otherBrowsers = [
  { name: "firefox", use: { ...devices["Desktop Firefox"] } },
  { name: "webkit", use: { ...devices["Desktop Safari"] } },
  { name: "phone", use: { ...devices["Pixel 7"] } },
];

export default defineConfig({
  testDir: "./e2e",
  fullyParallel: true,
  forbidOnly: true,
  // Unstable tests that the user set apart. Only the nightly run includes them.
  grepInvert:
    process.env.WITH_QUARANTINE === "true" ? undefined : /@quarantine/,
  workers: onGitHub ? 1 : undefined,

  // On GitHub, a failed test runs once more only to know if it is unstable. The run fails anyway.
  retries: onGitHub ? 1 : 0,
  failOnFlakyTests: true,

  // `never`: the report does not open a browser, and the terminal does not stay waiting.
  reporter: onGitHub
    ? [["github"], ["html", { open: "never" }]]
    : [["list"], ["html", { open: "never" }]],

  use: {
    baseURL,
    extraHTTPHeaders: vercelKey
      ? {
          "x-vercel-protection-bypass": vercelKey,
          "x-vercel-set-bypass-cookie": "true",
        }
      : undefined,
    // The same language and time zone on every computer.
    locale: "en-US",
    timezoneId: "UTC",
    screenshot: "only-on-failure",
    trace: onGitHub ? "on-first-retry" : "retain-on-failure",
  },

  projects: allBrowsers ? [chromium, ...otherBrowsers] : [chromium],

  webServer: publishedUrl
    ? undefined
    : {
        command: "npm run start",
        url: baseURL,
        reuseExistingServer: !onGitHub,
        timeout: 120_000,
      },
});
