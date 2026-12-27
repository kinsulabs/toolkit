import { CURRENCIES, powerOfTen, type Money } from "./currencies";

type DecimalText = `${number}`;

export type MoneyFormat = {
  /** The format that the user chose, such as `es-CO`. It is not always the language of the texts. */
  locale: string;
  /** Shows `USD` in place of `$`. Turn it on if the product uses more than one currency. */
  showCode?: boolean;
};

const ZERO = BigInt(0);
const ONE_MILLION_DECIMALS = 6;

function toDecimalText(amount: bigint, decimals: number): DecimalText {
  const sign = amount < ZERO ? "-" : "";
  const digits = (amount < ZERO ? -amount : amount)
    .toString()
    .padStart(decimals + 1, "0");
  const whole = digits.slice(0, digits.length - decimals);
  const fraction = digits.slice(digits.length - decimals);
  return (
    fraction ? `${sign}${whole}.${fraction}` : `${sign}${whole}`
  ) as DecimalText;
}

function currencyOptions(
  { currency }: Money,
  showCode: boolean,
): Intl.NumberFormatOptions {
  return {
    style: "currency",
    currency,
    currencyDisplay: showCode ? "code" : "narrowSymbol",
    useGrouping: "always",
  };
}

/** The complete amount. It never hides cents that exist, also in a currency that does not use them daily. */
export function formatMoney(
  money: Money,
  { locale, showCode = false }: MoneyFormat,
): string {
  const { decimals, shown } = CURRENCIES[money.currency];
  const hasHiddenCents = money.amount % powerOfTen(decimals - shown) !== ZERO;
  const digits = hasHiddenCents ? decimals : shown;
  return new Intl.NumberFormat(locale, {
    ...currencyOptions(money, showCode),
    // Always fixed: the default decimals of a currency change between browsers and servers.
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  }).format(toDecimalText(money.amount, decimals));
}

/** Only for charts and summaries. It is approximate, so never use it for a price or a payment. */
export function formatMoneyShort(
  money: Money,
  { locale, showCode = false }: MoneyFormat,
): string {
  const { decimals } = CURRENCIES[money.currency];
  const oneMillion = powerOfTen(decimals + ONE_MILLION_DECIMALS);
  const size = money.amount < ZERO ? -money.amount : money.amount;
  if (size < oneMillion) return formatMoney(money, { locale, showCode });

  const options = {
    ...currencyOptions(money, showCode),
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  };
  if (!locale.startsWith("es")) {
    const text = toDecimalText(money.amount, decimals);
    return new Intl.NumberFormat(locale, {
      ...options,
      notation: "compact",
    }).format(text);
  }
  // In Spanish, the short "B" means a million millions, and people read it as the "B" of English.
  const millions = toDecimalText(money.amount, decimals + ONE_MILLION_DECIMALS);
  const parts = new Intl.NumberFormat(locale, options).formatToParts(millions);
  const isDigits = ({ type }: Intl.NumberFormatPart) =>
    type === "integer" || type === "fraction";
  const join = (some: Intl.NumberFormatPart[]) =>
    some.map(({ value }) => value).join("");
  // The word follows the rounded number that people see: 1.000.001 is shown as "1 millón".
  const unit = join(parts.filter(isDigits)) === "1" ? "millón" : "millones";
  // The word goes after the number, also where the symbol is last: "1 millón €".
  const end = parts.map(isDigits).lastIndexOf(true) + 1;
  return `${join(parts.slice(0, end))} ${unit}${join(parts.slice(end))}`;
}
