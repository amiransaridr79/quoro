import type { Meta, StoryObj } from "@storybook/nextjs-vite"
import { expect, fn, userEvent, waitFor, within } from "storybook/test"

import { OtpVerifyForm } from "./OtpVerifyForm"

/** Types a code into the OTP input. */
async function typeCode(canvasElement: HTMLElement, code: string) {
  const canvas = within(canvasElement)
  await userEvent.type(canvas.getByRole("textbox", { name: /کد تأیید/ }), code)
  return canvas
}

const meta = {
  title: "Organisms/OtpVerifyForm",
  component: OtpVerifyForm,
  tags: ["autodocs"],
  globals: { viewport: { value: "mobile1", isRotated: false } },
  args: {
    mobile: "09123456789",
    onVerify: fn(async () => {}),
    onResend: fn(async () => 120),
    onEditMobile: fn(),
    resendAfterSeconds: 120,
  },
  decorators: [
    (Story) => (
      <div className="w-full max-w-sm p-4">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof OtpVerifyForm>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const FiveDigitCode: Story = { args: { codeLength: 5 } }

/** Countdown finished: the resend link is available. */
export const CanResend: Story = { args: { resendAfterSeconds: 0 } }

/** Filling every slot submits automatically. */
export const AutoSubmit: Story = {
  play: async ({ canvasElement, args }) => {
    await typeCode(canvasElement, "123456")
    await expect(args.onVerify).toHaveBeenCalledTimes(1)
    await expect(args.onVerify).toHaveBeenCalledWith("123456")
  },
}

/** Verify never resolves: input and buttons stay disabled. */
export const Verifying: Story = {
  args: { onVerify: fn(() => new Promise<void>(() => {})) },
  play: async ({ canvasElement }) => {
    const canvas = await typeCode(canvasElement, "123456")
    await expect(
      canvas.getByRole("button", { name: /تأیید و ورود/ })
    ).toBeDisabled()
  },
}

export const WrongCode: Story = {
  args: { onVerify: fn(async () => Promise.reject(new Error("INVALID_OTP"))) },
  play: async ({ canvasElement }) => {
    const canvas = await typeCode(canvasElement, "000000")
    await expect(await canvas.findByRole("alert")).toBeInTheDocument()
  },
}

export const Resend: Story = {
  args: { resendAfterSeconds: 0 },
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement)
    await userEvent.click(canvas.getByRole("button", { name: /ارسال مجدد کد/ }))
    await expect(args.onResend).toHaveBeenCalledTimes(1)
    await expect(await canvas.findByText(/ارسال مجدد تا/)).toBeInTheDocument()
  },
}

/** Android Chrome WebOTP: the code from the SMS is filled and submitted automatically (API mocked). */
export const SmsAutofill: Story = {
  beforeEach: () => {
    const win = window as unknown as Record<string, unknown>
    const hadOtpCredential = "OTPCredential" in win
    const originalGet = navigator.credentials.get.bind(navigator.credentials)
    win.OTPCredential = win.OTPCredential ?? function OTPCredential() {}
    navigator.credentials.get = async () =>
      ({ code: "۱۲۳۴۵۶", type: "otp", id: "" }) as unknown as Credential
    return () => {
      navigator.credentials.get = originalGet
      if (!hadOtpCredential) delete win.OTPCredential
    }
  },
  play: async ({ args }) => {
    await waitFor(() => expect(args.onVerify).toHaveBeenCalledWith("123456"))
  },
}
