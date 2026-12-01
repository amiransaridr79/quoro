"use client"

import { useRouter } from "next/navigation"

import { DepositForm } from "@/components/organisms/DepositForm"

import { depositAction } from "../../actions"

/** Wires the deposit form to the server action; back to the account page on success. */
export function DepositFlow() {
  const router = useRouter()
  return (
    <DepositForm
      onSubmit={async (request) => {
        const result = await depositAction(request)
        if (result.ok) router.push("/account?notice=deposit")
        return result
      }}
    />
  )
}
