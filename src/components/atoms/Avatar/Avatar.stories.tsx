import type { Meta, StoryObj } from "@storybook/nextjs-vite"

import { Avatar, type AvatarSize } from "./Avatar"

const SIZES: AvatarSize[] = ["sm", "default", "lg", "xl"]

// Tiny inline image so stories work offline.
const SAMPLE_IMAGE =
  "data:image/svg+xml;utf8," +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" fill="#64748b"/><circle cx="32" cy="24" r="12" fill="#e2e8f0"/><rect x="12" y="40" width="40" height="24" rx="12" fill="#e2e8f0"/></svg>'
  )

const meta = {
  title: "Atoms/Avatar",
  component: Avatar,
  tags: ["autodocs"],
  args: { name: "علی رضایی", size: "lg" },
  argTypes: { size: { control: "inline-radio", options: SIZES } },
} satisfies Meta<typeof Avatar>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const WithImage: Story = { args: { src: SAMPLE_IMAGE } }

export const NoName: Story = { args: { name: "" } }

export const Sizes: Story = {
  render: (args) => (
    <div className="flex items-center gap-3">
      {SIZES.map((size) => (
        <Avatar key={size} {...args} size={size} />
      ))}
    </div>
  ),
}
