"use client"

import { toPersianDigits } from "@/lib/digits"
import { formatIranMobile, toMobileDigits } from "@/lib/phone"

import { useDigitsInput, type DigitsMask } from "./use-digits-input"

const MOBILE_MASK: DigitsMask = {
  toDigits: toMobileDigits,
  format: (digits) => toPersianDigits(formatIranMobile(digits)),
}

/**
 * Mobile-number input: digits only, max 11, auto leading 0,
 * shown in Persian digits as `۰۹۱۲ ۳۴۵ ۶۷۸۹`. `digits` is e.g. "09123456789".
 */
export function useMobileInput(initialValue = "") {
  return useDigitsInput(MOBILE_MASK, initialValue)
}
