import type { Meta, StoryObj } from "@storybook/nextjs-vite"
import { ArrowRightIcon, MailIcon } from "lucide-react"

import { Button, type ButtonSize, type ButtonVariant } from "./Button"

const VARIANTS: ButtonVariant[] = [
  "default",
  "secondary",
  "outline",
  "ghost",
  "destructive",
  "link",
]
const TEXT_SIZES: ButtonSize[] = ["xs", "sm", "default", "lg"]
const ICON_SIZES: ButtonSize[] = ["icon-xs", "icon-sm", "icon", "icon-lg"]

const meta = {
  title: "Atoms/Button",
  component: Button,
  tags: ["autodocs"],
  args: { children: "ذخیره", variant: "default", size: "default" },
  argTypes: {
    variant: { control: "select", options: VARIANTS },
    size: { control: "select", options: [...TEXT_SIZES, ...ICON_SIZES] },
    loading: { control: "boolean" },
    disabled: { control: "boolean" },
  },
} satisfies Meta<typeof Button>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const Variants: Story = {
  render: (args) => (
    <div className="flex flex-wrap items-center gap-3">
      {VARIANTS.map((variant) => (
        <Button key={variant} {...args} variant={variant}>
          {variant}
        </Button>
      ))}
    </div>
  ),
}

export const Sizes: Story = {
  render: (args) => (
    <div className="flex flex-wrap items-center gap-3">
      {TEXT_SIZES.map((size) => (
        <Button key={size} {...args} size={size}>
          {size}
        </Button>
      ))}
      {ICON_SIZES.map((size) => (
        <Button key={size} {...args} size={size} aria-label="ایمیل">
          <MailIcon />
        </Button>
      ))}
    </div>
  ),
}

/** Directional icons flip in RTL via `rtl:rotate-180`. */
export const WithDirectionalIcon: Story = {
  args: {
    children: (
      <>
        ادامه
        <ArrowRightIcon data-icon="inline-end" className="rtl:rotate-180" />
      </>
    ),
  },
}

export const Disabled: Story = { args: { disabled: true } }

export const Loading: Story = {
  args: { loading: true, children: "در حال ذخیره" },
}

/** `asChild` renders the child element (e.g. a link) with button styles. */
export const AsLink: Story = {
  args: {
    asChild: true,
    children: <a href="#login">ورود یا ثبت‌نام</a>,
  },
}
