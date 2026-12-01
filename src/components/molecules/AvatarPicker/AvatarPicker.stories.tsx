import type { Meta, StoryObj } from "@storybook/nextjs-vite"
import { expect, fn, userEvent, within } from "storybook/test"

import { AvatarPicker } from "./AvatarPicker"

const SAMPLE_IMAGE =
  "data:image/svg+xml;utf8," +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" fill="#64748b"/><circle cx="32" cy="24" r="12" fill="#e2e8f0"/></svg>'
  )

const meta = {
  title: "Molecules/AvatarPicker",
  component: AvatarPicker,
  tags: ["autodocs"],
  args: { name: "علی رضایی", onSelect: fn(), onRemove: fn() },
} satisfies Meta<typeof AvatarPicker>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const WithImage: Story = { args: { src: SAMPLE_IMAGE } }

export const Busy: Story = { args: { src: SAMPLE_IMAGE, busy: true } }

export const SelectsFile: Story = {
  play: async ({ canvasElement, args }) => {
    const input =
      canvasElement.querySelector<HTMLInputElement>('input[type="file"]')
    const file = new File(["x"], "me.png", { type: "image/png" })
    await userEvent.upload(input!, file)
    await expect(args.onSelect).toHaveBeenCalledWith(file)
  },
}

/** Accepts every image type, plus iPhone HEIC/HEIF (often sent without a MIME type). */
export const AcceptsAllImageFormats: Story = {
  play: async ({ canvasElement }) => {
    const input =
      canvasElement.querySelector<HTMLInputElement>('input[type="file"]')
    await expect(input).toHaveAttribute("accept", "image/*,.heic,.heif")
  },
}

export const Removes: Story = {
  args: { src: SAMPLE_IMAGE },
  play: async ({ canvasElement, args }) => {
    await userEvent.click(
      within(canvasElement).getByRole("button", { name: /حذف/ })
    )
    await expect(args.onRemove).toHaveBeenCalled()
  },
}
