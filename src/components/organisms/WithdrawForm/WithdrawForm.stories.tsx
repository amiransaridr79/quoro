import type { Meta, StoryObj } from "@storybook/nextjs-vite"
import { expect, fn, userEvent, within } from "storybook/test"

import { WithdrawForm, type WithdrawFormProps } from "./WithdrawForm"

// Valid checksum (IBAN example); the last digit changed makes it invalid.
const VALID_SHEBA = "IR062960000000100324200001"
const INVALID_SHEBA = "IR062960000000100324200002"

/** Fills the amount + Sheba fields and submits. */
async function fill(canvasElement: HTMLElement, amount: string, sheba: string) {
  const canvas = within(canvasElement)
  await userEvent.type(canvas.getByLabelText(/مبلغ برداشت/), amount)
  await userEvent.click(canvas.getByLabelText(/شماره شبا/))
  await userEvent.paste(sheba)
  await userEvent.click(canvas.getByRole("button", { name: /ثبت درخواست/ }))
  return canvas
}

const meta = {
  title: "Organisms/WithdrawForm",
  component: WithdrawForm,
  tags: ["autodocs"],
  globals: { viewport: { value: "mobile1", isRotated: false } },
  args: {
    balanceRial: 3_500_000,
    onSubmit: fn<WithdrawFormProps["onSubmit"]>(async () => ({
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
} satisfies Meta<typeof WithdrawForm>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const EmptyBalance: Story = { args: { balanceRial: 0 } }

export const Submits: Story = {
  play: async ({ canvasElement, args }) => {
    const canvas = await fill(canvasElement, "100000", VALID_SHEBA)
    await expect(canvas.getByLabelText(/شماره شبا/)).toHaveValue(
      "IR06 2960 0000 0010 0324 2000 01"
    )
    await expect(args.onSubmit).toHaveBeenCalledWith(
      expect.objectContaining({
        amountRial: 1_000_000,
        sheba: "062960000000100324200001",
      })
    )
  },
}

export const WholeBalance: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await userEvent.click(canvas.getByRole("button", { name: /کل موجودی/ }))
    await expect(canvas.getByLabelText(/مبلغ برداشت/)).toHaveValue("۳۵۰٬۰۰۰")
  },
}

export const Errors: Story = {
  play: async ({ canvasElement, args }) => {
    const canvas = await fill(canvasElement, "900000", INVALID_SHEBA)
    await expect(await canvas.findByText(/بیشتر از موجودی/)).toBeInTheDocument()
    await expect(canvas.getByText(/شبا معتبر نیست/)).toBeInTheDocument()
    await expect(args.onSubmit).not.toHaveBeenCalled()
  },
}

export const Loading: Story = {
  args: {
    onSubmit: fn<WithdrawFormProps["onSubmit"]>(() => new Promise(() => {})),
  },
  play: async ({ canvasElement }) => {
    const canvas = await fill(canvasElement, "100000", VALID_SHEBA)
    await expect(
      canvas.getByRole("button", { name: /ثبت درخواست/ })
    ).toBeDisabled()
  },
}

/** Editing a field hides its old error right away. */
export const ErrorClearsOnEdit: Story = {
  play: async ({ canvasElement }) => {
    const canvas = await fill(canvasElement, "900000", VALID_SHEBA)
    await canvas.findByText(/بیشتر از موجودی/)
    await userEvent.type(canvas.getByLabelText(/مبلغ برداشت/), "{backspace}")
    await expect(canvas.queryByText(/بیشتر از موجودی/)).not.toBeInTheDocument()
  },
}
