"use client"

import * as React from "react"
import { CameraIcon, Trash2Icon } from "lucide-react"

import { Avatar } from "@/components/atoms/Avatar"
import { Button } from "@/components/atoms/Button"
import { IMAGE_ACCEPT } from "@/lib/image"
import { cn } from "@/lib/utils"

export type AvatarPickerProps = {
  name?: string
  src?: string | null
  /** Called with the chosen image file. */
  onSelect: (file: File) => void
  onRemove: () => void
  /** Upload in progress: buttons disabled, spinner shown. */
  busy?: boolean
  className?: string
}

/** Avatar with "choose image" and "remove" actions (opens camera/gallery on mobile). */
function AvatarPicker({
  name = "",
  src = null,
  onSelect,
  onRemove,
  busy = false,
  className,
}: AvatarPickerProps) {
  const fileInputRef = React.useRef<HTMLInputElement>(null)

  function handleChange(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.currentTarget.files?.[0]
    // Reset so choosing the same file again still fires onChange.
    event.currentTarget.value = ""
    if (file) onSelect(file)
  }

  return (
    <div className={cn("flex flex-col items-center gap-3", className)}>
      <Avatar src={src} name={name} size="xl" />
      <input
        ref={fileInputRef}
        type="file"
        accept={IMAGE_ACCEPT}
        className="sr-only"
        tabIndex={-1}
        aria-hidden
        onChange={handleChange}
      />
      <div className="flex gap-2">
        <Button
          type="button"
          variant="outline"
          className="h-11"
          loading={busy}
          onClick={() => fileInputRef.current?.click()}
        >
          {!busy && <CameraIcon data-icon="inline-start" aria-hidden />}
          {src ? "تغییر تصویر" : "افزودن تصویر"}
        </Button>
        {src && (
          <Button
            type="button"
            variant="ghost"
            className="h-11"
            disabled={busy}
            onClick={onRemove}
          >
            <Trash2Icon data-icon="inline-start" aria-hidden />
            حذف
          </Button>
        )}
      </div>
    </div>
  )
}

export { AvatarPicker }
