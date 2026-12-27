import { isCurrency, type Money } from "./currencies";

/** How money travels in JSON. The amount is a text, because JSON cannot carry a `bigint`. */
export type MoneyJson = { amount: string; currency: string };

const WHOLE_NUMBER = /^-?\d{1,18}$/;

export function moneyToJson({ amount, currency }: Money): MoneyJson {
  return { amount: amount.toString(), currency };
}

export function moneyFromJson({ amount, currency }: MoneyJson): Money {
  if (!WHOLE_NUMBER.test(amount))
    throw new Error("The amount is not a whole number");
  if (!isCurrency(currency)) throw new Error("The currency is not supported");
  return { amount: BigInt(amount), currency };
}
