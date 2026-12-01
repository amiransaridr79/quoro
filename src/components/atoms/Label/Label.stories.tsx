import type { Meta, StoryObj } from "@storybook/nextjs-vite"

import { Label } from "./Label"

const meta = {
  title: "Atoms/Label",
  component: Label,
  tags: ["autodocs"],
  args: { children: "نام کاربری" },
} satisfies Meta<typeof Label>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const Required: Story = { args: { required: true } }

/** Disabled look comes from a parent `group` with `data-disabled="true"`. */
export const Disabled: Story = {
  decorators: [
    (Story) => (
      <div className="group" data-disabled="true">
        <Story />
      </div>
    ),
  ],
}
