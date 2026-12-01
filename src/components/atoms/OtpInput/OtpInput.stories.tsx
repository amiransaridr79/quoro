import * as React from "react"
import type { Meta, StoryObj } from "@storybook/nextjs-vite"
import { expect, fn, userEvent, within } from "storybook/test"

import { OtpInput, type OtpInputProps, type OtpInputSize } from "./OtpInput"

const SIZES: OtpInputSize[] = ["sm", "default", "lg"]

/** Keeps the value in local state so the controlled input is interactive. */
function ControlledOtp(props: OtpInputProps) {
  const [value, setValue] = React.useState(props.value)
  return (
    <OtpInput
      {...props}
      value={value}
      onChange={(next) => {
        setValue(next)
        props.onChange(next)
      }}
    />
  )
}

const meta = {
  title: "Atoms/OtpInput",
  component: OtpInput,
  tags: ["autodocs"],
  args: {
    value: "",
    onChange: fn(),
    onComplete: fn(),
    "aria-label": "کد تأیید",
  },
  argTypes: {
    size: { control: "inline-radio", options: SIZES },
    length: { control: { type: "number", min: 4, max: 8 } },
  },
  render: (args) => <ControlledOtp {...args} />,
} satisfies Meta<typeof OtpInput>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const Sizes: Story = {
  render: (args) => (
    <div className="flex flex-col gap-4">
      {SIZES.map((size) => (
        <ControlledOtp
          key={size}
          {...args}
          size={size}
          aria-label={`کد تأیید ${size}`}
        />
      ))}
    </div>
  ),
}

export const FiveDigits: Story = { args: { length: 5 } }

export const Filled: Story = { args: { value: "123456" } }

export const Invalid: Story = { args: { value: "123456", invalid: true } }

export const Disabled: Story = { args: { value: "12", disabled: true } }

/** Persian digits typed on a Persian keyboard are normalized to Latin. */
export const PersianDigits: Story = {
  play: async ({ canvasElement, args }) => {
    const input = within(canvasElement).getByRole("textbox")
    await userEvent.type(input, "۱۲۳۴۵۶")
    await expect(args.onComplete).toHaveBeenCalledWith("123456")
  },
}
