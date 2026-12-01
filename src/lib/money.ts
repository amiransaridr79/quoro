// Amounts are stored and sent as Rial (IRR); users see and type Toman (÷10).
export const RIAL_PER_TOMAN = 10

const faNumber = new Intl.NumberFormat("fa-IR")

/** Rial → Toman (whole tomans). */
export function rialToToman(rial: number): number {
  return Math.trunc(rial / RIAL_PER_TOMAN)
}

/** Toman → Rial. */
export function tomanToRial(toman: number): number {
  return toman * RIAL_PER_TOMAN
}

/** Formats a number with Persian digits and thousands separators: 1250000 → "۱٬۲۵۰٬۰۰۰". */
export function formatNumberFa(value: number): string {
  return faNumber.format(value)
}

/** Formats a Rial amount for display in Toman: 12500000 → "۱٬۲۵۰٬۰۰۰ تومان". */
export function formatToman(rial: number): string {
  return `${formatNumberFa(rialToToman(rial))} تومان`
}
