import type { Meta, StoryObj } from "@storybook/nextjs-vite"

import { TransactionItem } from "./TransactionItem"

const meta = {
  title: "Molecules/TransactionItem",
  component: TransactionItem,
  tags: ["autodocs"],
  args: {
    transaction: {
      id: "1",
      type: "deposit",
      amountRial: 5_000_000,
      status: "completed",
      createdAt: "2026-11-28T10:30:00Z",
    },
  },
  decorators: [
    (Story) => (
      <div className="w-80">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof TransactionItem>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const PendingWithdrawal: Story = {
  args: {
    transaction: {
      id: "2",
      type: "withdrawal",
      amountRial: 1_500_000,
      status: "pending",
      createdAt: "2026-11-30T18:05:00Z",
    },
  },
}

export const Failed: Story = {
  args: {
    transaction: {
      id: "3",
      type: "deposit",
      amountRial: 125_000_000,
      status: "failed",
      createdAt: "2026-11-01T08:00:00Z",
    },
  },
}
