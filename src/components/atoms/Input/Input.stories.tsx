import type { Meta, StoryObj } from "@storybook/nextjs-vite"

import { Input, type InputSize } from "./Input"

const SIZES: InputSize[] = ["sm", "default", "lg"]

const meta = {
  title: "Atoms/Input",
  component: Input,
  tags: ["autodocs"],
  args: { placeholder: "نام خود را وارد کنید", "aria-label": "نام" },
  argTypes: {
    size: { control: "inline-radio", options: SIZES },
    type: { control: "select", options: ["text", "email", "password", "tel"] },
  },
  decorators: [
    (Story) => (
      <div className="w-72">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof Input>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const Sizes: Story = {
  render: (args) => (
    <div className="flex flex-col gap-3">
      {SIZES.map((size) => (
        <Input
          key={size}
          {...args}
          size={size}
          placeholder={`اندازه ${size}`}
        />
      ))}
    </div>
  ),
}

export const Password: Story = {
  args: { type: "password", placeholder: "رمز عبور" },
}

/** Numbers / emails stay LTR inside an RTL page. */
export const LtrValue: Story = {
  args: { type: "email", dir: "ltr", defaultValue: "user@example.com" },
}

export const Invalid: Story = {
  args: { invalid: true, defaultValue: "مقدار نامعتبر" },
}

export const Disabled: Story = {
  args: { disabled: true, defaultValue: "غیرفعال" },
}
