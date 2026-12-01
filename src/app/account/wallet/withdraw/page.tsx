import type { Metadata } from "next"

import { Card, CardContent } from "@/components/atoms/Card"
import { AccountLayout } from "@/components/templates/AccountLayout"
import { getAccount } from "@/lib/account/account-service"
import { requireSession } from "@/lib/auth/dal"

import { WithdrawFlow } from "./withdraw-flow"

export const metadata: Metadata = {
  title: "برداشت وجه",
  robots: { index: false, follow: false },
}

/** /account/wallet/withdraw — request a withdrawal to a Sheba account. */
export default async function WithdrawPage() {
  const session = await requireSession()
  const { wallet } = await getAccount(session.mobile)
  return (
    <AccountLayout title="برداشت وجه" backHref="/account">
      <Card>
        <CardContent>
          <WithdrawFlow balanceRial={wallet.balanceRial} />
        </CardContent>
      </Card>
    </AccountLayout>
  )
}
