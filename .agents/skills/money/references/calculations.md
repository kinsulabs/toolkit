# Calculating

Everything on this page happens in the backend, with `calculate.ts`. Percentages, quantities, and rates are texts, such as
`'19'` or `'8.875'`. A `number` would bring its mistakes with it.

## Rounding
| Case | Rule |
|---|---|
| When | Once, at the end of each line. Never in the middle of a calculation |
| How | Half goes up: 2.5 is 3. The invoice rules of the country win: the annex of the DIAN, in Colombia, uses `halfEven`, where 2.5 is 2 and 3.5 is 4 |
| The total | The sum of the lines that were already rounded. Do not calculate it again apart |
| What is charged | `roundToCharge`. In COP it goes to whole pesos |

Rounding each line, or only the total, gives different results. With three products of 3.33 USD and a tax of 8.25%, the tax is
0.81 by line and 0.82 on the total. So choose one way for the complete product, and write it in `docs/DECISIONS.md`.

**In COP:** a total of 1,234,567.50 is charged as 1,234,568, and the difference of 0.50 is saved in `rounding_amount`. The lines
and the taxes do not change.

## Dividing
`splitMoney` gives each part its share, and then hands out the cents that are left, one by one, to the parts with the largest
remainder. 100,000 pesos in three whole parts are 33,334, 33,333, and 33,333.

Use it for installments, for people who share a payment, for commissions, and for a discount over several products.

## Discounts
1. Calculate the discount over the price, and round it.
2. If it is for the complete order, divide it between its lines with `splitMoney`, using the amount of each line as its weight.
   Each line needs its own part, because the products can have different taxes, and one can be returned.
3. Calculate the taxes after the discount, unless the rules of the country say another thing.
4. A total never goes below zero.

## Order of a sale
Price × quantity → discount of the line → its part of the discount of the order → taxes of the line → sum of the lines →
`roundToCharge`.

Save each step that the invoice or a refund will need. Do not save only the final total.

## Refunds
- Use the amounts that were saved. Do not calculate them with the prices or the taxes of today.
- For a part of the order, return the total of its line. For a part of one line, use `splitMoney` over it.
- The sum of the refunds can never be more than what was paid. Check it in the same transaction that saves the refund.

## Converting
1. Take the rate from a known source. Never write one in the code, and never ask an AI model for it.
2. Save with the operation: the original amount and currency, the converted ones, the rate, its source, and its date.
3. Convert once, from the original amount. Converting there and back does not return the same number.
4. An old record keeps its rate. Reports use the saved one, or say clearly that they use the rate of today.
5. If the rate is too old for the product, do not show a price with it. Agree with the user how old it can be.

Official pages:
- https://martinfowler.com/eaaCatalog/money.html
- https://eur-lex.europa.eu/EN/legal-content/summary/legal-certainty-conversion-rates-and-rounding-rules.html
- https://www.dian.gov.co/impuestos/factura-electronica/Documents/Anexo-Tecnico-Factura-Electronica-de-Venta-vr-1-9.pdf
