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
- Do not build for a future that nobody asked for. Easy to change is better than prepared for everything.
- Prefer the clear version to the short or clever one. Optimize only what you measured.
- Before you add a library, check if the language, the framework, or an installed library already does it.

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
- https://google.github.io/eng-practices/review/reviewer/looking-for.html
