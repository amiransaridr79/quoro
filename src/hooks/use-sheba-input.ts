"use client"

import { formatSheba, toShebaDigits } from "@/lib/sheba"

import { useDigitsInput, type DigitsMask } from "./use-digits-input"

const SHEBA_MASK: DigitsMask = { toDigits: toShebaDigits, format: formatSheba }

/** Sheba (IBAN) input shown as `IR06 0170 …` (Latin digits — it's a code); `digits` = the 24 digits. */
export function useShebaInput(initialValue = "") {
  return useDigitsInput(SHEBA_MASK, initialValue)
}
