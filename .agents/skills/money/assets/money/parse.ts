import { CURRENCIES, type Currency, type Money } from "./currencies";

const MAX_WHOLE_DIGITS = 15;

function separatorsOf(locale: string): { group: string; decimal: string } {
  const parts = new Intl.NumberFormat(locale, {
    useGrouping: "always",
  }).formatToParts(1234567.5);
  const find = (type: string) =>
    normalizeSpaces(parts.find((part) => part.type === type)?.value ?? "");
  return { group: find("group"), decimal: find("decimal") };
}

function normalizeSpaces(text: string): string {
  return text.replace(/\s/g, " ");
}

/**
 * Reads what a person typed, with the separators of their format.
 * Returns `null` if it is not clear. Never guess: ask the person to correct it.
 */
export function parseMoney(
  text: string,
  currency: Currency,
  locale: string,
): Money | null {
  const { group, decimal } = separatorsOf(locale);
  const { decimals } = CURRENCIES[currency];
  const typed = normalizeSpaces(text)
    .trim()
    .replace(/^\p{Sc}\s*/u, "");

  const [whole = "", fraction, ...rest] = typed.split(decimal);
  if (rest.length > 0) return null;
  if (
    fraction !== undefined &&
    (!/^\d+$/.test(fraction) || fraction.length > decimals)
  )
    return null;

  const digits = whole.split(group).join("");
  if (!/^\d+$/.test(digits) || digits.length > MAX_WHOLE_DIGITS) return null;
  if (digits !== whole && whole !== groupedText(digits, locale)) return null;

  return {
    amount: BigInt(digits + (fraction ?? "").padEnd(decimals, "0")),
    currency,
  };
}

function groupedText(digits: string, locale: string): string {
  return normalizeSpaces(
    new Intl.NumberFormat(locale, { useGrouping: "always" }).format(
      BigInt(digits),
    ),
  );
}
