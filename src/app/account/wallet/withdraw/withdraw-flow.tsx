"use client"

import { useRouter } from "next/navigation"

import { WithdrawForm } from "@/components/organisms/WithdrawForm"

import { withdrawAction } from "../../actions"

/** Wires the withdraw form to the server action; back to the account page on success. */
export function WithdrawFlow({ balanceRial }: { balanceRial: number }) {
  const router = useRouter()
  return (
    <WithdrawForm
      balanceRial={balanceRial}
      onSubmit={async (request) => {
        const result = await withdrawAction(request)
        if (result.ok) router.push("/account?notice=withdrawal")
        return result
      }}
    />
  )
}
