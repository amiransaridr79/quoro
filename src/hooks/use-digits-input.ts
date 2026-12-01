"use client"

import * as React from "react"

import { toLatinDigits } from "@/lib/digits"

/** How a numeric field cleans raw input and displays it. Define masks at module level (stable). */
export type DigitsMask = {
  /** Raw input (any script, any chars) → Latin digits to store. */
  toDigits: (raw: string) => string
  /** Stored digits → text shown in the field (may add spaces/separators/Persian digits). */
  format: (digits: string) => string
}

/** Number of digits (any script) in a string. */
function countDigits(value: string): number {
  return toLatinDigits(value).replace(/\D/g, "").length
}

/** Index in `formatted` right after its `digitCount`-th digit. */
function caretAfterDigits(formatted: string, digitCount: number): number {
  if (digitCount <= 0) return 0
  let seen = 0
  for (let index = 0; index < formatted.length; index++) {
    if (/\d/.test(toLatinDigits(formatted[index]))) seen++
    if (seen === digitCount) return index + 1
  }
  return formatted.length
}

/**
 * Controlled, masked numeric input. Accepts Persian/Arabic/Latin digits, ignores
 * everything else, reformats on each change and keeps the caret in place.
 * Spread `inputProps` on the input; `digits` holds the clean Latin value.
 */
export function useDigitsInput(mask: DigitsMask, initialValue = "") {
  const [digits, setRawDigits] = React.useState(() =>
    mask.toDigits(initialValue)
  )
  // Re-render even when digits are unchanged (e.g. a letter typed) so the caret is restored.
  const [, forceRender] = React.useReducer((count: number) => count + 1, 0)
  // Caret to restore after React writes the reformatted value (which moves it to the end).
  const pendingCaret = React.useRef<{
    input: HTMLInputElement
    position: number
  } | null>(null)

  React.useLayoutEffect(() => {
    const pending = pendingCaret.current
    if (!pending) return
    pendingCaret.current = null
    if (document.activeElement === pending.input) {
      pending.input.setSelectionRange(pending.position, pending.position)
    }
  })

  function onChange(event: React.ChangeEvent<HTMLInputElement>) {
    const input = event.currentTarget
    const raw = input.value
    const caret = input.selectionStart ?? raw.length
    const next = mask.toDigits(raw)
    // Shift for digits the mask added/removed (e.g. auto leading 0), so the caret follows the typed digit.
    const shift = next.length - countDigits(raw)
    const digitsBeforeCaret = Math.min(
      next.length,
      Math.max(0, countDigits(raw.slice(0, caret)) + shift)
    )
    pendingCaret.current = {
      input,
      position: caretAfterDigits(mask.format(next), digitsBeforeCaret),
    }
    setRawDigits(next)
    forceRender()
  }

  /** Sets the value programmatically (e.g. a preset amount); runs it through the mask. */
  const setDigits = React.useCallback(
    (value: string) => setRawDigits(mask.toDigits(value)),
    [mask]
  )

  return {
    digits,
    setDigits,
    inputProps: { value: mask.format(digits), onChange },
  }
}
