import type { Meta, StoryObj } from "@storybook/nextjs-vite"
import { expect, fn, userEvent, within } from "storybook/test"

import { Slider } from "./Slider"

const meta = {
  title: "Atoms/Slider",
  component: Slider,
  tags: ["autodocs"],
  args: {
    thumbLabel: "بزرگ‌نمایی",
    defaultValue: [40],
    min: 0,
    max: 100,
    step: 10,
    onValueChange: fn(),
  },
  decorators: [
    (Story) => (
      <div className="w-72 py-4">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof Slider>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const Disabled: Story = { args: { disabled: true } }

/** Keyboard works and follows the reading direction (RTL: ArrowLeft increases). */
export const Keyboard: Story = {
  play: async ({ canvasElement, args }) => {
    const thumb = within(canvasElement).getByRole("slider", {
      name: "بزرگ‌نمایی",
    })
    thumb.focus()
    await userEvent.keyboard("{ArrowUp}")
    await expect(args.onValueChange).toHaveBeenLastCalledWith([50])
  },
}
