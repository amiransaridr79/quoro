import { NextResponse, type NextRequest } from "next/server"

import { LOGIN_PATH, SESSION_COOKIE } from "@/lib/auth/constants"

/**
 * Optimistic auth check: no session cookie → redirect to login.
 * The real verification happens in the data access layer (`requireSession`).
 */
export function proxy(request: NextRequest) {
  if (request.cookies.has(SESSION_COOKIE)) return NextResponse.next()
  return NextResponse.redirect(new URL(LOGIN_PATH, request.url))
}

export const config = {
  matcher: ["/account/:path*"],
}
