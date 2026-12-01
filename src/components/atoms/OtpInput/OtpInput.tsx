"use client"

import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"

import {
  InputOTP,
  InputOTPGroup,
  InputOTPSlot,
} from "@/components/ui/input-otp"
import { toLatinDigits } from "@/lib/digits"

// Accept Latin, Persian and Arabic-Indic digits (mobile keyboards differ).
const DIGITS_PATTERN = "^[0-9۰-۹٠-٩]*$"

const slotVariants = cva("font-medium", {
  variants: {
    size: {
      sm: "size-9 text-base",
      default: "size-11 text-lg",
      lg: "size-12 text-xl",
    },
  },
  defaultVariants: { size: "default" },
})

export type OtpInputSize = NonNullable<
  VariantProps<typeof slotVariants>["size"]
>

export type OtpInputProps = {
  value: string
  /** Receives the code with Latin digits only. */
  onChange: (value: string) => void
  /** Fires once all slots are filled. */
  onComplete?: (value: string) => void
  length?: number
  size?: OtpInputSize
  invalid?: boolean
  disabled?: boolean
  autoFocus?: boolean
  id?: string
  "aria-label"?: string
  "aria-describedby"?: string
}

/** Numeric one-time-code input. Always LTR (codes read left to right), SMS autofill enabled. */
function OtpInput({
  value,
  onChange,
  onComplete,
  length = 6,
  size = "default",
  invalid = false,
  disabled = false,
  autoFocus = false,
  ...aria
}: OtpInputProps) {
  const slots = Array.from({ length }, (_, index) => index)

  return (
    // RTL fix: digits of a code are always entered and read left to right.
    <div dir="ltr" className="flex justify-center">
      <InputOTP
        maxLength={length}
        value={value}
        onChange={(next) => onChange(toLatinDigits(next))}
        onComplete={(next: string) => onComplete?.(toLatinDigits(next))}
        pattern={DIGITS_PATTERN}
        inputMode="numeric"
        autoComplete="one-time-code"
        disabled={disabled}
        autoFocus={autoFocus}
        aria-invalid={invalid || undefined}
        {...aria}
      >
        <InputOTPGroup className="gap-2">
          {slots.map((index) => (
            <InputOTPSlot
              key={index}
              index={index}
              aria-invalid={invalid || undefined}
              className={slotVariants({ size, className: "rounded-lg border" })}
            />
          ))}
        </InputOTPGroup>
      </InputOTP>
    </div>
  )
}

export { OtpInput }
