const amount = new Intl.NumberFormat(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const compact = new Intl.NumberFormat(undefined, { notation: "compact", maximumFractionDigits: 1 });

export const formatAmount = (n: number) => amount.format(n);
export const formatCompact = (n: number) => compact.format(n);
export const formatRate = (n: number) => `${amount.format(n)}%`;

/**
 * Splits a 2-decimal number into the whole part (sign, digits, group and decimal separators)
 * and the decimal digits, using the viewer's locale: 1234.5 → ["1,234.", "50"].
 */
export function splitAmount(n: number): [whole: string, fraction: string] {
  const parts = amount.formatToParts(n);
  const fraction = parts.filter((p) => p.type === "fraction").map((p) => p.value).join("");
  const whole = parts.filter((p) => p.type !== "fraction").map((p) => p.value).join("");
  return [whole, fraction];
}

/** Mantine NumberInput reports a string while the text isn't a plain number yet ('' or '12.'). */
export function toNumber(v: number | string) {
  if (typeof v === "number") return v;
  const n = parseFloat(v.replace(/,/g, ""));
  return Number.isFinite(n) ? n : 0;
}
