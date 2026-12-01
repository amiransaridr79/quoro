"use client"

import * as React from "react"

import { toLatinDigits } from "@/lib/digits"

type OtpCredential = Credential & { code?: string }

/**
 * Auto-fills the OTP from the incoming SMS via the WebOTP API (Chrome on Android).
 * The SMS must end with a line like `@example.com #123456` (the site's domain).
 * Unsupported browsers: does nothing (iOS uses `autocomplete="one-time-code"` instead).
 * Change `restartKey` (e.g. after "resend") to listen for the next SMS.
 */
export function useWebOtp(onCode: (code: string) => void, restartKey = 0) {
  const onCodeRef = React.useRef(onCode)
  React.useEffect(() => {
    onCodeRef.current = onCode
  })

  React.useEffect(() => {
    if (typeof window === "undefined" || !("OTPCredential" in window)) return

    const controller = new AbortController()
    navigator.credentials
      .get({
        otp: { transport: ["sms"] },
        signal: controller.signal,
      } as CredentialRequestOptions)
      .then((credential) => {
        const code = (credential as OtpCredential | null)?.code
        if (code) onCodeRef.current(toLatinDigits(code))
      })
      // Aborted, timed out or dismissed by the user: manual entry still works.
      .catch(() => {})

    return () => controller.abort()
  }, [restartKey])
}
