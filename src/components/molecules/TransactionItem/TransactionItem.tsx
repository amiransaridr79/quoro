import * as React from "react"
import { ArrowDownToLineIcon, ArrowUpFromLineIcon } from "lucide-react"

import { Badge, type BadgeVariant } from "@/components/atoms/Badge"
import type {
  Transaction,
  TransactionStatus,
  TransactionType,
} from "@/lib/account/types"
import { formatJalaliDateTime } from "@/lib/date"
import { formatNumberFa, rialToToman } from "@/lib/money"
import { cn } from "@/lib/utils"

const TYPE_LABEL: Record<TransactionType, string> = {
  deposit: "افزایش موجودی",
  withdrawal: "برداشت وجه",
}

const STATUS: Record<
  TransactionStatus,
  { label: string; variant: BadgeVariant }
> = {
  completed: { label: "موفق", variant: "secondary" },
  pending: { label: "در انتظار", variant: "outline" },
  failed: { label: "ناموفق", variant: "destructive" },
}

export type TransactionItemProps = {
  transaction: Transaction
  className?: string
}

/** One wallet transaction row: type, Jalali date, signed Toman amount and status. */
function TransactionItem({ transaction, className }: TransactionItemProps) {
  const isDeposit = transaction.type === "deposit"
  const Icon = isDeposit ? ArrowDownToLineIcon : ArrowUpFromLineIcon
  // Unknown status from the API → show as pending rather than breaking the UI.
  const status = STATUS[transaction.status] ?? STATUS.pending

  return (
    <div className={cn("flex items-center gap-3 py-3", className)}>
      <span
        className="flex size-10 shrink-0 items-center justify-center rounded-full bg-muted"
        aria-hidden
      >
        <Icon className="size-4" />
      </span>
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <span className="text-sm font-medium">
          {TYPE_LABEL[transaction.type] ?? "تراکنش"}
        </span>
        <time
          dateTime={transaction.createdAt}
          className="text-xs text-muted-foreground"
        >
          {formatJalaliDateTime(transaction.createdAt)}
        </time>
      </div>
      <div className="flex flex-col items-end gap-1">
        <span className="text-sm font-semibold whitespace-nowrap">
          <bdi dir="ltr">
            {isDeposit ? "+" : "−"}
            {formatNumberFa(rialToToman(transaction.amountRial))}
          </bdi>{" "}
          <span className="text-xs font-normal text-muted-foreground">
            تومان
          </span>
        </span>
        <Badge variant={status.variant}>{status.label}</Badge>
      </div>
    </div>
  )
}

export { TransactionItem }
