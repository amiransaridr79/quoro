import "server-only"

import { cache } from "react"
import { redirect } from "next/navigation"

import { LOGIN_PATH } from "./constants"
import { getSession, type Session } from "./session"

/** Verified session for protected pages; redirects to login when missing. Cached per request. */
export const requireSession = cache(async (): Promise<Session> => {
  const session = await getSession()
  if (!session) redirect(LOGIN_PATH)
  return session
})
