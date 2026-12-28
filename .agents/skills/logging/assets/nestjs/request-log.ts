// Gives each request of NestJS its trace, writes one log for it, and answers the failures.
import type { NextFunction, Request, Response } from "express";

import { context, propagation, trace } from "@opentelemetry/api";
import { NodeTracerProvider } from "@opentelemetry/sdk-trace-node";
import { type ArgumentsHost, Catch, HttpException } from "@nestjs/common";
import { BaseExceptionFilter } from "@nestjs/core";

import { logger } from "./logger";
import { elapsedSince, newMeasures, withMeasures } from "./measures";
import { levelForStatus, logError } from "./track";

new NodeTracerProvider().register();
const tracer = trace.getTracer("http");

const FIRST_SERVER_ERROR = 500;

// Use the trace of the request only if the web server of the project is the one that calls.
// If browsers or other companies call this API, pass acceptTrace: false.
export function requestLog({ acceptTrace }: { acceptTrace: boolean }) {
  return (request: Request, response: Response, next: NextFunction): void => {
    const start = performance.now();
    const measures = newMeasures();
    const parent = acceptTrace
      ? propagation.extract(context.active(), request.headers)
      : context.active();

    tracer.startActiveSpan("http.request", {}, parent, (span) => {
      const writeLog = context.bind(context.active(), () => {
        // Without a route, only the text "unmatched": the address could have private data.
        const route: string = request.route?.path ?? "unmatched";
        const status = response.statusCode;
        logger[levelForStatus(status)](
          {
            ...measures,
            event: "http.request",
            method: request.method,
            route,
            status,
            duration_ms: elapsedSince(start),
            error_ref: response.locals.errorReference,
          },
          `${request.method} ${route}`,
        );
        span.end();
      });
      response.once("close", writeLog);
      withMeasures(measures, next);
    });
  };
}

// The errors that the code chose, such as "not found", keep the answer of NestJS.
@Catch()
export class FailureFilter extends BaseExceptionFilter {
  override catch(error: unknown, host: ArgumentsHost): void {
    if (
      error instanceof HttpException &&
      error.getStatus() < FIRST_SERVER_ERROR
    ) {
      super.catch(error, host);
      return;
    }
    const response = host.switchToHttp().getResponse<Response>();
    const reference = logError("http.handler", error);
    response.locals.errorReference = reference;
    response
      .status(FIRST_SERVER_ERROR)
      .type("application/problem+json")
      .send({ title: "Internal error", status: FIRST_SERVER_ERROR, reference });
  }
}
