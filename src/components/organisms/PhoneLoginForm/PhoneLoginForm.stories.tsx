import type { Meta, StoryObj } from "@storybook/nextjs-vite"
import { expect, fn, userEvent, within } from "storybook/test"

import { PhoneLoginForm } from "./PhoneLoginForm"

/** Types a mobile number and submits the form. */
async function typeAndSubmit(canvasElement: HTMLElement, mobile: string) {
  const canvas = within(canvasElement)
  await userEvent.type(canvas.getByLabelText(/شماره موبایل/), mobile)
  await userEvent.click(canvas.getByRole("button", { name: /دریافت کد/ }))
  return canvas
}

const meta = {
  title: "Organisms/PhoneLoginForm",
  component: PhoneLoginForm,
  tags: ["autodocs"],
  globals: { viewport: { value: "mobile1", isRotated: false } },
  args: { onSubmit: fn(async () => {}) },
  decorators: [
    (Story) => (
      <div className="w-full max-w-sm p-4">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof PhoneLoginForm>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const Prefilled: Story = { args: { defaultMobile: "09123456789" } }

/** Typed field value for a given input. */
async function typeMobile(canvasElement: HTMLElement, text: string) {
  const input =
    within(canvasElement).getByLabelText<HTMLInputElement>(/شماره موبایل/)
  await userEvent.type(input, text)
  return input
}

/** English digits are shown in Persian with the 0912 345 6789 pattern. */
export const EnglishDigits: Story = {
  play: async ({ canvasElement, args }) => {
    const input = await typeMobile(canvasElement, "09128791535")
    await expect(input).toHaveValue("۰۹۱۲ ۸۷۹ ۱۵۳۵")
    await userEvent.click(within(canvasElement).getByRole("button"))
    await expect(args.onSubmit).toHaveBeenCalledWith("09128791535")
  },
}

export const PersianDigits: Story = {
  play: async ({ canvasElement }) => {
    const input = await typeMobile(canvasElement, "۰۹۱۲۸۷۹۱۵۳۵")
    await expect(input).toHaveValue("۰۹۱۲ ۸۷۹ ۱۵۳۵")
  },
}

/** A number typed without the leading 0 gets one automatically. */
export const AddsLeadingZero: Story = {
  play: async ({ canvasElement }) => {
    const input = await typeMobile(canvasElement, "9128791535")
    await expect(input).toHaveValue("۰۹۱۲ ۸۷۹ ۱۵۳۵")
  },
}

/** Letters and symbols are ignored; at most 11 digits are kept. */
export const DigitsOnlyMax11: Story = {
  play: async ({ canvasElement }) => {
    const input = await typeMobile(canvasElement, "0912abc-879+15359999")
    await expect(input).toHaveValue("۰۹۱۲ ۸۷۹ ۱۵۳۵")
  },
}

/** Pasted/autofilled numbers with +98 are converted to 0. */
export const PastedCountryCode: Story = {
  play: async ({ canvasElement }) => {
    const input = within(canvasElement).getByLabelText(/شماره موبایل/)
    await userEvent.click(input)
    await userEvent.paste("+98 912 879 1535")
    await expect(input).toHaveValue("۰۹۱۲ ۸۷۹ ۱۵۳۵")
  },
}

export const InvalidMobile: Story = {
  play: async ({ canvasElement, args }) => {
    const canvas = await typeAndSubmit(canvasElement, "12345")
    await expect(await canvas.findByRole("alert")).toBeInTheDocument()
    await expect(args.onSubmit).not.toHaveBeenCalled()
  },
}

/** Request never resolves: button stays disabled with a spinner. */
export const Loading: Story = {
  args: { onSubmit: fn(() => new Promise<void>(() => {})) },
  play: async ({ canvasElement }) => {
    const canvas = await typeAndSubmit(canvasElement, "09123456789")
    await expect(
      canvas.getByRole("button", { name: /دریافت کد/ })
    ).toBeDisabled()
  },
}

export const RequestError: Story = {
  args: { onSubmit: fn(async () => Promise.reject(new Error("500"))) },
  play: async ({ canvasElement }) => {
    const canvas = await typeAndSubmit(canvasElement, "09123456789")
    await expect(await canvas.findByText(/ارسال کد ناموفق/)).toBeInTheDocument()
  },
}
