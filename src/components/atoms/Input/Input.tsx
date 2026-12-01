import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"

import { Input as BaseInput } from "@/components/ui/input"
import { cn } from "@/lib/utils"

const inputVariants = cva("", {
  variants: {
    size: {
      sm: "h-7 px-2 text-xs md:text-xs",
      default: "",
      // Mobile touch target (44px) + 16px text so iOS doesn't zoom on focus.
      lg: "h-11 px-3 text-base md:text-base",
    },
  },
  defaultVariants: { size: "default" },
})

export type InputSize = NonNullable<VariantProps<typeof inputVariants>["size"]>

export type InputProps = Omit<
  React.ComponentProps<typeof BaseInput>,
  "size"
> & {
  size?: InputSize
  /** Marks the field invalid (sets `aria-invalid` for styling + a11y). */
  invalid?: boolean
}

/** Design-system text input with size variants and an invalid state. */
function Input({
  size = "default",
  invalid = false,
  className,
  ...props
}: InputProps) {
  return (
    <BaseInput
      data-size={size}
      aria-invalid={invalid || undefined}
      className={cn(inputVariants({ size }), className)}
      {...props}
    />
  )
}

export { Input, inputVariants }
