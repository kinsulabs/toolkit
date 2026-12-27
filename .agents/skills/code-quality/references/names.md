# Names

## Other languages
Each language has its own style, and its tools expect it. Never bring the one of JavaScript.

| Language | Classes and types | Functions and variables | Constants | Linter and formatter to propose |
|---|---|---|---|---|
| Python | `PascalCase` | `snake_case` | `UPPER_CASE` | Ruff |
| Java | `PascalCase` | `camelCase` | `UPPER_CASE` | Checkstyle, google-java-format |
| C# | `PascalCase` | Methods in `PascalCase`, local variables and parameters in `camelCase` | `PascalCase` | The analyzers of .NET, `dotnet format` |
| Go | `PascalCase` if other packages use it, `camelCase` if not | The same | The same | `go vet`, `gofmt` |
| Rust | `PascalCase` | `snake_case` | `UPPER_CASE` | Clippy, rustfmt |
| PHP | `PascalCase` | Methods in `camelCase`. Variables, as the project does | `UPPER_CASE` | PHPStan, PHP-CS-Fixer |

For another language, search its official style guide. If the project already uses another style, follow the project.

## Files and folders
1. The framework decides first: `page.tsx` and `layout.tsx` in Next.js, `users.controller.ts` in NestJS.
2. Then, what the project already does.
3. If there is nothing yet, use `kebab-case`: `invoice-total.ts`. Windows and macOS usually treat `Invoice.ts` and
   `invoice.ts` as the same file and Linux does not, so capital letters can break the project only in production.

Do not create a file with the name `utils`, `helpers`, or `common` for everything. Name it for its topic: `dates.ts`.

## Better names
| Instead of | Write | Why |
|---|---|---|
| `data`, `info`, `item2`, `temp` | `invoice`, `overdueInvoices` | It says what it holds |
| `getUser()` that also creates it | `findOrCreateUser()` | It says everything it does |
| `flag`, `status` for a yes or no | `isPaid`, `hasAccess`, `canEdit` | The condition can be read as a sentence |
| `timeout = 30` | `timeoutSeconds = 30` | The unit avoids mistakes |
| `isNotActive` | `isActive` | Two negatives together are hard to read |
| `loadHTTPURL`, `customerID` | `loadHttpUrl`, `customerId` | Acronyms are written as words. Go is an exception: `customerID` |

- Use the same word for the same thing in the whole project. Do not mix `client`, `customer`, and `buyer`.
- A short name is fine in a very small space, such as `i` in a loop.
- Do not rename existing code while you do another task. The `language` skill explains it.

## Sources
- https://google.github.io/styleguide/tsguide.html
- https://peps.python.org/pep-0008/
- https://google.github.io/styleguide/javaguide.html
- https://learn.microsoft.com/dotnet/csharp/fundamentals/coding-style/identifier-names
- https://go.dev/doc/effective_go
- https://rust-lang.github.io/api-guidelines/naming.html
- https://www.php-fig.org/psr/psr-1/
