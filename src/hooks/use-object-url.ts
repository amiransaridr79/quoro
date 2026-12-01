"use client"

import * as React from "react"

/**
 * Holds one object URL at a time: replacing or clearing it revokes the previous one,
 * and unmounting revokes the last, so big decoded images don't leak memory.
 */
export function useObjectUrl() {
  const [url, setUrl] = React.useState<string | null>(null)
  const current = React.useRef<string | null>(null)

  const replace = React.useCallback((next: string | null) => {
    if (current.current && current.current !== next) {
      URL.revokeObjectURL(current.current)
    }
    current.current = next
    setUrl(next)
  }, [])

  React.useEffect(() => () => replace(null), [replace])

  return { url, replace }
}
