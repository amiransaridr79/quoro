"use client"

import * as React from "react"

import { Button } from "@/components/atoms/Button"
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/atoms/Card"
import { AvatarPicker } from "@/components/molecules/AvatarPicker"
import { FormField } from "@/components/molecules/FormField"
import { ImageCropDialog } from "@/components/molecules/ImageCropDialog"
import { useObjectUrl } from "@/hooks/use-object-url"
import { AVATAR_MAX_LENGTH, NAME_MAX, validateName } from "@/lib/account/rules"
import type { Profile } from "@/lib/account/types"
import { runAction, type ActionResult } from "@/lib/action-result"
import { toPersianDigits } from "@/lib/digits"
import {
  cropImageToDataUrl,
  ImageError,
  openImageFile,
  type CropArea,
} from "@/lib/image"
import { formatIranMobile } from "@/lib/phone"
import { cn } from "@/lib/utils"

export type ProfileFormProps = {
  profile: Profile
  onSaveName: (name: string) => Promise<ActionResult>
  /** Data URL of the cropped WebP (JPEG fallback) image, or null to remove. */
  onChangeAvatar: (avatarUrl: string | null) => Promise<ActionResult>
  className?: string
}

const IMAGE_ERRORS = {
  UNSUPPORTED: "این فایل تصویر قابل استفاده نیست. تصویر دیگری انتخاب کنید.",
  TOO_LARGE: "حجم این تصویر خیلی زیاد است. تصویر دیگری انتخاب کنید.",
} as const

/** Maps an image failure to a user-facing message. */
function imageErrorMessage(error: unknown): string {
  return error instanceof ImageError
    ? IMAGE_ERRORS[error.code]
    : IMAGE_ERRORS.UNSUPPORTED
}

/** Profile editor: avatar (add/change/remove) and display name. */
function ProfileForm({
  profile,
  onSaveName,
  onChangeAvatar,
  className,
}: ProfileFormProps) {
  const [nameError, setNameError] = React.useState<string | null>(null)
  const [avatarError, setAvatarError] = React.useState<string | null>(null)
  const [savingName, setSavingName] = React.useState(false)
  const [savedName, setSavedName] = React.useState(false)
  const [avatarBusy, setAvatarBusy] = React.useState(false)

  async function handleName(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (savingName) return
    const name = String(
      new FormData(event.currentTarget).get("name") ?? ""
    ).trim()
    const invalid = validateName(name)
    setSavedName(false)
    setNameError(invalid)
    if (invalid) return

    setSavingName(true)
    const result = await runAction(() => onSaveName(name))
    setSavingName(false)
    if (!result.ok) return setNameError(result.message)
    setSavedName(true)
  }

  const cropSource = useObjectUrl()

  /** Opens the chosen file (any format, HEIC decoded) in the cropper. */
  async function openForCrop(file: File) {
    if (avatarBusy) return
    setAvatarError(null)
    setAvatarBusy(true)
    try {
      cropSource.replace(await openImageFile(file))
    } catch (error) {
      setAvatarError(imageErrorMessage(error))
    } finally {
      setAvatarBusy(false)
    }
  }

  /** Crops + shrinks to WebP, then saves; the cropper closes only on success. */
  async function saveCropped(area: CropArea) {
    if (avatarBusy || !cropSource.url) return
    setAvatarError(null)
    setAvatarBusy(true)
    try {
      const avatarUrl = await cropImageToDataUrl({
        src: cropSource.url,
        area,
        maxLength: AVATAR_MAX_LENGTH,
      })
      const result = await runAction(() => onChangeAvatar(avatarUrl))
      if (!result.ok) return setAvatarError(result.message)
      cropSource.replace(null)
    } catch (error) {
      setAvatarError(imageErrorMessage(error))
    } finally {
      setAvatarBusy(false)
    }
  }

  async function removeAvatar() {
    if (avatarBusy) return
    setAvatarError(null)
    setAvatarBusy(true)
    const result = await runAction(() => onChangeAvatar(null))
    setAvatarBusy(false)
    if (!result.ok) setAvatarError(result.message)
  }

  return (
    <Card className={cn(className)}>
      <CardHeader>
        <CardTitle>
          <h2>اطلاعات کاربری</h2>
        </CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col gap-6">
        <div className="flex flex-col gap-2">
          <AvatarPicker
            name={profile.name}
            src={profile.avatarUrl}
            busy={avatarBusy}
            onSelect={openForCrop}
            onRemove={removeAvatar}
          />
          <ImageCropDialog
            src={cropSource.url}
            busy={avatarBusy}
            error={cropSource.url ? avatarError : null}
            title="برش تصویر پروفایل"
            onConfirm={saveCropped}
            onCancel={() => {
              setAvatarError(null)
              cropSource.replace(null)
            }}
          />
          {avatarError && !cropSource.url && (
            <p role="alert" className="text-center text-xs text-destructive">
              {avatarError}
            </p>
          )}
        </div>

        <form noValidate onSubmit={handleName} className="flex flex-col gap-4">
          <FormField
            name="name"
            label="نام و نام خانوادگی"
            autoComplete="name"
            size="lg"
            placeholder="مثلاً علی رضایی"
            defaultValue={profile.name}
            maxLength={NAME_MAX}
            required
            readOnly={savingName}
            error={nameError ?? undefined}
            onChange={() => setSavedName(false)}
          />
          <p className="text-sm text-muted-foreground">
            شماره موبایل:{" "}
            <bdi dir="ltr" className="font-medium text-foreground">
              {toPersianDigits(formatIranMobile(profile.mobile))}
            </bdi>
          </p>
          <Button
            type="submit"
            size="lg"
            loading={savingName}
            className="h-11 w-full text-base"
          >
            ذخیره نام
          </Button>
          <p
            role="status"
            className="min-h-5 text-center text-sm text-muted-foreground"
          >
            {savedName ? "نام شما ذخیره شد." : ""}
          </p>
        </form>
      </CardContent>
    </Card>
  )
}

export { ProfileForm }
