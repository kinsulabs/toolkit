// Writes one log for each request of an endpoint of Next.js.
import { logger } from "./logger";
import { elapsedSince, newMeasures, withMeasures } from "./measures";
import { isFrameworkSignal, levelForStatus, logError } from "./track";

type Handler<Context> = (
  request: Request,
  context: Context,
) => Promise<Response>;

function failedResponse(reference: string): Response {
  return Response.json(
    { title: "Internal error", status: 500, reference },
    { status: 500, headers: { "Content-Type": "application/problem+json" } },
  );
}

// The route is the pattern, such as /api/orders/[id], and never the real address.
export function withRequestLog<Context>(
  route: string,
  handler: Handler<Context>,
): Handler<Context> {
  return (request, context) => {
    const start = performance.now();
    const measures = newMeasures();
    const endpoint = { method: request.method, route };

    const finish = (response: Response, reference?: string): Response => {
      logger[levelForStatus(response.status)](
        {
          ...endpoint,
          ...measures,
          event: "http.request",
          status: response.status,
          duration_ms: elapsedSince(start),
          error_ref: reference,
        },
        `${request.method} ${route}`,
      );
      return response;
    };

    return withMeasures(measures, async () => {
      try {
        return finish(await handler(request, context));
      } catch (error) {
        if (isFrameworkSignal(error)) throw error;
        const reference = logError("http.handler", error, endpoint);
        return finish(failedResponse(reference), reference);
      }
    });
  };
}
