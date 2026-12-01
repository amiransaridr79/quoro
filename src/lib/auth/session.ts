import "server-only"

import { createHmac, timingSafeEqual } from "node:crypto"
import { cookies } from "next/headers"

import { siteConfig } from "@/lib/site"

import { SESSION_COOKIE } from "./constants"

export type Session = { mobile: string }

const MAX_AGE_SECONDS = 7 * 24 * 60 * 60
const DEV_SECRET = "dev-only-insecure-session-secret"
const secret = process.env.SESSION_SECRET ?? DEV_SECRET

if (secret === DEV_SECRET && process.env.NODE_ENV === "production") {
  console.warn(
    "[session] SESSION_SECRET is not set; using an insecure dev secret."
  )
}

/** HMAC signature of the cookie payload. */
function sign(payload: string): string {
  return createHmac("sha256", secret).update(payload).digest("base64url")
}

/** Constant-time string comparison. */
function safeEqual(a: string, b: string): boolean {
  const left = Buffer.from(a)
  const right = Buffer.from(b)
  return left.length === right.length && timingSafeEqual(left, right)
}

/** Parses and verifies a cookie value: "<mobile>.<expiresAtMs>.<signature>". */
function parse(value: string | undefined): Session | null {
  const [mobile, expiresAt, signature] = value?.split(".") ?? []
  if (!mobile || !expiresAt || !signature) return null
  if (!safeEqual(signature, sign(`${mobile}.${expiresAt}`))) return null
  if (Number(expiresAt) <= Date.now()) return null
  return { mobile }
}

/** Starts a session (httpOnly signed cookie). Call from a server action only. */
export async function createSession(mobile: string): Promise<void> {
  const payload = `${mobile}.${Date.now() + MAX_AGE_SECONDS * 1000}`
  const store = await cookies()
  store.set(SESSION_COOKIE, `${payload}.${sign(payload)}`, {
    httpOnly: true,
    // Secure only over https, so LAN testing over http (e.g. on a phone) still works.
    secure: siteConfig.url.startsWith("https://"),
    sameSite: "lax",
    path: "/",
    maxAge: MAX_AGE_SECONDS,
  })
}

/** Returns the verified session, or null. */
export async function getSession(): Promise<Session | null> {
  const store = await cookies()
  return parse(store.get(SESSION_COOKIE)?.value)
}

/** Ends the session. Call from a server action only. */
export async function deleteSession(): Promise<void> {
  const store = await cookies()
  store.delete(SESSION_COOKIE)
}
