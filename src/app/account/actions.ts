"use server"

import { revalidatePath } from "next/cache"
import { redirect } from "next/navigation"

import type { DepositRequest } from "@/components/organisms/DepositForm"
import type { WithdrawRequest } from "@/components/organisms/WithdrawForm"
import {
  deposit,
  getAccount,
  isProcessed,
  requestWithdrawal,
  updateAvatar,
  updateName,
} from "@/lib/account/account-service"
import {
  AVATAR_MAX_LENGTH,
  validateDeposit,
  validateName,
  validateSheba,
  validateWithdrawAmount,
} from "@/lib/account/rules"
import { fail, ok, type ActionResult } from "@/lib/action-result"
import { LOGIN_PATH } from "@/lib/auth/constants"
import { deleteSession, getSession } from "@/lib/auth/session"

// Every action re-checks the session and re-validates input: never trust the client.

const ACCOUNT_PATH = "/account"
const SESSION_EXPIRED = "نشست شما منقضی شده است. لطفاً دوباره وارد شوید."
const AVATAR_DATA_URL =
  /^data:image\/(?:webp|jpeg|png);base64,[A-Za-z0-9+/]+=*$/
const IDEMPOTENCY_KEY = /^[\w-]{8,64}$/
const INVALID_REQUEST = "درخواست نامعتبر است."

/** Updates the display name. */
export async function updateNameAction(name: string): Promise<ActionResult> {
  const session = await getSession()
  if (!session) return fail(SESSION_EXPIRED)
  const clean = String(name ?? "").trim()
  const invalid = validateName(clean)
  if (invalid) return fail(invalid)
  await updateName(session.mobile, clean)
  revalidatePath(ACCOUNT_PATH)
  return ok()
}

/** Sets (resized image data URL) or removes (null) the avatar. */
export async function updateAvatarAction(
  avatarUrl: string | null
): Promise<ActionResult> {
  const session = await getSession()
  if (!session) return fail(SESSION_EXPIRED)
  const valid =
    avatarUrl === null ||
    (typeof avatarUrl === "string" &&
      avatarUrl.length <= AVATAR_MAX_LENGTH &&
      AVATAR_DATA_URL.test(avatarUrl))
  if (!valid) return fail("تصویر معتبر نیست یا حجم آن زیاد است.")
  await updateAvatar(session.mobile, avatarUrl)
  revalidatePath(ACCOUNT_PATH)
  return ok()
}

/** Tops up the wallet (demo: completes immediately; real: redirect to the payment gateway). */
export async function depositAction(
  request: DepositRequest
): Promise<ActionResult> {
  const session = await getSession()
  if (!session) return fail(SESSION_EXPIRED)
  const key = String(request?.idempotencyKey)
  if (!IDEMPOTENCY_KEY.test(key)) return fail(INVALID_REQUEST)
  if (await isProcessed(key)) return ok() // retry of a request that already went through
  const amountRial = Number(request?.amountRial)
  const invalid = validateDeposit(amountRial)
  if (invalid) return fail(invalid)
  await deposit(session.mobile, amountRial, key)
  revalidatePath(ACCOUNT_PATH)
  return ok()
}

/** Registers a withdrawal request to the given Sheba. */
export async function withdrawAction(
  request: WithdrawRequest
): Promise<ActionResult> {
  const session = await getSession()
  if (!session) return fail(SESSION_EXPIRED)
  const key = String(request?.idempotencyKey)
  if (!IDEMPOTENCY_KEY.test(key)) return fail(INVALID_REQUEST)
  if (await isProcessed(key)) return ok() // retry of a request that already went through
  const amountRial = Number(request?.amountRial)
  const sheba = String(request?.sheba ?? "")
  const { wallet } = await getAccount(session.mobile)
  const invalid =
    validateWithdrawAmount(amountRial, wallet.balanceRial) ??
    validateSheba(sheba)
  if (invalid) return fail(invalid)
  await requestWithdrawal(session.mobile, {
    amountRial,
    sheba,
    idempotencyKey: key,
  })
  revalidatePath(ACCOUNT_PATH)
  return ok()
}

/** Ends the session and returns to login. */
export async function logoutAction(): Promise<void> {
  await deleteSession()
  redirect(LOGIN_PATH)
}
