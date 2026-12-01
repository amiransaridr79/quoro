"use client"

import * as React from "react"

import { Button } from "@/components/atoms/Button"
import { FormField } from "@/components/molecules/FormField"
import { useAmountInput } from "@/hooks/use-amount-input"
import { useIdempotencyKey } from "@/hooks/use-idempotency-key"
import { usePaymentRequest } from "@/hooks/use-payment-request"
import {
  MAX_DEPOSIT_RIAL,
  MIN_DEPOSIT_RIAL,
  validateDeposit,
} from "@/lib/account/rules"
import type { ActionResult } from "@/lib/action-result"
import { formatNumberFa, rialToToman } from "@/lib/money"
import { cn } from "@/lib/utils"

export type DepositRequest = { amountRial: number; idempotencyKey: string }

export type DepositFormProps = {
  /** Starts the payment. On success the caller navigates (e.g. to the gateway). */
  onSubmit: (request: DepositRequest) => Promise<ActionResult>
  /** Quick-pick amounts in Toman. */
  presetsToman?: number[]
  className?: string
}

const DEFAULT_PRESETS_TOMAN = [50_000, 100_000, 200_000, 500_000]

/** Wallet top-up: amount in Toman (typed or quick-pick), sent as Rial with an idempotency key. */
function DepositForm({
  onSubmit,
  presetsToman = DEFAULT_PRESETS_TOMAN,
  className,
}: DepositFormProps) {
  const amount = useAmountInput()
  const idempotencyKey = useIdempotencyKey(amount.digits)
  const request = usePaymentRequest()
  // Amount the current error belongs to; the error hides once the user edits the amount.
  const [errorFor, setErrorFor] = React.useState<string | null>(null)
  const error = errorFor === amount.digits ? request.error : null

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setErrorFor(amount.digits)
    const invalid = validateDeposit(amount.amountRial)
    if (invalid) return request.setError(invalid)
    await request.submit(() =>
      onSubmit({ amountRial: amount.amountRial, idempotencyKey })
    )
  }

  return (
    <form
      noValidate
      aria-busy={request.pending}
      onSubmit={handleSubmit}
      className={cn("flex flex-col gap-6", className)}
    >
      <FormField
        name="amount"
        label="مبلغ (تومان)"
        inputMode="numeric"
        autoComplete="off"
        dir="ltr"
        size="lg"
        placeholder="۱۰۰٬۰۰۰"
        description={`از ${formatNumberFa(rialToToman(MIN_DEPOSIT_RIAL))} تا ${formatNumberFa(rialToToman(MAX_DEPOSIT_RIAL))} تومان`}
        autoFocus
        required
        readOnly={request.pending}
        error={error ?? undefined}
        {...amount.inputProps}
      />

      <div
        className="grid grid-cols-2 gap-2"
        role="group"
        aria-label="مبالغ پیشنهادی"
      >
        {presetsToman.map((toman) => (
          <Button
            key={toman}
            type="button"
            variant={amount.digits === String(toman) ? "secondary" : "outline"}
            aria-pressed={amount.digits === String(toman)}
            className="h-11"
            disabled={request.pending}
            onClick={() => amount.setDigits(String(toman))}
          >
            {formatNumberFa(toman)} تومان
          </Button>
        ))}
      </div>

      <Button
        type="submit"
        size="lg"
        loading={request.pending}
        className="h-11 w-full text-base"
      >
        پرداخت
      </Button>
    </form>
  )
}

export { DepositForm }
