// Validation shared by client (instant feedback) and server (source of truth).
import { formatNumberFa, rialToToman, tomanToRial } from "@/lib/money"
import { isValidSheba } from "@/lib/sheba"

export const NAME_MIN = 2
export const NAME_MAX = 50
export const MIN_DEPOSIT_RIAL = tomanToRial(10_000)
export const MAX_DEPOSIT_RIAL = tomanToRial(50_000_000)
export const MIN_WITHDRAW_RIAL = tomanToRial(10_000)
/** Max avatar data-URL length accepted by the server (~200 KB). */
export const AVATAR_MAX_LENGTH = 270_000

const toman = (rial: number) => `${formatNumberFa(rialToToman(rial))} تومان`

/** Returns an error message, or null when the display name is valid. */
export function validateName(name: string): string | null {
  const trimmed = name.trim()
  if (trimmed.length < NAME_MIN)
    return `نام باید حداقل ${formatNumberFa(NAME_MIN)} حرف باشد.`
  if (trimmed.length > NAME_MAX)
    return `نام حداکثر ${formatNumberFa(NAME_MAX)} حرف است.`
  return null
}

/** Returns an error message, or null when the deposit amount (Rial) is valid. */
export function validateDeposit(amountRial: number): string | null {
  if (!Number.isSafeInteger(amountRial) || amountRial < MIN_DEPOSIT_RIAL) {
    return `حداقل مبلغ افزایش موجودی ${toman(MIN_DEPOSIT_RIAL)} است.`
  }
  if (amountRial > MAX_DEPOSIT_RIAL) {
    return `حداکثر مبلغ افزایش موجودی ${toman(MAX_DEPOSIT_RIAL)} است.`
  }
  return null
}

/** Returns an error message, or null when the withdrawal amount (Rial) is valid. */
export function validateWithdrawAmount(
  amountRial: number,
  balanceRial: number
): string | null {
  if (!Number.isSafeInteger(amountRial) || amountRial < MIN_WITHDRAW_RIAL) {
    return `حداقل مبلغ برداشت ${toman(MIN_WITHDRAW_RIAL)} است.`
  }
  if (amountRial > balanceRial) return "مبلغ برداشت بیشتر از موجودی است."
  return null
}

/** Returns an error message, or null when the Sheba digits are valid. */
export function validateSheba(digits: string): string | null {
  return isValidSheba(digits) ? null : "شماره شبا معتبر نیست."
}
