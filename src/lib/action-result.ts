/** Result of a server action. Errors carry a user-facing (Persian) message. */
export type ActionResult = { ok: true } | { ok: false; message: string }

export const ok = (): ActionResult => ({ ok: true })
export const fail = (message: string): ActionResult => ({ ok: false, message })

const NETWORK_ERROR = "ارتباط برقرار نشد. لطفاً دوباره تلاش کنید."

/** Calls an action and turns thrown errors (e.g. offline, server crash) into a failed result. */
export async function runAction(
  action: () => Promise<ActionResult>
): Promise<ActionResult> {
  try {
    return await action()
  } catch {
    return fail(NETWORK_ERROR)
  }
}
