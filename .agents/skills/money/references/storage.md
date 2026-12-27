# Saving and sending amounts

## Database
| What | Type | Example |
|---|---|---|
| An amount | `bigint`, in the smallest unit | `total_amount` = `125000000` |
| Its currency | `char(3)`, with the ISO 4217 code | `currency` = `COP` |
| A price smaller than one cent, such as for each use | `numeric`, and a name that says it | `unit_price_decimal` = `0.0004` |
| A percentage or an exchange rate | `numeric` | `rate` = `19.0000` |

```sql
CREATE TABLE products (
  id           uuid PRIMARY KEY,
  name         text NOT NULL,
  price_amount bigint NOT NULL CHECK (price_amount >= 0),
  currency     char(3) NOT NULL CHECK (currency IN ('COP', 'USD')),
  created_at   timestamptz NOT NULL DEFAULT now()
);
COMMENT ON COLUMN products.price_amount IS 'Smallest unit of the currency: 125000000 COP is 1,250,000 pesos';
```

- **Not `integer`.** Its limit in COP is only 21,474,836 pesos.
- **Not the type `money` of PostgreSQL.** Its decimals depend on the configuration of the server.
- **Write the comment** in each column. Someone who opens the table must understand why the number looks so big.
- One currency for each record is enough. If all its amounts share it, do not repeat it for each field.
- Amounts are positive, and the type of the record says if the money enters or leaves. Use a negative one only where it is
  natural, such as the difference of a rounding.
- A price for each use is multiplied by the quantity first, and the result is rounded to a normal amount.
- To read a table by hand, divide: `SELECT price_amount / 100.0 FROM products WHERE currency = 'COP';`. Do not save the
  result.

## Code
In TypeScript, use `bigint`. In Drizzle: `bigint('price_amount', { mode: 'bigint' })`.

| Place | Problem | What to do |
|---|---|---|
| JavaScript `number` | `19.99 * 100` is `1998.9999999999998` | Never multiply to convert. Read texts with `parseMoney` |
| JSON | `JSON.stringify` fails with a `bigint` | `moneyToJson` and `moneyFromJson`. The amount travels as a text |
| `supabase-js`, and SQL functions that build JSON | The number arrives as a `number`. Over 9,007,199,254,740,991 it changes | Ask for the column as text: `price_amount::text` |
| Relations of some versions of Drizzle | They pass through JSON, so they can have the same problem | Try one amount over that limit, or ask for it as text |

Always send the amount and the currency together: `{ "amount": "125000000", "currency": "COP" }`.

## Payment providers
Each provider expects its own format. Convert only in the piece of code that talks to it, never in the rest of the product.

| Provider | COP | CLP and PYG |
|---|---|---|
| Stripe | In cents | Complete unit, without decimals |
| Wompi | In cents | Not used |
| Polar | Check its page, and if it charges in that currency | Check its page |
| Mercado Pago | Normal amount, such as `95000` | Check its page |

- Read the official page of the provider before connecting it. Some currencies have exceptions. In Stripe, ISK and UGX have
  no decimals, but are sent as if they had two.
- Providers have minimum and maximum amounts for each currency. Check them if the product sells very cheap or very
  expensive things.
- If the provider calculates an amount, such as a tax, save what it answers. Do not calculate it again apart.
- Try one real amount in the test mode, and compare it with the panel of the provider. An error here charges 100 times
  more or 100 times less.

Official pages:
- https://www.iso.org/iso-4217-currency-codes.html
- https://www.postgresql.org/docs/current/datatype-money.html
- https://www.postgresql.org/docs/current/datatype-numeric.html
- https://docs.stripe.com/currencies
- https://docs.wompi.co/en/docs/colombia/widget-checkout-web/
