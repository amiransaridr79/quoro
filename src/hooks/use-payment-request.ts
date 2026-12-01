"use client"

import * as React from "react"

import { runAction, type ActionResult } from "@/lib/action-result"

import { useNavigationGuard } from "./use-navigation-guard"

/**
 * Submit state for money operations: one request at a time, refresh/close warning
 * while in flight, form-level error. On success the button stays locked because the
 * caller is expected to navigate away (prevents a second submit).
 */
export function usePaymentRequest() {
  const [pending, setPending] = React.useState(false)
  const [error, setError] = React.useState<string | null>(null)
  // Ref guard blocks a double tap before React re-renders the disabled button.
  const pendingRef = React.useRef(false)
  useNavigationGuard(pending)

  /** Sends the request unless one is already in flight. */
  async function submit(request: () => Promise<ActionResult>) {
    if (pendingRef.current) return
    pendingRef.current = true
    setPending(true)
    setError(null)
    const result = await runAction(request)
    if (result.ok) return
    pendingRef.current = false
    setPending(false)
    setError(result.message)
  }

  return { pending, error, setError, submit }
}
