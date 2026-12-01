import type { Meta, StoryObj } from "@storybook/nextjs-vite"
import { expect, fn, screen, userEvent, waitFor, within } from "storybook/test"

import { ProfileForm, type ProfileFormProps } from "./ProfileForm"

const SAMPLE_IMAGE =
  "data:image/svg+xml;utf8," +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" fill="#64748b"/><circle cx="32" cy="24" r="12" fill="#e2e8f0"/></svg>'
  )

/** 600×400 test photo as SVG (decodes everywhere, no binary fixture needed). */
const PHOTO = new File(
  [
    '<svg xmlns="http://www.w3.org/2000/svg" width="600" height="400"><rect width="600" height="400" fill="#7c3aed"/><circle cx="300" cy="200" r="120" fill="#ede9fe"/></svg>',
  ],
  "photo.svg",
  { type: "image/svg+xml" }
)

/** Chooses `file` in the hidden avatar input. */
async function chooseFile(canvasElement: HTMLElement, file: File) {
  const input =
    canvasElement.querySelector<HTMLInputElement>('input[type="file"]')
  await userEvent.upload(input!, file)
}

const meta = {
  title: "Organisms/ProfileForm",
  component: ProfileForm,
  tags: ["autodocs"],
  globals: { viewport: { value: "mobile1", isRotated: false } },
  args: {
    profile: { mobile: "09128791535", name: "", avatarUrl: null },
    onSaveName: fn<ProfileFormProps["onSaveName"]>(async () => ({
      ok: true,
    })),
    onChangeAvatar: fn<ProfileFormProps["onChangeAvatar"]>(async () => ({
      ok: true,
    })),
  },
  decorators: [
    (Story) => (
      <div className="w-full max-w-md p-4">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof ProfileForm>

export default meta
type Story = StoryObj<typeof meta>

/** New user: no name or avatar yet. */
export const Default: Story = {}

export const Filled: Story = {
  args: {
    profile: {
      mobile: "09128791535",
      name: "علی رضایی",
      avatarUrl: SAMPLE_IMAGE,
    },
  },
}

export const SavesName: Story = {
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement)
    await userEvent.type(
      canvas.getByLabelText(/نام و نام خانوادگی/),
      "  مریم احمدی "
    )
    await userEvent.click(canvas.getByRole("button", { name: /ذخیره نام/ }))
    await expect(args.onSaveName).toHaveBeenCalledWith("مریم احمدی")
    await expect(await canvas.findByText(/ذخیره شد/)).toBeInTheDocument()
  },
}

export const NameTooShort: Story = {
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement)
    await userEvent.type(canvas.getByLabelText(/نام و نام خانوادگی/), "ع")
    await userEvent.click(canvas.getByRole("button", { name: /ذخیره نام/ }))
    await expect(await canvas.findByRole("alert")).toBeInTheDocument()
    await expect(args.onSaveName).not.toHaveBeenCalled()
  },
}

export const ServerError: Story = {
  args: {
    onSaveName: fn<ProfileFormProps["onSaveName"]>(async () => ({
      ok: false,
      message: "خطای سرور",
    })),
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await userEvent.type(canvas.getByLabelText(/نام و نام خانوادگی/), "علی")
    await userEvent.click(canvas.getByRole("button", { name: /ذخیره نام/ }))
    await expect(await canvas.findByText("خطای سرور")).toBeInTheDocument()
  },
}

export const RemovesAvatar: Story = {
  args: Filled.args,
  play: async ({ canvasElement, args }) => {
    await userEvent.click(
      within(canvasElement).getByRole("button", { name: /حذف/ })
    )
    await expect(args.onChangeAvatar).toHaveBeenCalledWith(null)
  },
}

/** Choose → crop dialog → save: sends a small 256×256 WebP data URL and closes. */
export const CropsAndSavesAvatar: Story = {
  play: async ({ canvasElement, args }) => {
    await chooseFile(canvasElement, PHOTO)
    const dialog = await screen.findByRole("dialog", { name: /برش تصویر/ })
    await waitFor(async () => {
      await userEvent.click(
        within(dialog).getByRole("button", { name: /ذخیره تصویر/ })
      )
      await expect(args.onChangeAvatar).toHaveBeenCalled()
    })
    const [avatarUrl] = args.onChangeAvatar.mock.calls[0]!
    await expect(avatarUrl).toMatch(/^data:image\/webp;base64,/)
    await expect(avatarUrl!.length).toBeLessThan(270_000)
    await waitFor(() =>
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument()
    )
  },
}

/** A file the browser can't decode shows an error and never opens the cropper. */
export const UnreadableImage: Story = {
  play: async ({ canvasElement, args }) => {
    await chooseFile(
      canvasElement,
      new File(["not an image"], "broken.png", { type: "image/png" })
    )
    const canvas = within(canvasElement)
    await expect(await canvas.findByRole("alert")).toHaveTextContent(
      /قابل استفاده نیست/
    )
    await expect(screen.queryByRole("dialog")).not.toBeInTheDocument()
    await expect(args.onChangeAvatar).not.toHaveBeenCalled()
  },
}

/** Saving fails → the cropper stays open and shows the server message. */
export const AvatarSaveFails: Story = {
  args: {
    onChangeAvatar: fn<ProfileFormProps["onChangeAvatar"]>(async () => ({
      ok: false,
      message: "ذخیره‌ی تصویر ناموفق بود.",
    })),
  },
  play: async ({ canvasElement }) => {
    await chooseFile(canvasElement, PHOTO)
    const dialog = await screen.findByRole("dialog")
    await waitFor(async () => {
      await userEvent.click(
        within(dialog).getByRole("button", { name: /ذخیره تصویر/ })
      )
      await expect(
        within(dialog).getByText("ذخیره‌ی تصویر ناموفق بود.")
      ).toBeInTheDocument()
    })
  },
}
