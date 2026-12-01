"use client"

import * as React from "react"

const TICK_MS = 250

/**
 * Countdown in whole seconds. Derived from an end timestamp, so it stays correct
 * when the tab is throttled in the background (common on mobile).
 */
export function useCountdown(initialSeconds = 0) {
  const [endsAt, setEndsAt] = React.useState(
    () => Date.now() + initialSeconds * 1000
  )
  const [now, setNow] = React.useState(() => Date.now())

  React.useEffect(() => {
    const timer = window.setInterval(() => {
      const current = Date.now()
      setNow(current)
      if (current >= endsAt) window.clearInterval(timer)
    }, TICK_MS)
    return () => window.clearInterval(timer)
  }, [endsAt])

  /** Starts the countdown again from `seconds`. */
  const restart = React.useCallback((seconds: number) => {
    const current = Date.now()
    setNow(current)
    setEndsAt(current + seconds * 1000)
  }, [])

  const remaining = Math.max(0, Math.ceil((endsAt - now) / 1000))
  return { remaining, isRunning: remaining > 0, restart }
}
