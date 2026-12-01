import type { Meta, StoryObj } from "@storybook/nextjs-vite"
import { expect, fn, userEvent, within } from "storybook/test"

import { DepositForm, type DepositFormProps } from "./DepositForm"

const meta = {
  title: "Organisms/DepositForm",
  component: DepositForm,
  tags: ["autodocs"],
  globals: { viewport: { value: "mobile1", isRotated: false } },
  args: {
    onSubmit: fn<DepositFormProps["onSubmit"]>(async () => ({
      ok: true,
    })),
  },
  decorators: [
    (Story) => (
      <div className="w-full max-w-md p-4">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof DepositForm>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

/** Persian or English digits → Persian display with separators; sent in Rial. */
export const TypedAmount: Story = {
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement)
    const input = canvas.getByLabelText(/مبلغ/)
    await userEvent.type(input, "۱۲۵000")
    await expect(input).toHaveValue("۱۲۵٬۰۰۰")
    await userEvent.click(canvas.getByRole("button", { name: /پرداخت/ }))
    await expect(args.onSubmit).toHaveBeenCalledWith(
      expect.objectContaining({ amountRial: 1_250_000 })
    )
  },
}

export const PresetAmount: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await userEvent.click(canvas.getByRole("button", { name: /۲۰۰٬۰۰۰ تومان/ }))
    await expect(canvas.getByLabelText(/مبلغ/)).toHaveValue("۲۰۰٬۰۰۰")
  },
}

export const BelowMinimum: Story = {
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement)
    await userEvent.type(canvas.getByLabelText(/مبلغ/), "500")
    await userEvent.click(canvas.getByRole("button", { name: /پرداخت/ }))
    await expect(await canvas.findByRole("alert")).toBeInTheDocument()
    await expect(args.onSubmit).not.toHaveBeenCalled()
  },
}

/** Retrying after a failure reuses the same idempotency key. */
export const RetryKeepsIdempotencyKey: Story = {
  args: {
    onSubmit: fn<DepositFormProps["onSubmit"]>(async () => ({
      ok: false,
      message: "پرداخت ناموفق بود.",
    })),
  },
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement)
    await userEvent.type(canvas.getByLabelText(/مبلغ/), "100000")
    const pay = canvas.getByRole("button", { name: /پرداخت/ })
    await userEvent.click(pay)
    await canvas.findByText("پرداخت ناموفق بود.")
    await userEvent.click(pay)
    const keys = args.onSubmit.mock.calls.map((call) => call[0]?.idempotencyKey)
    await expect(keys).toHaveLength(2)
    await expect(keys[1]).toBe(keys[0])
  },
}

/** Request in flight: button locked (no duplicate payment). */
export const Loading: Story = {
  args: {
    onSubmit: fn<DepositFormProps["onSubmit"]>(() => new Promise(() => {})),
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await userEvent.type(canvas.getByLabelText(/مبلغ/), "100000")
    await userEvent.click(canvas.getByRole("button", { name: /پرداخت/ }))
    await expect(canvas.getByRole("button", { name: /پرداخت/ })).toBeDisabled()
  },
}
