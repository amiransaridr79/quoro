"use client"

import { toLatinDigits } from "@/lib/digits"
import { formatNumberFa, tomanToRial } from "@/lib/money"

import { useDigitsInput, type DigitsMask } from "./use-digits-input"

/** Max digits for a Toman amount (up to 999,999,999,999). */
const MAX_AMOUNT_DIGITS = 12

const TOMAN_MASK: DigitsMask = {
  toDigits: (raw) =>
    toLatinDigits(raw)
      .replace(/\D/g, "")
      .replace(/^0+/, "")
      .slice(0, MAX_AMOUNT_DIGITS),
  format: (digits) => (digits ? formatNumberFa(Number(digits)) : ""),
}

/**
 * Toman amount input: digits only, no leading zeros, shown as `۱۲۵٬۰۰۰`.
 * `amountRial` is ready to send to the API (Rial).
 */
export function useAmountInput(initialToman = "") {
  const input = useDigitsInput(TOMAN_MASK, initialToman)
  return { ...input, amountRial: tomanToRial(Number(input.digits || 0)) }
}
