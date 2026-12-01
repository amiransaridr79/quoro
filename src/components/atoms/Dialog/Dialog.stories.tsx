import type { Meta, StoryObj } from "@storybook/nextjs-vite"
import { expect, screen, userEvent, waitFor, within } from "storybook/test"

import { Button } from "@/components/atoms/Button"

import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "./Dialog"

const meta = {
  title: "Atoms/Dialog",
  component: DialogContent,
  tags: ["autodocs"],
  globals: { viewport: { value: "mobile1", isRotated: false } },
  render: (args) => (
    <Dialog>
      <DialogTrigger asChild>
        <Button className="h-11">باز کردن</Button>
      </DialogTrigger>
      <DialogContent {...args}>
        <DialogHeader>
          <DialogTitle>عنوان پنجره</DialogTitle>
          <DialogDescription>توضیح کوتاه درباره‌ی این پنجره.</DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <DialogClose asChild>
            <Button variant="outline" className="h-11">
              انصراف
            </Button>
          </DialogClose>
          <Button className="h-11">تأیید</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  ),
} satisfies Meta<typeof DialogContent>

export default meta
type Story = StoryObj<typeof meta>

/** Opens on click; the close button is labelled in Persian. */
export const Default: Story = {
  play: async ({ canvasElement }) => {
    await userEvent.click(within(canvasElement).getByRole("button"))
    const dialog = await screen.findByRole("dialog")
    await expect(dialog).toHaveAttribute("dir", "rtl")
    await userEvent.click(within(dialog).getByRole("button", { name: "بستن" }))
    await waitFor(() =>
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument()
    )
  },
}

export const WithoutCloseButton: Story = {
  args: { closeLabel: false },
  play: async ({ canvasElement }) => {
    await userEvent.click(within(canvasElement).getByRole("button"))
    const dialog = await screen.findByRole("dialog")
    await expect(
      within(dialog).queryByRole("button", { name: "بستن" })
    ).not.toBeInTheDocument()
  },
}
