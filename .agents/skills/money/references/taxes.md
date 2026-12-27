# Taxes

**You do not decide which tax applies, or its percentage.** Ask, research the current rule of each country of `PROJECT.md`, show
the source, and recommend confirming it with an accountant before selling. The table below is a starting point of December
2026, not legal advice.

## Does the price include the tax?
| The product sells to | Show |
|---|---|
| People | The final price, with the tax included: `$ 119.000` |
| Companies | The price, the tax, and the total before paying: `$ 100.000 + IVA = $ 119.000` |
| Both | The final price to people. To a company that signed in, the three amounts |
| People in the United States or Canada | The tax apart, as is usual there, and the total before paying |

| Country | What was found |
|---|---|
| Mexico | The final consumer must see the total, with taxes (LFPC, article 7 Bis) |
| Colombia | Advertising shows the total price, with taxes. If two prices appear, the person pays the lower one |
| Argentina | The final price, and next to it, smaller, the price without national taxes |
| Others | Not reviewed. Research it |

- Show one price for each thing. The total must never grow in the last step without a reason that the person already saw.
- **Stripe** can choose by currency: apart in USD and CAD, and included in the others. If the product charges dollars in Latin
  America, configure it by hand. After it is saved in a price, it cannot change: another price must be created.

## How to save them
```sql
CREATE TABLE tax_rates (
  id         uuid PRIMARY KEY,
  country    char(2) NOT NULL,
  name       text NOT NULL,
  kind       text NOT NULL CHECK (kind IN ('taxed', 'zero_rate', 'exempt', 'excluded')),
  percent    numeric(7, 4) NOT NULL CHECK (percent >= 0 AND percent <= 100),
  valid_from date NOT NULL,
  valid_to   date CHECK (valid_to > valid_from),
  created_at timestamptz NOT NULL DEFAULT now(),
  CHECK (kind = 'taxed' OR percent = 0)
);

CREATE TABLE invoice_line_taxes (
  invoice_line_id uuid NOT NULL REFERENCES invoice_lines (id) ON DELETE RESTRICT,
  tax_rate_id     uuid NOT NULL REFERENCES tax_rates (id) ON DELETE RESTRICT,
  name            text NOT NULL,
  kind            text NOT NULL,
  percent         numeric(7, 4) NOT NULL,
  base_amount     bigint NOT NULL,
  tax_amount      bigint NOT NULL,
  created_at      timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (invoice_line_id, tax_rate_id)
);
CREATE INDEX ON invoice_line_taxes (tax_rate_id);
```
- **The percentages live in the table,** never in the code. When one changes, close it with `valid_to`, and add another.
  `valid_to` is the first day that it no longer applies. `effective-dates` says what happens to the records that already exist.
- **The line copies the name, the kind, and the percentage.** An old invoice never changes, even if the table does.
- **Zero is not always the same.** In Colombia, an exempt product has a rate of 0%, and an excluded one is outside the tax. Both
  charge zero, but they are reported in different ways. Save which one it is, and keep only the kinds that the country uses.
- A line can have more than one tax. That is why they have their own table.
- If the product does not issue invoices yet, ask before creating these tables. Do not build them only in case.

## How to calculate them
| The price | Function | Result |
|---|---|---|
| Does not include the tax | `percentOf(base, '19')`, once for each tax | 100,000 and 19,000 |
| Includes it | `extractTaxes(total, ['19'])` | From 119,000: 100,000 and 19,000 |

- With the tax included, the tax is what is left after the base. This way, the two always add up to the price that the person
  saw.
- This is for taxes over the same base. If one tax is calculated over another one, stop and ask for the official formula.
- Withholdings (`retenciones`) are not taxes of the price. They change what is received, not the total of the sale. Ask the
  accountant.
- If the provider of payments or of invoices calculates the tax, save its result.

**Electronic invoices** are sent through an authorized provider or the official system of each country. Do not invent the format.
Read its decimals, its rounding, and its accepted difference before you connect it.

Official pages, and one guide of a specialist:
- https://siemprealdia.co/colombia/impuestos/bienes-gravados-exentos-y-excluidos-de-iva/
- https://docs.stripe.com/tax/products-prices-tax-codes-tax-behavior
- https://www.diputados.gob.mx/LeyesBiblio/ref/lfpc.htm
- https://sedeelectronica.sic.gov.co/temas/proteccion-al-consumidor/derechos-y-deberes/inconvenientes-precio
- https://www.boletinoficial.gob.ar/detalleAviso/primera/319787/20250117
