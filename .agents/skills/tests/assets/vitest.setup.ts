import { afterEach, vi } from "vitest";

// Only this computer. A test that depends on the internet fails when the internet does.
const LOCAL = new Set(["localhost", "127.0.0.1", "[::1]"]);
const realFetch = globalThis.fetch;

globalThis.fetch = async (input, init) => {
  const address = input instanceof Request ? input.url : String(input);
  const { hostname } = new URL(address, "http://localhost");

  if (!LOCAL.has(hostname)) {
    throw new Error(
      `This test tried to call ${hostname}. Replace that service in the test.`,
    );
  }
  return realFetch(input, init);
};

// The clock goes back to normal after each test.
afterEach(() => {
  vi.useRealTimers();
});
