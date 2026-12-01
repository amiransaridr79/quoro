import * as React from "react"
import { ReceiptTextIcon } from "lucide-react"

import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/atoms/Card"
import { TransactionItem } from "@/components/molecules/TransactionItem"
import type { Transaction } from "@/lib/account/types"

export type TransactionListProps = {
  /** Newest first. */
  transactions: Transaction[]
  className?: string
}

/** Wallet transaction history with an empty state. */
function TransactionList({
  transactions = [],
  className,
}: TransactionListProps) {
  return (
    <Card className={className}>
      <CardHeader>
        <CardTitle>
          <h2>تراکنش‌ها</h2>
        </CardTitle>
      </CardHeader>
      <CardContent>
        {transactions.length === 0 ? (
          <div className="flex flex-col items-center gap-2 py-8 text-center text-sm text-muted-foreground">
            <ReceiptTextIcon className="size-8" aria-hidden />
            هنوز تراکنشی ثبت نشده است.
          </div>
        ) : (
          <ul className="divide-y">
            {transactions.map((transaction) => (
              <li key={transaction.id}>
                <TransactionItem transaction={transaction} />
              </li>
            ))}
          </ul>
        )}
      </CardContent>
    </Card>
  )
}

export { TransactionList }
