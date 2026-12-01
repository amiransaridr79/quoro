import { toLatinDigits } from "./digits"

const IRAN_MOBILE = /^09\d{9}$/
export const MOBILE_LENGTH = 11
// Full number pasted/autofilled with country code: +98 / 0098 / 98 followed by 9XXXXXXXXX.
const COUNTRY_CODE = /^(?:0098|98)(?=9\d{9}$)/

/**
 * Turns raw user input into mobile digits as the user types:
 * Latin digits only, country code → leading 0, missing leading 0 added, max 11 digits.
 * Example: "۹۱۲ ۳۴۵" → "0912345", "+98 912 345 6789" → "09123456789".
 */
export function toMobileDigits(raw: string): string {
  const digits = toLatinDigits(raw).replace(/\D/g, "").replace(COUNTRY_CODE, "")
  if (!digits) return ""
  const withZero = digits.startsWith("0") ? digits : `0${digits}`
  return withZero.slice(0, MOBILE_LENGTH)
}

/** Returns the mobile as `09XXXXXXXXX`, or null when the input is not a valid Iranian mobile. */
export function normalizeIranMobile(input: string): string | null {
  const mobile = toMobileDigits(input)
  return IRAN_MOBILE.test(mobile) ? mobile : null
}

/** Groups mobile digits as `0912 345 6789`; works on partial input too ("09123" → "0912 3"). */
export function formatIranMobile(digits: string): string {
  return [
    digits.slice(0, 4),
    digits.slice(4, 7),
    digits.slice(7, MOBILE_LENGTH),
  ]
    .filter(Boolean)
    .join(" ")
}
