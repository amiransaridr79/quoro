// Client-side image helpers for avatars: open any image format, crop, and shrink to WebP.

/** Pixel rectangle inside the source image. */
export type CropArea = { x: number; y: number; width: number; height: number }

export type ImageErrorCode = "TOO_LARGE" | "UNSUPPORTED"

/** Expected failure while opening/encoding an image (callers map the code to a message). */
export class ImageError extends Error {
  constructor(readonly code: ImageErrorCode) {
    super(code)
    this.name = "ImageError"
  }
}

/** Largest original file we try to open (phone photos are ~3–15 MB). */
export const MAX_SOURCE_BYTES = 40 * 1024 * 1024

/** `accept` value for avatar inputs: every image type, plus HEIC/HEIF by extension (often has no MIME). */
export const IMAGE_ACCEPT = "image/*,.heic,.heif"

const HEIC_TYPES = /^image\/hei[cf](-sequence)?$/i
const HEIC_NAME = /\.hei[cf]$/i

/** True for iPhone HEIC/HEIF photos (by MIME type or extension). */
function isHeicFile(file: File): boolean {
  return HEIC_TYPES.test(file.type) || HEIC_NAME.test(file.name)
}

/** Decodes HEIC to JPEG; the ~1 MB decoder is downloaded only when needed. */
async function heicToJpeg(file: File): Promise<Blob> {
  const { heicTo } = await import("heic-to/next")
  return heicTo({ blob: file, type: "image/jpeg", quality: 0.92 })
}

/** Loads a URL into an <img> and waits until it can be drawn. */
function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const image = new Image()
    image.decoding = "async"
    image.onload = () => resolve(image)
    image.onerror = () => reject(new ImageError("UNSUPPORTED"))
    image.src = src
  })
}

/**
 * Opens any image the browser can decode (JPEG, PNG, WebP, AVIF, GIF, BMP, SVG, ICO…)
 * plus HEIC/HEIF, and returns an object URL for the cropper. Caller must revoke it.
 */
export async function openImageFile(file: File): Promise<string> {
  if (file.size > MAX_SOURCE_BYTES) throw new ImageError("TOO_LARGE")

  const native = URL.createObjectURL(file)
  try {
    await loadImage(native)
    return native
  } catch {
    URL.revokeObjectURL(native)
  }

  // Not natively decodable: HEIC (by name/type, or sniffed when the browser gave no type).
  const heic = isHeicFile(file) || (file.type === "" && (await sniffHeic(file)))
  if (!heic) throw new ImageError("UNSUPPORTED")
  try {
    const converted = URL.createObjectURL(await heicToJpeg(file))
    await loadImage(converted)
    return converted
  } catch {
    throw new ImageError("UNSUPPORTED")
  }
}

/** Checks the HEIF "ftyp" brand when the file has no type/extension hints. */
async function sniffHeic(file: File): Promise<boolean> {
  try {
    const brand = await file.slice(8, 12).text()
    return /^(heic|heix|hevc|hevx|mif1|msf1)$/.test(brand)
  } catch {
    return false
  }
}

/** Encodes the canvas as WebP (JPEG where WebP encoding is unsupported, e.g. older Safari). */
function encode(canvas: HTMLCanvasElement, quality: number): string {
  const webp = canvas.toDataURL("image/webp", quality)
  return webp.startsWith("data:image/webp")
    ? webp
    : canvas.toDataURL("image/jpeg", quality)
}

const QUALITY_STEPS = [0.85, 0.75, 0.6, 0.45]

/**
 * Crops `area` from the image at `src`, scales it to `size`×`size` and encodes it
 * as a small WebP data URL, lowering quality until it fits in `maxLength` chars.
 */
export async function cropImageToDataUrl({
  src,
  area,
  size = 256,
  maxLength = Infinity,
}: {
  src: string
  area: CropArea
  size?: number
  maxLength?: number
}): Promise<string> {
  const image = await loadImage(src)
  const canvas = document.createElement("canvas")
  canvas.width = size
  canvas.height = size
  const context = canvas.getContext("2d")
  if (!context) throw new ImageError("UNSUPPORTED")

  // White under transparent pixels so a JPEG fallback doesn't turn them black.
  context.fillStyle = "#fff"
  context.fillRect(0, 0, size, size)
  context.imageSmoothingQuality = "high"
  context.drawImage(
    image,
    area.x,
    area.y,
    area.width,
    area.height,
    0,
    0,
    size,
    size
  )

  for (const quality of QUALITY_STEPS) {
    const dataUrl = encode(canvas, quality)
    if (dataUrl.length <= maxLength) return dataUrl
  }
  throw new ImageError("TOO_LARGE")
}
