"use client"

import * as React from "react"

/** Warns before refresh/close while `active` (e.g. a payment request is in flight). */
export function useNavigationGuard(active: boolean) {
  React.useEffect(() => {
    if (!active) return
    function onBeforeUnload(event: BeforeUnloadEvent) {
      event.preventDefault()
      event.returnValue = ""
    }
    window.addEventListener("beforeunload", onBeforeUnload)
    return () => window.removeEventListener("beforeunload", onBeforeUnload)
  }, [active])
}
