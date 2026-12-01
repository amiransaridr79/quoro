import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { UserIcon } from "lucide-react"

import {
  Avatar as BaseAvatar,
  AvatarFallback,
  AvatarImage,
} from "@/components/ui/avatar"
import { cn } from "@/lib/utils"

const avatarVariants = cva("", {
  variants: {
    size: {
      sm: "size-8 text-xs",
      default: "size-10 text-sm",
      lg: "size-16 text-lg",
      xl: "size-24 text-2xl",
    },
  },
  defaultVariants: { size: "default" },
})

export type AvatarSize = NonNullable<
  VariantProps<typeof avatarVariants>["size"]
>

export type AvatarProps = {
  /** Image URL; falls back to initials, then a user icon. */
  src?: string | null
  /** Person's name, used for initials and alt text. */
  name?: string
  size?: AvatarSize
  className?: string
}

/** First letters of up to two words: "علی رضایی" → "ع ر". */
function initialsOf(name: string): string {
  return name
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0])
    .join("‌")
}

/** User avatar with image, initials or icon fallback. */
function Avatar({
  src = null,
  name = "",
  size = "default",
  className,
}: AvatarProps) {
  const initials = initialsOf(name)

  return (
    <BaseAvatar className={cn(avatarVariants({ size }), className)}>
      {src && (
        <AvatarImage src={src} alt={name ? `تصویر ${name}` : "تصویر پروفایل"} />
      )}
      <AvatarFallback className="font-medium text-foreground">
        {initials || <UserIcon className="size-1/2" aria-label="بدون تصویر" />}
      </AvatarFallback>
    </BaseAvatar>
  )
}

export { Avatar }
