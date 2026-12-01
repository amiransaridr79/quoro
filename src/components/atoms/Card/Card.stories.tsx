import type { Meta, StoryObj } from "@storybook/nextjs-vite"

import { Button } from "../Button"
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "./Card"

const meta = {
  title: "Atoms/Card",
  component: Card,
  tags: ["autodocs"],
  args: { size: "default" },
  argTypes: { size: { control: "inline-radio", options: ["sm", "default"] } },
  render: (args) => (
    <Card {...args} className="w-80">
      <CardHeader>
        <CardTitle>عنوان کارت</CardTitle>
        <CardDescription>توضیح کوتاه کارت</CardDescription>
        <CardAction>
          <Button variant="link" className="px-0">
            ویرایش
          </Button>
        </CardAction>
      </CardHeader>
      <CardContent>محتوای کارت</CardContent>
      <CardFooter>پاورقی</CardFooter>
    </Card>
  ),
} satisfies Meta<typeof Card>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const Small: Story = { args: { size: "sm" } }
