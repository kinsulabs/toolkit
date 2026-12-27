# Showing and typing amounts

## The module
Copy `assets/money/` to the code. From then on, it belongs to the project.

| File | What it does | Where it is used |
|---|---|---|
| `currencies.ts` | The decimals of each currency, and the types | Everywhere |
| `format.ts` | Shows an amount: `formatMoney`, and `formatMoneyShort` | Screens, emails, and PDF files |
| `parse.ts` | Reads what a person typed: `parseMoney` | Forms, and again in the server |
| `json.ts` | Sends and receives an amount | API |
| `calculate.ts` | Calculates. `index.ts` does not export it on purpose | Only the backend |

1. Leave in `currencies.ts` only the currencies of the product. To add one, check its decimals in ISO 4217.
2. Put it where the project keeps its shared code, such as `src/lib/money/`. With a separate backend, use the same place as
   the shared schemas. If there is none, propose one in the plan. Do not keep two copies that can become different.
3. If TypeScript asks for the extension in the imports, as in a backend with ES modules, write `./currencies.js` and the others.
4. In another language, keep the same division and the same rules, with its own exact type.
5. If the project uses `next-intl`, keep it for the texts. Amounts always use this module.

## How it looks
| Amount | Format | Result |
|---|---|---|
| 1,250,000 COP | `es-CO` | `$ 1.250.000` |
| 1,250,000 COP | `es-MX` | `$1,250,000` |
| 1,250.50 USD, with `showCode` | `es-CO` | `USD 1.250,50` |
| 1,250,000,000 COP, short | `es-CO` | `$ 1.250 millones` |

- **With several currencies, show the code.** `$` can be COP, MXN, CLP, ARS, or USD.
- **The module never hides cents that exist.** A tax of 798,319.33 pesos is shown with its cents, although a price in COP has
  none.
- **The short form is approximate.** Use it in charts and summaries, with the complete amount near it or when the person
  touches it. Never in a price, a payment, or an invoice.
- In English, "billion" is one thousand millions. In Spanish, "billón" is one million millions. Do not translate one as the
  other.
- In tables, align the amounts to the right, with digits of the same width (`font-variant-numeric: tabular-nums`).
- A negative amount has its sign. Do not use only the color.
- Leave space for long amounts, and try the screen with `$ 1.250.000.000`. Never cut an amount with "…".

## What the user can choose
| Option | Whose | What it changes |
|---|---|---|
| Format | Each user | Only how amounts look. It is `format_locale` in the table of preferences of `database` |
| Main currency | The company, or the user in a personal product | Only new records |
| See in another currency, optional | Each user | Shows an approximate amount next to the real one: `≈ USD 310` |

- **Format:** detect it at sign up with the language and the country of the browser, save it, and let the user change it in
  the settings. Show examples to choose, `1.250.000,50` or `1,250,000.50`, not codes such as `es-CO`.
- Use the saved format in the server and in the browser. If each one detects its own, the text changes when the page loads.
- It is not the same as the language: someone can read in English and prefer `1.250.000,50`.
- **Main currency:** what exists keeps its own. Never change only the symbol, because 1,250,000 pesos would become
  1,250,000 dollars. Before the change, show what will not be converted, such as the prices, and ask the user to
  review them.
- **See in another currency:** only if the product needs it. The backend converts, as `calculations.md` says. Always show the
  real amount too, with `≈` and the date of the rate next to the approximate one. Save the choice as `display_currency` in
  the same table.
- **Never in the screen where the person accepts a payment or a change of plan.** There, show only the exact amount that will
  be charged, as `payments` says.

## Fields where a person types an amount
1. Use `<input type="text" inputmode="decimal">`, or `numeric` for a currency without decimals. Do not use
   `type="number"`: it does not accept the separators of thousands.
2. Show the currency next to the field, outside what the person types.
3. Read the text with `parseMoney` and the format of the user. If it returns `null`, say how to write it, with an example.
   Keep what they typed.
4. Give the format when they leave the field, not at each key, because the cursor jumps.
5. The server validates it again, with a minimum and a maximum of the product.
6. Never use `parseFloat` or `Number`. `parseFloat("1.250.000")` is `1.25`.

If a file of another program brings amounts, such as a CSV, ask or detect which separators it uses before reading it, and show
some rows to the user to confirm.

## A rule for ESLint
With the configuration of `code-quality`, propose adding this to the `eslint.config.mjs` of the project, with a yes. Write the
path of your module:
```js
{
  files: ["src/**/*.{ts,tsx}"],
  ignores: ["src/lib/money/**"],
  rules: {
    "no-restricted-syntax": [
      "error",
      {
        selector: "Property[key.name='style'][value.value='currency']",
        message: "Use formatMoney.",
      },
    ],
  },
},
```
If the project already uses `no-restricted-syntax`, add only the selector, because a second rule replaces the first.

Official pages:
- https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/NumberFormat/NumberFormat
- https://www.rae.es/dpd/billón
- https://technology.blog.gov.uk/2020/02/24/why-the-gov-uk-design-system-team-changed-the-input-type-for-numbers/
