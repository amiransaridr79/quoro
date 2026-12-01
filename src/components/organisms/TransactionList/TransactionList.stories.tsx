import type { Meta, StoryObj } from "@storybook/nextjs-vite"

import type { Transaction } from "@/lib/account/types"

import { TransactionList } from "./TransactionList"

const SAMPLE: Transaction[] = [
  {
    id: "1",
    type: "withdrawal",
    amountRial: 1_000_000,
    status: "pending",
    createdAt: "2026-11-30T18:05:00Z",
  },
  {
    id: "2",
    type: "deposit",
    amountRial: 5_000_000,
    status: "completed",
    createdAt: "2026-11-28T10:30:00Z",
  },
  {
    id: "3",
    type: "deposit",
    amountRial: 2_000_000,
    status: "failed",
    createdAt: "2026-11-20T07:15:00Z",
  },
]

const meta = {
  title: "Organisms/TransactionList",
  component: TransactionList,
  tags: ["autodocs"],
  globals: { viewport: { value: "mobile1", isRotated: false } },
  args: { transactions: SAMPLE },
  decorators: [
    (Story) => (
      <div className="w-full max-w-md p-4">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof TransactionList>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const Empty: Story = { args: { transactions: [] } }
