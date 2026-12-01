import type { Meta, StoryObj } from "@storybook/nextjs-vite"
import { CircleAlertIcon, CircleCheckIcon } from "lucide-react"

import { Alert, AlertDescription, AlertTitle } from "./Alert"

const meta = {
  title: "Atoms/Alert",
  component: Alert,
  tags: ["autodocs"],
  args: { variant: "default" },
  argTypes: {
    variant: { control: "inline-radio", options: ["default", "destructive"] },
  },
  decorators: [
    (Story) => (
      <div className="w-80">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof Alert>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
  render: (args) => (
    <Alert {...args} role="status">
      <CircleCheckIcon />
      <AlertTitle>درخواست ثبت شد</AlertTitle>
      <AlertDescription>درخواست برداشت شما در حال بررسی است.</AlertDescription>
    </Alert>
  ),
}

export const Destructive: Story = {
  args: { variant: "destructive" },
  render: (args) => (
    <Alert {...args}>
      <CircleAlertIcon />
      <AlertTitle>خطا</AlertTitle>
      <AlertDescription>پرداخت ناموفق بود.</AlertDescription>
    </Alert>
  ),
}
