import { toLatinDigits } from "./digits"

/** Digits after the "IR" prefix of an Iranian IBAN (Sheba). */
export const SHEBA_DIGITS = 24

/** Raw input → Sheba digits (Latin, no "IR", max 24). Accepts pasted "IR06 0170 …". */
export function toShebaDigits(raw: string): string {
  return toLatinDigits(raw).replace(/\D/g, "").slice(0, SHEBA_DIGITS)
}

/** Standard IBAN display: "060170000000…" → "IR06 0170 0000 0…". Empty stays empty. */
export function formatSheba(digits: string): string {
  if (!digits) return ""
  return `IR${digits}`.replace(/(.{4})(?=.)/g, "$1 ")
}

/** Validates the 24 digits with the IBAN mod-97 checksum (country code IR). */
export function isValidSheba(digits: string): boolean {
  if (!/^\d{24}$/.test(digits)) return false
  // Move "IR" + check digits to the end; I = 18, R = 27.
  const rearranged = `${digits.slice(2)}1827${digits.slice(0, 2)}`
  let remainder = 0
  for (const char of rearranged) {
    remainder = (remainder * 10 + Number(char)) % 97
  }
  return remainder === 1
}
