"use client"

import * as React from "react"
import { useRouter } from "next/navigation"

import { OtpVerifyForm } from "@/components/organisms/OtpVerifyForm"
import { PhoneLoginForm } from "@/components/organisms/PhoneLoginForm"
import { AFTER_LOGIN_PATH, OTP_LENGTH } from "@/lib/auth/constants"

import { requestOtpAction, verifyOtpAction } from "./actions"

type Step =
  | { kind: "mobile"; mobile: string }
  | { kind: "otp"; mobile: string; resendAfterSeconds: number }

/** Requests an OTP; throws so the organism shows its error state. */
async function sendOtp(mobile: string): Promise<number> {
  const result = await requestOtpAction(mobile)
  if (!result.ok) throw new Error(result.message)
  return result.resendAfterSeconds
}

/** Two-step mobile login: mobile number → OTP → account page. */
export function MobileLoginFlow() {
  const router = useRouter()
  const [step, setStep] = React.useState<Step>({ kind: "mobile", mobile: "" })

  async function handleMobile(mobile: string) {
    const resendAfterSeconds = await sendOtp(mobile)
    setStep({ kind: "otp", mobile, resendAfterSeconds })
  }

  async function handleVerify(mobile: string, code: string) {
    const result = await verifyOtpAction(mobile, code)
    if (!result.ok) throw new Error(result.message)
    router.replace(AFTER_LOGIN_PATH)
  }

  if (step.kind === "mobile") {
    return (
      <PhoneLoginForm onSubmit={handleMobile} defaultMobile={step.mobile} />
    )
  }

  return (
    <OtpVerifyForm
      key={step.mobile}
      mobile={step.mobile}
      codeLength={OTP_LENGTH}
      resendAfterSeconds={step.resendAfterSeconds}
      onVerify={(code) => handleVerify(step.mobile, code)}
      onResend={() => sendOtp(step.mobile)}
      onEditMobile={() => setStep({ kind: "mobile", mobile: step.mobile })}
    />
  )
}
