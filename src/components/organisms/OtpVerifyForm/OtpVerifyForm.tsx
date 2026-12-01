"use client"

import * as React from "react"

import { Button } from "@/components/atoms/Button"
import { OtpInput } from "@/components/atoms/OtpInput"
import { useCountdown } from "@/hooks/use-countdown"
import { useWebOtp } from "@/hooks/use-web-otp"
import { toPersianDigits } from "@/lib/digits"
import { formatIranMobile } from "@/lib/phone"
import { cn } from "@/lib/utils"

export type OtpVerifyFormProps = {
  /** Normalized mobile the code was sent to. */
  mobile: string
  /** Verifies the code. Reject to show "wrong code". */
  onVerify: (code: string) => Promise<void>
  /** Sends a new code; resolves with the next resend wait in seconds. */
  onResend: () => Promise<number>
  /** Goes back to the mobile step. */
  onEditMobile: () => void
  resendAfterSeconds?: number
  codeLength?: number
  className?: string
}

const WRONG_CODE = "کد وارد شده صحیح نیست یا منقضی شده است."
const RESEND_FAILED = "ارسال مجدد کد ناموفق بود. لطفاً دوباره تلاش کنید."

/** Formats seconds as m:ss in Persian digits. */
function formatSeconds(total: number): string {
  const minutes = Math.floor(total / 60)
  const seconds = String(total % 60).padStart(2, "0")
  return toPersianDigits(`${minutes}:${seconds}`)
}

/** Step 2 of mobile login: enter the OTP, with resend countdown and edit-number. */
function OtpVerifyForm({
  mobile,
  onVerify,
  onResend,
  onEditMobile,
  resendAfterSeconds = 120,
  codeLength = 6,
  className,
}: OtpVerifyFormProps) {
  const [code, setCode] = React.useState("")
  const [error, setError] = React.useState<string | null>(null)
  const [verifying, setVerifying] = React.useState(false)
  const [resending, setResending] = React.useState(false)
  // Bumped after each resend so WebOTP listens for the new SMS.
  const [smsRequest, setSmsRequest] = React.useState(0)
  // Ref guard: one in-flight request at a time (auto-submit + button + resend).
  const busyRef = React.useRef(false)
  const countdown = useCountdown(resendAfterSeconds)
  const errorId = React.useId()

  /** Runs a request while blocking duplicates. */
  async function runExclusive(task: () => Promise<void>) {
    if (busyRef.current) return
    busyRef.current = true
    try {
      await task()
    } finally {
      busyRef.current = false
    }
  }

  function verify(value: string) {
    if (value.length !== codeLength) return
    return runExclusive(async () => {
      setError(null)
      setVerifying(true)
      try {
        await onVerify(value)
      } catch {
        setError(WRONG_CODE)
        setCode("")
      } finally {
        setVerifying(false)
      }
    })
  }

  // Android Chrome: fill and submit the code straight from the SMS.
  useWebOtp((smsCode) => {
    const value = smsCode.slice(0, codeLength)
    setCode(value)
    void verify(value)
  }, smsRequest)

  function resend() {
    return runExclusive(async () => {
      setError(null)
      setResending(true)
      try {
        const wait = await onResend()
        setCode("")
        countdown.restart(wait)
        setSmsRequest((count) => count + 1)
      } catch {
        setError(RESEND_FAILED)
      } finally {
        setResending(false)
      }
    })
  }

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    void verify(code)
  }

  const busy = verifying || resending

  return (
    <form
      noValidate
      aria-busy={busy}
      onSubmit={handleSubmit}
      className={cn("flex flex-col gap-6", className)}
    >
      <p className="text-center text-sm text-muted-foreground">
        کد {toPersianDigits(codeLength)} رقمی ارسال‌شده به{" "}
        <bdi dir="ltr" className="font-medium text-foreground">
          {toPersianDigits(formatIranMobile(mobile))}
        </bdi>{" "}
        را وارد کنید.
      </p>

      <div className="flex flex-col gap-2">
        <OtpInput
          value={code}
          onChange={setCode}
          onComplete={(value) => void verify(value)}
          length={codeLength}
          invalid={Boolean(error)}
          disabled={busy}
          autoFocus
          aria-label="کد تأیید"
          aria-describedby={error ? errorId : undefined}
        />
        {error && (
          <p
            id={errorId}
            role="alert"
            className="text-center text-xs text-destructive"
          >
            {error}
          </p>
        )}
      </div>

      <Button
        type="submit"
        size="lg"
        loading={verifying}
        disabled={code.length !== codeLength || resending}
        className="h-11 w-full text-base"
      >
        تأیید و ورود
      </Button>

      <div className="flex items-center justify-between gap-2 text-sm">
        <Button
          type="button"
          variant="link"
          className="h-11 px-0"
          onClick={onEditMobile}
          disabled={busy}
        >
          ویرایش شماره
        </Button>
        {countdown.isRunning ? (
          <span className="text-muted-foreground" aria-live="polite">
            ارسال مجدد تا {formatSeconds(countdown.remaining)}
          </span>
        ) : (
          <Button
            type="button"
            variant="link"
            className="h-11 px-0"
            onClick={() => void resend()}
            loading={resending}
            disabled={verifying}
          >
            ارسال مجدد کد
          </Button>
        )}
      </div>
    </form>
  )
}

export { OtpVerifyForm }
