// The only place that knows the decimals of each currency. Source of `decimals`: ISO 4217.
// `shown` is how many decimals people use every day. Add here the currencies that your product needs.
export const CURRENCIES = {
  ARS: { decimals: 2, shown: 2 },
  BOB: { decimals: 2, shown: 2 },
  BRL: { decimals: 2, shown: 2 },
  CAD: { decimals: 2, shown: 2 },
  CLP: { decimals: 0, shown: 0 },
  COP: { decimals: 2, shown: 0 },
  CRC: { decimals: 2, shown: 2 },
  DOP: { decimals: 2, shown: 2 },
  EUR: { decimals: 2, shown: 2 },
  GBP: { decimals: 2, shown: 2 },
  GTQ: { decimals: 2, shown: 2 },
  MXN: { decimals: 2, shown: 2 },
  PEN: { decimals: 2, shown: 2 },
  PYG: { decimals: 0, shown: 0 },
  USD: { decimals: 2, shown: 2 },
  UYU: { decimals: 2, shown: 2 },
} as const;

export type Currency = keyof typeof CURRENCIES;

/** `amount` is a whole number in the smallest unit of the currency: 125050 is 1,250.50 USD. */
export type Money = { readonly amount: bigint; readonly currency: Currency };

export function isCurrency(value: string): value is Currency {
  return Object.hasOwn(CURRENCIES, value);
}

export function powerOfTen(exponent: number): bigint {
  return BigInt(`1${"0".repeat(exponent)}`);
}
