// Shared by proxy.ts (optimistic check) and the server-only session module.
export const SESSION_COOKIE = "quera_session"
export const LOGIN_PATH = "/login"
export const AFTER_LOGIN_PATH = "/account"

/** Digits in the login one-time code. */
export const OTP_LENGTH = 6
