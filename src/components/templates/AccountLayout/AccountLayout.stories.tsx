import type { Meta, StoryObj } from "@storybook/nextjs-vite"

import { Button } from "@/components/atoms/Button"

import { AccountLayout } from "./AccountLayout"

/** Placeholder block standing in for real page content. */
function Placeholder({ label }: { label: string }) {
  return (
    <div className="flex h-32 items-center justify-center rounded-xl border border-dashed bg-background text-sm text-muted-foreground">
      {label}
    </div>
  )
}

const meta = {
  title: "Templates/AccountLayout",
  component: AccountLayout,
  tags: ["autodocs"],
  parameters: { layout: "fullscreen" },
  globals: { viewport: { value: "mobile1", isRotated: false } },
  args: {
    title: "حساب کاربری",
    children: (
      <>
        <Placeholder label="بخش اول" />
        <Placeholder label="بخش دوم" />
      </>
    ),
  },
} satisfies Meta<typeof AccountLayout>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const WithActions: Story = {
  args: {
    actions: (
      <Button variant="ghost" className="h-11">
        خروج
      </Button>
    ),
  },
}

export const WithBack: Story = { args: { title: "برداشت وجه", backHref: "#" } }

export const Desktop: Story = {
  globals: { viewport: { value: "desktop", isRotated: false } },
}
