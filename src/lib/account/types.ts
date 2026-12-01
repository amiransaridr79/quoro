export type Profile = {
  mobile: string
  name: string
  /** Image URL (or data URL in the demo store); null = no avatar. */
  avatarUrl: string | null
}

export type TransactionType = "deposit" | "withdrawal"
export type TransactionStatus = "completed" | "pending" | "failed"

export type Transaction = {
  id: string
  type: TransactionType
  /** Always positive, in Rial. */
  amountRial: number
  status: TransactionStatus
  /** UTC ISO string set by the server. */
  createdAt: string
}

export type Wallet = {
  balanceRial: number
  /** Newest first. */
  transactions: Transaction[]
}

export type Account = { profile: Profile; wallet: Wallet }
