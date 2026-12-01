import * as React from "react"
import Link from "next/link"
import { ArrowDownToLineIcon, ArrowUpFromLineIcon } from "lucide-react"

import { Button } from "@/components/atoms/Button"
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/atoms/Card"
import { formatNumberFa, rialToToman } from "@/lib/money"

export type WalletSummaryProps = {
  balanceRial: number
  depositHref: string
  withdrawHref: string
  className?: string
}

/** Wallet balance (in Toman) with deposit / withdraw actions. */
function WalletSummary({
  balanceRial,
  depositHref,
  withdrawHref,
  className,
}: WalletSummaryProps) {
  return (
    <Card className={className}>
      <CardHeader>
        <CardTitle>
          <h2>کیف پول</h2>
        </CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col gap-5">
        <div className="flex flex-col gap-1">
          <span className="text-sm text-muted-foreground">موجودی</span>
          <p className="text-3xl font-bold" aria-live="polite">
            {formatNumberFa(rialToToman(balanceRial))}{" "}
            <span className="text-base font-normal text-muted-foreground">
              تومان
            </span>
          </p>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <Button asChild size="lg" className="h-11 text-base">
            <Link href={depositHref}>
              <ArrowDownToLineIcon data-icon="inline-start" aria-hidden />
              افزایش موجودی
            </Link>
          </Button>
          <Button
            asChild
            size="lg"
            variant="outline"
            className="h-11 text-base"
          >
            <Link href={withdrawHref}>
              <ArrowUpFromLineIcon data-icon="inline-start" aria-hidden />
              برداشت وجه
            </Link>
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}

export { WalletSummary }
