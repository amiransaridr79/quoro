"use client"

import * as React from "react"

import { Button } from "@/components/atoms/Button"
import { FormField } from "@/components/molecules/FormField"
import { useAmountInput } from "@/hooks/use-amount-input"
import { useIdempotencyKey } from "@/hooks/use-idempotency-key"
import { usePaymentRequest } from "@/hooks/use-payment-request"
import { useShebaInput } from "@/hooks/use-sheba-input"
import { validateSheba, validateWithdrawAmount } from "@/lib/account/rules"
import type { ActionResult } from "@/lib/action-result"
import { formatToman, rialToToman } from "@/lib/money"
import { cn } from "@/lib/utils"

export type WithdrawRequest = {
  amountRial: number
  /** The 24 digits after "IR". */
  sheba: string
  idempotencyKey: string
}

export type WithdrawFormProps = {
  balanceRial: number
  /** Submits the request. On success the caller navigates away. */
  onSubmit: (request: WithdrawRequest) => Promise<ActionResult>
  className?: string
}

type FieldErrors = { amount?: string; sheba?: string }
/** Errors plus the values they were computed for (hidden once the value changes). */
type ValidatedErrors = FieldErrors & {
  amountDigits: string
  shebaDigits: string
}

/** Withdrawal request: amount (Toman) + destination Sheba, sent with an idempotency key. */
function WithdrawForm({ balanceRial, onSubmit, className }: WithdrawFormProps) {
  const amount = useAmountInput()
  const sheba = useShebaInput()
  const idempotencyKey = useIdempotencyKey(`${amount.digits}|${sheba.digits}`)
  const request = usePaymentRequest()
  const [validated, setValidated] = React.useState<ValidatedErrors | null>(null)
  // A field's error disappears as soon as the user edits that field.
  const errors: FieldErrors = {
    amount:
      validated?.amountDigits === amount.digits ? validated.amount : undefined,
    sheba:
      validated?.shebaDigits === sheba.digits ? validated.sheba : undefined,
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const next: FieldErrors = {
      amount:
        validateWithdrawAmount(amount.amountRial, balanceRial) ?? undefined,
      sheba: validateSheba(sheba.digits) ?? undefined,
    }
    setValidated({
      ...next,
      amountDigits: amount.digits,
      shebaDigits: sheba.digits,
    })
    if (next.amount || next.sheba) return
    await request.submit(() =>
      onSubmit({
        amountRial: amount.amountRial,
        sheba: sheba.digits,
        idempotencyKey,
      })
    )
  }

  return (
    <form
      noValidate
      aria-busy={request.pending}
      onSubmit={handleSubmit}
      className={cn("flex flex-col gap-6", className)}
    >
      <div className="flex flex-col gap-2">
        <FormField
          name="amount"
          label="مبلغ برداشت (تومان)"
          inputMode="numeric"
          autoComplete="off"
          dir="ltr"
          size="lg"
          placeholder="۱۰۰٬۰۰۰"
          description={`موجودی قابل برداشت: ${formatToman(balanceRial)}`}
          autoFocus
          required
          readOnly={request.pending}
          error={errors.amount}
          {...amount.inputProps}
        />
        <Button
          type="button"
          variant="link"
          className="h-11 self-start px-0"
          disabled={request.pending || balanceRial <= 0}
          onClick={() => amount.setDigits(String(rialToToman(balanceRial)))}
        >
          برداشت کل موجودی
        </Button>
      </div>

      <FormField
        name="sheba"
        label="شماره شبای مقصد"
        inputMode="numeric"
        autoComplete="off"
        dir="ltr"
        size="lg"
        placeholder="IR00 0000 0000 0000 0000 0000 00"
        description="۲۴ رقم بعد از IR. حساب باید به نام خودتان باشد."
        required
        readOnly={request.pending}
        error={errors.sheba}
        {...sheba.inputProps}
      />

      {request.error && (
        <p role="alert" className="text-sm text-destructive">
          {request.error}
        </p>
      )}

      <Button
        type="submit"
        size="lg"
        loading={request.pending}
        className="h-11 w-full text-base"
      >
        ثبت درخواست برداشت
      </Button>
    </form>
  )
}

export { WithdrawForm }
