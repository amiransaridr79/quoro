import type { Meta, StoryObj } from "@storybook/nextjs-vite"

import { FormField } from "./FormField"

const meta = {
  title: "Molecules/FormField",
  component: FormField,
  tags: ["autodocs"],
  args: { label: "نام کاربری", placeholder: "مثلاً ali_rezaei" },
  argTypes: {
    size: { control: "inline-radio", options: ["sm", "default", "lg"] },
  },
  decorators: [
    (Story) => (
      <div className="w-72">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof FormField>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const Required: Story = { args: { required: true } }

export const WithDescription: Story = {
  args: { description: "فقط حروف انگلیسی، عدد و زیرخط مجاز است." },
}

export const WithError: Story = {
  args: { defaultValue: "a", error: "نام کاربری باید حداقل ۳ کاراکتر باشد." },
}

export const Sizes: Story = {
  render: (args) => (
    <div className="flex flex-col gap-4">
      <FormField {...args} size="sm" label="کوچک" />
      <FormField {...args} size="default" label="پیش‌فرض" />
      <FormField {...args} size="lg" label="بزرگ" />
    </div>
  ),
}

export const Disabled: Story = {
  args: { disabled: true, defaultValue: "غیرفعال" },
}
