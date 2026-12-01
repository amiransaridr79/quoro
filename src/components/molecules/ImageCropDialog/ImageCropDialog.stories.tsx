import type { Meta, StoryObj } from "@storybook/nextjs-vite"
import { expect, fn, screen, userEvent, waitFor, within } from "storybook/test"

import { ImageCropDialog } from "./ImageCropDialog"

/** Landscape 800×500 sample so the square crop is visibly smaller than the image. */
const SAMPLE_IMAGE =
  "data:image/svg+xml;utf8," +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" width="800" height="500" viewBox="0 0 800 500"><rect width="800" height="500" fill="#0f766e"/><circle cx="400" cy="210" r="110" fill="#ccfbf1"/><rect x="230" y="340" width="340" height="160" rx="80" fill="#ccfbf1"/></svg>'
  )

const meta = {
  title: "Molecules/ImageCropDialog",
  component: ImageCropDialog,
  tags: ["autodocs"],
  globals: { viewport: { value: "mobile1", isRotated: false } },
  args: { src: SAMPLE_IMAGE, onConfirm: fn(), onCancel: fn() },
} satisfies Meta<typeof ImageCropDialog>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const Busy: Story = { args: { busy: true } }

export const Closed: Story = { args: { src: null } }

/** Confirm returns a centred square in source pixels (500×500 of an 800×500 image). */
export const Confirms: Story = {
  play: async ({ args }) => {
    const dialog = await screen.findByRole("dialog")
    const save = within(dialog).getByRole("button", { name: /ذخیره تصویر/ })
    await waitFor(async () => {
      await userEvent.click(save)
      await expect(args.onConfirm).toHaveBeenCalled()
    })
    const [area] = args.onConfirm.mock.calls[0]!
    await expect(area).toMatchObject({ x: 150, y: 0, width: 500, height: 500 })
  },
}

/** Zooming in shrinks the selected square. */
export const ZoomIn: Story = {
  play: async ({ args }) => {
    const dialog = await screen.findByRole("dialog")
    await userEvent.click(
      within(dialog).getByRole("button", { name: "بزرگ‌تر" })
    )
    await expect(
      within(dialog).getByRole("slider", { name: "بزرگ‌نمایی" })
    ).toHaveAttribute("aria-valuenow", "1.5")
    await waitFor(async () => {
      await userEvent.click(
        within(dialog).getByRole("button", { name: /ذخیره تصویر/ })
      )
      await expect(args.onConfirm).toHaveBeenCalled()
    })
    const [area] = args.onConfirm.mock.calls.at(-1)!
    await expect(Math.round(area.width)).toBeLessThan(500)
  },
}

export const Cancels: Story = {
  play: async ({ args }) => {
    const dialog = await screen.findByRole("dialog")
    await userEvent.click(
      within(dialog).getByRole("button", { name: "انصراف" })
    )
    await expect(args.onCancel).toHaveBeenCalled()
    await expect(args.onConfirm).not.toHaveBeenCalled()
  },
}

export const WithError: Story = {
  args: { error: "ذخیره‌ی تصویر ناموفق بود. دوباره تلاش کنید." },
}
