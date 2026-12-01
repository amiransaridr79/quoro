import type { Meta, StoryObj } from "@storybook/nextjs-vite"
import { fn } from "storybook/test"

import { LoginForm } from "@/components/organisms/LoginForm"
import { PhoneLoginForm } from "@/components/organisms/PhoneLoginForm"

import { AuthLayout } from "./AuthLayout"

/** Placeholder block standing in for real page content. */
function Placeholder() {
  return (
    <div className="flex h-40 items-center justify-center rounded-lg border border-dashed text-sm text-muted-foreground">
      محتوای صفحه
    </div>
  )
}

const meta = {
  title: "Templates/AuthLayout",
  component: AuthLayout,
  tags: ["autodocs"],
  parameters: { layout: "fullscreen" },
  globals: { viewport: { value: "mobile1", isRotated: false } },
  args: {
    title: "عنوان صفحه",
    description: "توضیح کوتاه درباره‌ی این صفحه",
    children: <Placeholder />,
  },
} satisfies Meta<typeof AuthLayout>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const WithFooter: Story = {
  args: { footer: "متن یا لینک‌های پایین کارت" },
}

export const WithLoginForm: Story = {
  args: {
    title: "ورود به حساب",
    description: "برای ادامه وارد حساب کاربری خود شوید.",
    children: <LoginForm onSubmit={fn(async () => {})} />,
  },
}

export const WithPhoneLoginForm: Story = {
  args: {
    title: "ورود یا ثبت‌نام",
    description: "برای ادامه، شماره موبایل خود را وارد کنید.",
    children: <PhoneLoginForm onSubmit={fn(async () => {})} />,
  },
}

/** From `sm` up the content becomes a centered card. */
export const Desktop: Story = {
  globals: { viewport: { value: "desktop", isRotated: false } },
  args: { footer: "متن یا لینک‌های پایین کارت" },
}
