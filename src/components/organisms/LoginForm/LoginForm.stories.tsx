import type { Meta, StoryObj } from "@storybook/nextjs-vite"
import { expect, fn, userEvent, within } from "storybook/test"

import { LoginForm } from "./LoginForm"

const VALID = { username: "ali@example.com", password: "s3cret-pass" }

/** Fills the form with valid values and submits it. */
async function fillAndSubmit(canvasElement: HTMLElement) {
  const canvas = within(canvasElement)
  await userEvent.type(canvas.getByLabelText(/نام کاربری/), VALID.username)
  await userEvent.type(canvas.getByLabelText(/رمز عبور/), VALID.password)
  await userEvent.click(canvas.getByRole("button", { name: /ورود/ }))
  return canvas
}

const meta = {
  title: "Organisms/LoginForm",
  component: LoginForm,
  tags: ["autodocs"],
  args: { onSubmit: fn(async () => {}) },
  decorators: [
    (Story) => (
      <div className="w-80">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof LoginForm>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const ValidationErrors: Story = {
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement)
    await userEvent.click(canvas.getByRole("button", { name: /ورود/ }))
    await expect(await canvas.findAllByRole("alert")).toHaveLength(2)
    await expect(args.onSubmit).not.toHaveBeenCalled()
  },
}

/** Request never resolves: button stays disabled with a spinner. */
export const Loading: Story = {
  args: { onSubmit: fn(() => new Promise<void>(() => {})) },
  play: async ({ canvasElement, args }) => {
    const canvas = await fillAndSubmit(canvasElement)
    const button = canvas.getByRole("button", { name: /ورود/ })
    await expect(button).toBeDisabled()
    await expect(button).toHaveAttribute("aria-busy", "true")
    await expect(args.onSubmit).toHaveBeenCalledTimes(1)
  },
}

export const SubmitError: Story = {
  args: { onSubmit: fn(async () => Promise.reject(new Error("401"))) },
  play: async ({ canvasElement }) => {
    const canvas = await fillAndSubmit(canvasElement)
    await expect(await canvas.findByText(/ورود ناموفق بود/)).toBeInTheDocument()
  },
}
