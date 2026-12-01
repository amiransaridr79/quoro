import type { Metadata } from "next"
import { CircleCheckIcon, LogOutIcon } from "lucide-react"

import { Alert, AlertTitle } from "@/components/atoms/Alert"
import { Button } from "@/components/atoms/Button"
import { ProfileForm } from "@/components/organisms/ProfileForm"
import { TransactionList } from "@/components/organisms/TransactionList"
import { WalletSummary } from "@/components/organisms/WalletSummary"
import { AccountLayout } from "@/components/templates/AccountLayout"
import { getAccount } from "@/lib/account/account-service"
import { requireSession } from "@/lib/auth/dal"

import { logoutAction, updateAvatarAction, updateNameAction } from "./actions"

export const metadata: Metadata = {
  title: "حساب کاربری",
  robots: { index: false, follow: false },
}

/** Success messages shown after returning from wallet operations (`?notice=`). */
const NOTICES: Record<string, string> = {
  deposit: "موجودی کیف پول شما افزایش یافت.",
  withdrawal: "درخواست برداشت ثبت شد و پس از بررسی به حساب شما واریز می‌شود.",
}

type AccountPageProps = { searchParams: Promise<{ notice?: string }> }

/** /account — profile (name, avatar) and wallet (balance, actions, transactions). */
export default async function AccountPage({ searchParams }: AccountPageProps) {
  const session = await requireSession()
  const [{ profile, wallet }, { notice }] = await Promise.all([
    getAccount(session.mobile),
    searchParams,
  ])
  const message =
    notice && Object.hasOwn(NOTICES, notice) ? NOTICES[notice] : null

  return (
    <AccountLayout
      title="حساب کاربری"
      actions={
        <form action={logoutAction}>
          <Button type="submit" variant="ghost" className="h-11">
            <LogOutIcon
              data-icon="inline-start"
              className="rtl:rotate-180"
              aria-hidden
            />
            خروج
          </Button>
        </form>
      }
    >
      {message && (
        <Alert role="status">
          <CircleCheckIcon aria-hidden />
          <AlertTitle>{message}</AlertTitle>
        </Alert>
      )}
      <ProfileForm
        profile={profile}
        onSaveName={updateNameAction}
        onChangeAvatar={updateAvatarAction}
      />
      <WalletSummary
        balanceRial={wallet.balanceRial}
        depositHref="/account/wallet/deposit"
        withdrawHref="/account/wallet/withdraw"
      />
      <TransactionList transactions={wallet.transactions} />
    </AccountLayout>
  )
}
