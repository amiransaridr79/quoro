import type { Metadata } from "next"

import { Card, CardContent } from "@/components/atoms/Card"
import { AccountLayout } from "@/components/templates/AccountLayout"
import { requireSession } from "@/lib/auth/dal"

import { DepositFlow } from "./deposit-flow"

export const metadata: Metadata = {
  title: "افزایش موجودی",
  robots: { index: false, follow: false },
}

/** /account/wallet/deposit — top up the wallet. */
export default async function DepositPage() {
  await requireSession()
  return (
    <AccountLayout title="افزایش موجودی" backHref="/account">
      <Card>
        <CardContent>
          <DepositFlow />
        </CardContent>
      </Card>
    </AccountLayout>
  )
}
