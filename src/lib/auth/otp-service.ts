import "server-only"

/**
 * OTP auth service (server-side).
 *
 * TODO: replace the demo bodies with real API calls once the backend endpoints exist.
 * Keep the signatures; read only the fields we need from responses (Tolerant Reader).
 */

export type RequestOtpResult = {
  /** Seconds the user must wait before asking for another code. */
  resendAfterSeconds: number
}

const DEFAULT_RESEND_SECONDS = 120
const DEMO_LATENCY_MS = 800
/** Demo only: the code the stub accepts. */
const DEMO_OTP_CODE = "123456"

/** Simulates network latency for the demo stub. */
function delay(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

/** Sends an OTP to the (normalized) mobile number. */
export async function requestOtp(mobile: string): Promise<RequestOtpResult> {
  await delay(DEMO_LATENCY_MS)
  console.info("[demo] OTP requested", { mobile, code: DEMO_OTP_CODE })
  return { resendAfterSeconds: DEFAULT_RESEND_SECONDS }
}

/** Returns true when the code is correct and not expired. */
export async function verifyOtp(
  mobile: string,
  code: string
): Promise<boolean> {
  await delay(DEMO_LATENCY_MS)
  return code === DEMO_OTP_CODE
}
