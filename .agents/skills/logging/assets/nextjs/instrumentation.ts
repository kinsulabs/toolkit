import type { Context } from "@opentelemetry/api";
import type { Instrumentation } from "next";

import { W3CTraceContextPropagator } from "@opentelemetry/core";
import { registerOTel } from "@vercel/otel";

// The trace starts in this server. It does not accept an ID from outside, but it sends its own
// to the API of the project.
class OutgoingTracePropagator extends W3CTraceContextPropagator {
  override extract(context: Context): Context {
    return context;
  }
}

export function register(): void {
  const apiUrl = process.env.API_URL;
  registerOTel({
    serviceName: process.env.SERVICE_NAME || "app",
    propagators: [new OutgoingTracePropagator()],
    instrumentationConfig: {
      fetch: { propagateContextUrls: apiUrl ? [apiUrl] : [] },
    },
  });
}

export const onRequestError: Instrumentation.onRequestError = async (
  error,
  request,
  context,
) => {
  if (process.env.NEXT_RUNTIME !== "nodejs") return;
  const { logPageError } = await import("./lib/logging/track");
  logPageError(error, { method: request.method, route: context.routePath });
};
