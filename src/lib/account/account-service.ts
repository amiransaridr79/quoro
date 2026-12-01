import "server-only"

import { randomUUID } from "node:crypto"

import { tomanToRial } from "@/lib/money"

import type { Account, Transaction, TransactionType } from "./types"

/**
 * In-memory demo store (lost on server restart).
 * TODO: replace each function body with a call to the real backend API; keep the signatures.
 */

type Store = {
  accounts: Map<string, Account>
  /** Idempotency key → already handled (duplicate requests are ignored). */
  handledKeys: Set<string>
}

// Survive dev hot-reload by keeping the store on globalThis.
const globalStore = globalThis as typeof globalThis & { __accountStore?: Store }
const store: Store = (globalStore.__accountStore ??= {
  accounts: new Map(),
  handledKeys: new Set(),
})

const HOUR_MS = 60 * 60 * 1000

/** Builds a server-side transaction record (server time, never client time). */
function transaction(
  type: TransactionType,
  amountRial: number,
  status: Transaction["status"],
  createdAt = new Date()
): Transaction {
  return {
    id: randomUUID(),
    type,
    amountRial,
    status,
    createdAt: createdAt.toISOString(),
  }
}

/** New demo account with a little history so the wallet isn't empty. */
function seedAccount(mobile: string): Account {
  const now = Date.now()
  return {
    profile: { mobile, name: "", avatarUrl: null },
    wallet: {
      balanceRial: tomanToRial(350_000),
      transactions: [
        transaction(
          "withdrawal",
          tomanToRial(150_000),
          "completed",
          new Date(now - 26 * HOUR_MS)
        ),
        transaction(
          "deposit",
          tomanToRial(500_000),
          "completed",
          new Date(now - 72 * HOUR_MS)
        ),
      ],
    },
  }
}

/** Returns the account for a mobile, creating it on first login. */
export async function getAccount(mobile: string): Promise<Account> {
  let account = store.accounts.get(mobile)
  if (!account) {
    account = seedAccount(mobile)
    store.accounts.set(mobile, account)
  }
  return account
}

/** Updates the display name. */
export async function updateName(mobile: string, name: string): Promise<void> {
  const account = await getAccount(mobile)
  account.profile.name = name
}

/** Sets or removes (null) the avatar. */
export async function updateAvatar(
  mobile: string,
  avatarUrl: string | null
): Promise<void> {
  const account = await getAccount(mobile)
  account.profile.avatarUrl = avatarUrl
}

/** True when a request with this idempotency key was already processed (a retry). */
export async function isProcessed(idempotencyKey: string): Promise<boolean> {
  return store.handledKeys.has(idempotencyKey)
}

/** Runs `operation` once per idempotency key; repeats are no-ops. */
async function once(
  key: string,
  operation: () => Promise<void>
): Promise<void> {
  if (store.handledKeys.has(key)) return
  store.handledKeys.add(key)
  await operation()
}

/**
 * Demo deposit: completes immediately.
 * Real flow: create a payment at the gateway and redirect the user there.
 */
export async function deposit(
  mobile: string,
  amountRial: number,
  idempotencyKey: string
) {
  await once(idempotencyKey, async () => {
    const account = await getAccount(mobile)
    account.wallet.balanceRial += amountRial
    account.wallet.transactions.unshift(
      transaction("deposit", amountRial, "completed")
    )
  })
}

/** Withdrawal request: amount is held from the balance and stays "pending" until processed. */
export async function requestWithdrawal(
  mobile: string,
  request: { amountRial: number; sheba: string; idempotencyKey: string }
) {
  await once(request.idempotencyKey, async () => {
    const account = await getAccount(mobile)
    account.wallet.balanceRial -= request.amountRial
    account.wallet.transactions.unshift(
      transaction("withdrawal", request.amountRial, "pending")
    )
  })
}
