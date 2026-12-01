"use client"

import * as React from "react"

import { Button } from "@/components/atoms/Button"
import { FormField } from "@/components/molecules/FormField"
import { useMobileInput } from "@/hooks/use-mobile-input"
import { normalizeIranMobile } from "@/lib/phone"
import { cn } from "@/lib/utils"

export type PhoneLoginFormProps = {
  /** Requests an OTP for the normalized mobile (`09XXXXXXXXX`). Reject to show an error. */
  onSubmit: (mobile: string) => Promise<void>
  /** Prefills the field, e.g. when the user goes back to edit the number. */
  defaultMobile?: string
  className?: string
}

const INVALID_MOBILE = "شماره موبایل معتبر نیست. مثال: ۰۹۱۲۳۴۵۶۷۸۹"
const REQUEST_FAILED = "ارسال کد ناموفق بود. لطفاً دوباره تلاش کنید."

/** Step 1 of mobile login: collects and validates the mobile number. */
function PhoneLoginForm({
  onSubmit,
  defaultMobile = "",
  className,
}: PhoneLoginFormProps) {
  const [error, setError] = React.useState<string | null>(null)
  const [pending, setPending] = React.useState(false)
  // Ref guard blocks a second submit before React re-renders the disabled button.
  const pendingRef = React.useRef(false)
  const mobileInput = useMobileInput(defaultMobile)

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (pendingRef.current) return

    const mobile = normalizeIranMobile(mobileInput.digits)
    if (!mobile) {
      setError(INVALID_MOBILE)
      return
    }

    setError(null)
    pendingRef.current = true
    setPending(true)
    try {
      await onSubmit(mobile)
    } catch {
      setError(REQUEST_FAILED)
    } finally {
      pendingRef.current = false
      setPending(false)
    }
  }

  return (
    <form
      noValidate
      aria-busy={pending}
      onSubmit={handleSubmit}
      className={cn("flex flex-col gap-6", className)}
    >
      <FormField
        name="mobile"
        type="tel"
        inputMode="numeric"
        autoComplete="tel"
        dir="ltr"
        size="lg"
        label="شماره موبایل"
        placeholder="۰۹۱۲ ۳۴۵ ۶۷۸۹"
        description="کد تأیید به این شماره پیامک می‌شود."
        {...mobileInput.inputProps}
        required
        autoFocus
        readOnly={pending}
        error={error ?? undefined}
      />
      <Button
        type="submit"
        size="lg"
        loading={pending}
        className="h-11 w-full text-base"
      >
        دریافت کد تأیید
      </Button>
    </form>
  )
}

export { PhoneLoginForm }
