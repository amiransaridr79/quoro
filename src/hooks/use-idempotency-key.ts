"use client"

import * as React from "react"

/** Random id; falls back when crypto.randomUUID is unavailable (non-secure http contexts). */
function newKey(): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto)
    return crypto.randomUUID()
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`
}

/**
 * Idempotency key for one operation: stays the same across retries of the same
 * request, and changes when `operation` (e.g. "amount|sheba") changes.
 */
export function useIdempotencyKey(operation: string): string {
  const [state, setState] = React.useState(() => ({ operation, key: newKey() }))
  if (state.operation !== operation) {
    const next = { operation, key: newKey() }
    setState(next)
    return next.key
  }
  return state.key
}
