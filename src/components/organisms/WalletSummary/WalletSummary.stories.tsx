import type { Meta, StoryObj } from "@storybook/nextjs-vite"

import { WalletSummary } from "./WalletSummary"

const meta = {
  title: "Organisms/WalletSummary",
  component: WalletSummary,
  tags: ["autodocs"],
  globals: { viewport: { value: "mobile1", isRotated: false } },
  args: {
    balanceRial: 3_500_000,
    depositHref: "#deposit",
    withdrawHref: "#withdraw",
  },
  decorators: [
    (Story) => (
      <div className="w-full max-w-md p-4">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof WalletSummary>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const Empty: Story = { args: { balanceRial: 0 } }

export const LargeBalance: Story = { args: { balanceRial: 1_234_567_890 } }
