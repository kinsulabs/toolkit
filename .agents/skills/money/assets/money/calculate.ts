// Only for the backend. The frontend shows the results, and never calculates them.
import {
  CURRENCIES,
  powerOfTen,
  type Currency,
  type Money,
} from "./currencies";

/** `halfUp`: 2.5 is 3. `halfEven`: 2.5 is 2, and 3.5 is 4. */
export type Rounding = "halfUp" | "halfEven";

type Ratio = { numerator: bigint; denominator: bigint };

const ZERO = BigInt(0);
const ONE = BigInt(1);
const TWO = BigInt(2);
const DECIMAL_TEXT = /^(\d+)(?:\.(\d+))?$/;

export function addMoney(first: Money, ...others: Money[]): Money {
  const amount = others.reduce((sum, money) => {
    assertSameCurrency(first, money);
    return sum + money.amount;
  }, first.amount);
  return { amount, currency: first.currency };
}

export function subtractMoney(from: Money, money: Money): Money {
  assertSameCurrency(from, money);
  return { amount: from.amount - money.amount, currency: from.currency };
}

/** `factor` is a text, such as '3', '2.5', or the price of one unit. A `number` would lose precision. */
export function multiplyMoney(
  money: Money,
  factor: string,
  rounding: Rounding = "halfUp",
): Money {
  const { numerator, denominator } = toRatio(factor);
  return {
    ...money,
    amount: divide(money.amount * numerator, denominator, rounding),
  };
}

/** `percent` is a text: '19' is 19%, and '8.875' is 8.875%. */
export function percentOf(
  money: Money,
  percent: string,
  rounding: Rounding = "halfUp",
): Money {
  const { numerator, denominator } = toRatio(percent);
  return {
    ...money,
    amount: divide(
      money.amount * numerator,
      denominator * powerOfTen(2),
      rounding,
    ),
  };
}

/** Divides an amount without losing or creating a cent. The parts always add up to the total. */
export function splitMoney(money: Money, weights: readonly bigint[]): Money[] {
  const totalWeight = weights.reduce((sum, weight) => sum + weight, ZERO);
  if (totalWeight <= ZERO || weights.some((weight) => weight < ZERO)) {
    throw new Error(
      "The weights must be zero or more, and at least one must be positive",
    );
  }
  const sign = money.amount < ZERO ? -ONE : ONE;
  const total = money.amount * sign;
  const parts = weights.map((weight, index) => ({
    index,
    amount: (total * weight) / totalWeight,
    remainder: (total * weight) % totalWeight,
  }));
  const missing = Number(
    total - parts.reduce((sum, part) => sum + part.amount, ZERO),
  );
  const byRemainder = [...parts].sort(
    (a, b) => compare(b.remainder, a.remainder) || a.index - b.index,
  );
  const withOneMore = new Set(
    byRemainder.slice(0, missing).map((part) => part.index),
  );

  return parts.map(({ index, amount }) => ({
    ...money,
    amount: (withOneMore.has(index) ? amount + ONE : amount) * sign,
  }));
}

/** Separates the taxes from a price that already includes them. `base` plus `taxes` is always `total`. */
export function extractTaxes(
  total: Money,
  percents: readonly string[],
  rounding: Rounding = "halfUp",
): { base: Money; taxes: Money[] } {
  if (percents.length === 0) return { base: total, taxes: [] };
  const weights = toCommonDenominator(percents.map(toRatio));
  const allTaxes = weights.numerators.reduce(
    (sum, weight) => sum + weight,
    ZERO,
  );
  if (allTaxes === ZERO)
    return {
      base: total,
      taxes: percents.map(() => ({ ...total, amount: ZERO })),
    };

  const oneHundred = weights.denominator * powerOfTen(2);
  const base = {
    ...total,
    amount: divide(total.amount * oneHundred, oneHundred + allTaxes, rounding),
  };
  return {
    base,
    taxes: splitMoney(subtractMoney(total, base), weights.numerators),
  };
}

/** What is charged, in the units that people use, such as whole pesos in COP. Save the difference too. */
export function roundToCharge(
  total: Money,
  rounding: Rounding = "halfUp",
): { charged: Money; difference: Money } {
  const { decimals, shown } = CURRENCIES[total.currency];
  const step = powerOfTen(decimals - shown);
  const charged = {
    ...total,
    amount: divide(total.amount, step, rounding) * step,
  };
  return { charged, difference: subtractMoney(charged, total) };
}

/** `rate` is how much one unit of the first currency is worth in the other: '4035.27' from USD to COP. */
export function convertMoney(
  money: Money,
  to: Currency,
  rate: string,
  rounding: Rounding = "halfUp",
): Money {
  const { numerator, denominator } = toRatio(rate);
  const from = powerOfTen(CURRENCIES[money.currency].decimals);
  const target = powerOfTen(CURRENCIES[to].decimals);
  return {
    currency: to,
    amount: divide(
      money.amount * numerator * target,
      denominator * from,
      rounding,
    ),
  };
}

function assertSameCurrency(a: Money, b: Money): void {
  if (a.currency !== b.currency)
    throw new Error(`Cannot join ${a.currency} with ${b.currency}`);
}

function toRatio(text: string): Ratio {
  const match = DECIMAL_TEXT.exec(text);
  if (!match) throw new Error(`"${text}" is not a positive decimal number`);
  const fraction = match[2] ?? "";
  return {
    numerator: BigInt(`${match[1]}${fraction}`),
    denominator: powerOfTen(fraction.length),
  };
}

function toCommonDenominator(ratios: readonly Ratio[]): {
  numerators: bigint[];
  denominator: bigint;
} {
  const denominator = ratios.reduce(
    (max, ratio) => (ratio.denominator > max ? ratio.denominator : max),
    ONE,
  );
  const numerators = ratios.map(
    (ratio) => ratio.numerator * (denominator / ratio.denominator),
  );
  return { numerators, denominator };
}

function divide(
  numerator: bigint,
  denominator: bigint,
  rounding: Rounding,
): bigint {
  const sign = numerator < ZERO ? -ONE : ONE;
  const size = numerator * sign;
  const quotient = size / denominator;
  const twiceRemainder = (size % denominator) * TWO;
  const isHalf = twiceRemainder === denominator;
  const goesUp = isHalf
    ? rounding === "halfUp" || quotient % TWO === ONE
    : twiceRemainder > denominator;
  return (goesUp ? quotient + ONE : quotient) * sign;
}

function compare(a: bigint, b: bigint): number {
  if (a === b) return 0;
  return a > b ? 1 : -1;
}
