"use server"

import { OTP_LENGTH } from "@/lib/auth/constants"
import { requestOtp, verifyOtp } from "@/lib/auth/otp-service"
import { createSession } from "@/lib/auth/session"
import { fail, ok, type ActionResult } from "@/lib/action-result"
import { toLatinDigits } from "@/lib/digits"
import { normalizeIranMobile } from "@/lib/phone"

type RequestOtpActionResult =
  { ok: true; resendAfterSeconds: number } | { ok: false; message: string }

/** Sends an OTP. Input is re-validated on the server (never trust the client). */
export async function requestOtpAction(
  input: string
): Promise<RequestOtpActionResult> {
  const mobile = normalizeIranMobile(String(input))
  if (!mobile) return { ok: false, message: "شماره موبایل معتبر نیست." }
  const { resendAfterSeconds } = await requestOtp(mobile)
  return { ok: true, resendAfterSeconds }
}

/** Verifies the OTP and starts the session cookie. */
export async function verifyOtpAction(
  input: string,
  code: string
): Promise<ActionResult> {
  const mobile = normalizeIranMobile(String(input))
  const digits = toLatinDigits(String(code))
  if (!mobile || !new RegExp(`^\\d{${OTP_LENGTH}}$`).test(digits)) {
    return fail("کد وارد شده صحیح نیست.")
  }
  if (!(await verifyOtp(mobile, digits))) return fail("کد وارد شده صحیح نیست.")
  await createSession(mobile)
  return ok()
}
