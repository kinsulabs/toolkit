# Where these rules come from

| Rule | Source |
|---|---|
| Which events to write, which data never, and that a failure of the log does not stop the product | OWASP, Logging Cheat Sheet: https://cheatsheetseries.owasp.org/cheatsheets/Logging_Cheat_Sheet.html |
| A header of trace from outside is not trusted, it starts again at the border, and it is not an identity | OWASP, Observability and Telemetry Pipeline Security: https://cheatsheetseries.owasp.org/cheatsheets/Observability_and_Telemetry_Pipeline_Security_Cheat_Sheet.html |
| The format of the trace ID, and that its end is the random part | W3C, Trace Context Level 2 (a draft; Level 1 is the final standard): https://www.w3.org/TR/trace-context-2/ |
| The names `trace_id` and `span_id`, at the first level of the JSON | OpenTelemetry: https://opentelemetry.io/docs/specs/otel/compatibility/logging_trace_context/ |
| The levels, and that "error" means that something went wrong | OpenTelemetry, Logs Data Model: https://opentelemetry.io/docs/specs/otel/logs/data-model/ |
| Collecting only the data that is needed | OpenTelemetry, Handling sensitive data: https://opentelemetry.io/docs/security/handling-sensitive-data/ |
| One log with everything when the request ends, also when it fails | Stripe, Canonical log lines: https://stripe.com/blog/canonical-log-lines |
| Giving support the number of the request | Stripe, Request IDs: https://docs.stripe.com/api/request_ids. TYPO3 shows it to the visitor on its error page: https://docs.typo3.org/c/typo3/cms-core/main/en-us/Changelog/13.1/Feature-103441-RequestIdAsPublicVisibleErrorReferenceInErrorHandlersOutput.html |
| The answer of an endpoint that fails | RFC 9457, Problem Details: https://www.rfc-editor.org/rfc/rfc9457 |
| Writing to the standard output | The Twelve-Factor App, Logs: https://12factor.net/logs |
| The four signals, and that each urgent alert needs an action | Google, Site Reliability Engineering, chapter 6: https://sre.google/sre-book/monitoring-distributed-systems/ |
| A checklist, and not only an instruction | "Do AI Coding Agents Log Like Humans?" (2026), 4,550 pull requests: agents did not follow 67% of the requests about logs. https://arxiv.org/abs/2604.09409 |

**Decisions of KinsuLabs's Team,** not of a standard: the short reference of 8 characters, showing no number that is not saved, `debug`
in development and `info` in production, the same level in staging, 30 days, the prefix `security.`, and the values of the alerts.
