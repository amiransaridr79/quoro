"use client"

import * as React from "react"
import Cropper, { type Area, type Point } from "react-easy-crop"
import { ZoomInIcon, ZoomOutIcon } from "lucide-react"

import { Button } from "@/components/atoms/Button"
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/atoms/Dialog"
import { Slider } from "@/components/atoms/Slider"
import type { CropArea } from "@/lib/image"

export type ImageCropDialogProps = {
  /** Object/data URL of the image to crop; the dialog is open while set. */
  src: string | null
  /** Called with the chosen square in source-image pixels. */
  onConfirm: (area: CropArea) => void
  onCancel: () => void
  /** Saving in progress: confirm shows a spinner, closing is blocked. */
  busy?: boolean
  /** Failure message shown inside the dialog (e.g. saving failed). */
  error?: string | null
  title?: string
}

const MIN_ZOOM = 1
const MAX_ZOOM = 4
const ZOOM_STEP = 0.1

/** Square, round-masked cropper for avatars: drag to move, pinch/scroll/slider to zoom. */
function ImageCropDialog({
  src,
  onConfirm,
  onCancel,
  busy = false,
  error = null,
  title = "برش تصویر",
}: ImageCropDialogProps) {
  const [crop, setCrop] = React.useState<Point>({ x: 0, y: 0 })
  const [zoom, setZoom] = React.useState(MIN_ZOOM)
  const [area, setArea] = React.useState<Area | null>(null)

  // New image → start centred and unzoomed (state reset during render, no effect needed).
  const [shownSrc, setShownSrc] = React.useState(src)
  if (src !== shownSrc) {
    setShownSrc(src)
    setCrop({ x: 0, y: 0 })
    setZoom(MIN_ZOOM)
    setArea(null)
  }

  const changeZoom = (next: number) =>
    setZoom(Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, next)))

  function handleConfirm() {
    if (busy || !area) return
    onConfirm(area)
  }

  return (
    <Dialog
      open={src !== null}
      onOpenChange={(open) => !open && !busy && onCancel()}
    >
      <DialogContent
        closeLabel={busy ? false : "بستن"}
        onInteractOutside={(event) => event.preventDefault()}
        className="gap-4"
      >
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>
            تصویر را جابه‌جا و بزرگ کنید تا داخل دایره قرار بگیرد.
          </DialogDescription>
        </DialogHeader>

        {/* Cropper math uses physical x, so keep this box LTR regardless of page direction. */}
        <div
          dir="ltr"
          className="relative aspect-square w-full overflow-hidden rounded-lg bg-muted"
        >
          {src && (
            <Cropper
              image={src}
              crop={crop}
              zoom={zoom}
              minZoom={MIN_ZOOM}
              maxZoom={MAX_ZOOM}
              aspect={1}
              cropShape="round"
              showGrid={false}
              onCropChange={setCrop}
              onZoomChange={setZoom}
              onCropComplete={(_, pixels) => setArea(pixels)}
              cropperProps={{
                role: "group",
                "aria-label": "ناحیه‌ی برش تصویر؛ با کلیدهای جهت جابه‌جا کنید",
              }}
              mediaProps={{ alt: "" }}
            />
          )}
        </div>

        <div className="flex items-center gap-2">
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="size-11"
            aria-label="کوچک‌تر"
            disabled={busy || zoom <= MIN_ZOOM}
            onClick={() => changeZoom(zoom - 0.5)}
          >
            <ZoomOutIcon aria-hidden />
          </Button>
          <Slider
            thumbLabel="بزرگ‌نمایی"
            min={MIN_ZOOM}
            max={MAX_ZOOM}
            step={ZOOM_STEP}
            value={[zoom]}
            disabled={busy}
            onValueChange={([next]) => changeZoom(next ?? MIN_ZOOM)}
            className="py-4"
          />
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="size-11"
            aria-label="بزرگ‌تر"
            disabled={busy || zoom >= MAX_ZOOM}
            onClick={() => changeZoom(zoom + 0.5)}
          >
            <ZoomInIcon aria-hidden />
          </Button>
        </div>

        {error && (
          <p role="alert" className="text-center text-sm text-destructive">
            {error}
          </p>
        )}

        <DialogFooter>
          <DialogClose asChild>
            <Button
              type="button"
              variant="outline"
              className="h-11 text-base"
              disabled={busy}
            >
              انصراف
            </Button>
          </DialogClose>
          <Button
            type="button"
            className="h-11 text-base"
            loading={busy}
            onClick={handleConfirm}
          >
            ذخیره تصویر
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

export { ImageCropDialog }
