# Principles

They are questions to find a problem, not a list to complete. If a principle makes the code harder to
understand, do not apply it.

## SOLID
| Principle | Ask yourself | If the answer is yes |
|---|---|---|
| **S**, single responsibility | Would two different people ask to change this, for different reasons? | Divide it by reason, such as the calculation of the invoice and how it looks |
| **O**, open to extend, closed to modify | Does each new case force me to edit the same list of conditions in several places? | Put the cases in one place, such as a map from each case to its function |
| **L**, substitution | Does one version of this break what the others promise, such as throwing "not supported"? | It is not the same thing. Separate it |
| **I**, interface segregation | Does someone receive or implement parts that they do not use? | Ask only for what is used: `sendReceipt(email)`, not `sendReceipt(user)` |
| **D**, dependency inversion | Does a business rule know the details of a database, a payment service, or a framework? | Give it what it needs as a parameter, and keep the detail outside |

They also apply without classes: a module and a function have responsibilities and dependencies too.

<example>
Before, one function has three reasons to change:

```ts
async function checkout(cart: Cart) {
  const total = cart.items.reduce((sum, item) => sum + item.price * item.quantity, 0) * 1.19;
  await db.insert(orders).values({ total });
  await fetch('https://api.example.com/email', { method: 'POST', body: `Total: ${total}` });
}
```

After, the business rule can be read and checked alone, and each detail lives in its own place:

```ts
// Real amounts follow the `money` skill. Here, they are whole numbers in cents.
const TAX_PERCENT = 19;

export function calculateTotal(items: CartItem[]): number {
  const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  return subtotal + Math.round((subtotal * TAX_PERCENT) / 100);
}

async function checkout(cart: Cart) {
  const order = await saveOrder(calculateTotal(cart.items));
  await sendReceipt(order);
}
```
</example>

**When not to:** an interface with only one implementation, a class with only one method, or a layer that only calls
the next one add files and no value. Wait for the second real case. If the framework of the project asks for that
structure, follow the framework.

## When to create a function
The number of lines does not decide. A long function that does one thing, step by step, can stay complete, and a
short one can do too much.

| Create it when | Example |
|---|---|
| You have to study a piece to know what it does, and a name would say it | `canBeRefunded(order)`, in place of four conditions together |
| The same rule is in another place | The tax of the invoice and of the receipt |
| A calculation is mixed with reading or saving data | `calculateTotal(items)` outside `checkout` |
| You want to check that piece alone, with several cases | The price with a discount, without one, and with an expired one |
| Its parts would change for different reasons | The content of an email, and how it is sent |

| Leave it where it is when | Why |
|---|---|
| The only reason is to make another function shorter | The reader has to jump, and learns nothing new |
| The name only repeats the code, such as `setStatusToPaid()` for one line | A name helps when it says the reason, such as `closeInvoice()` |
| To understand one you must read the other, or they pass many variables to each other | They are one idea. Together they are easier to follow |
| It would need an option such as `isAdmin` to behave in two ways | They are two functions |

**The test:** read only the name and the parameters. If you know what it does without opening it, the function is good.

If it receives so many values that the order is easy to confuse, pass one object with names. If they have nothing to
do with each other, the function does several things.

## When to divide a file
What changes together stays together. Divide a file when:
- It has two groups of functions that do not use each other.
- Another place needs only one part of it.
- A part of a screen has its own purpose and its own state, such as a form inside a page.

Do not divide it only because it is long, or when every change would touch both files. If the only name that you find
is `utils` or `helpers`, you have not found its responsibility yet.

## DRY
DRY is about knowledge, not about lines that look alike.

| Situation | What to do |
|---|---|
| The same rule in two places: a tax, a limit, a permission, a validation | Join it now |
| Code that looks alike, but changes for different reasons | Leave it separate |
| Code that looks alike, and you are not sure | Wait for the third time |
| A shared function that receives more and more options for each caller | It was the wrong abstraction. Go back to separate code, and look again |

- Validate with the same definition on the screen and on the server, if they share a language. The server always
  validates too, as `security` says.
- Take the types from their source, such as the validation or the database, instead of writing them again.

## Simplicity
Over-engineering is code that is more generic than it has to be, or that does something nobody needs today. Before you
write, go down this list, and stop at the first answer that is enough:

1. **Does it have to exist?** If the plan does not ask for it, and nothing fails without it, do not write it.
2. **Does the project already do it?** Use it, in the same way.
3. **Does the language, the framework, or an installed library do it?** Use that.
4. **Do one or two lines solve it?** Write them in the place that needs them.
5. **Only then,** create a function, a file, or a layer, with the tables above. A new library is the last option.

| The task | Too much | Enough |
|---|---|---|
| Remove the repeated values of a list | A new library, or a class `ListCleaner` | `[...new Set(tags)]` |
| Show "No name" when the name is missing | A file of settings and a function with options | `name ?? 'No name'` |
| Send a receipt by email | A system of notifications for email, SMS, and push | `sendReceipt(email)` |
| Two kinds of discount | An engine of rules that can be configured | One `if`, or a map with the two cases |

**These are never too much:** what the plan or another skill asks, the validation of data from outside, the permissions, the errors that can really
happen, and the structure that the project or its framework already uses. A pattern stays when it solves a problem of today.

- Do not handle cases that cannot happen, such as a value that the types and the validation already guarantee.
- Do not make it short in a clever way. Between two simple versions, choose the one that is easier to read.
- Simple is not a patch. If the cause of an error is in another place, correct it there, also when it touches more files.
- If you think that the simple version will not be enough soon, write the simple one, and say it in one line. If the difference
  is big, ask in the plan. Easy to change is better than prepared for everything.
- Optimize only what you measured.

## Fail fast
| Do not | Do |
|---|---|
| `catch {}` or a `catch` that only writes a log and continues | Handle it, or let it reach the place that can |
| `const port = process.env.PORT ?? 3000`, when a missing value is a mistake | Check the variables when the application starts, and stop with the name of the one that is missing |
| Returning `null` or an empty list when the search failed | Throw, or return a result that says that it failed. Empty means that there is nothing |
| `throw new Error('Failed')` | Say what failed and with what, without secrets or personal data, and add `{ cause: error }` |

Failing fast is for the code. The person who uses the product sees a clear message, without internal
details, as `security` says.

## Sources
- https://blog.cleancoder.com/uncle-bob/2014/05/08/SingleReponsibilityPrinciple.html
- https://blog.cleancoder.com/uncle-bob/2020/10/18/Solid-Relevance.html
- https://www.martinfowler.com/bliki/FunctionLength.html
- https://github.com/johnousterhout/aposd-vs-clean-code
- https://google.github.io/styleguide/cppguide.html#Write_Short_Functions
- https://sandimetz.com/blog/2016/1/20/the-wrong-abstraction
- https://www.martinfowler.com/bliki/Yagni.html
- https://www.jamesshore.com/v2/blog/2005/fail-fast-is-online
- https://google.github.io/eng-practices/review/reviewer/looking-for.html: its definition of over-engineering
- https://arxiv.org/abs/2612.04613: agents write more code than the task needs. With a short instruction to make the smallest change,
  the extra size went down 40% on average, mostly in tests that nobody asked for, and the solved tasks stayed almost the same. Some models then did less
  than they had to, so here the plan always has to be complete. It only studied corrections of errors.
- https://arxiv.org/abs/2611.34875: most of the code that a patch did not need appeared while the agent corrected, not while it looked for
  the error.
