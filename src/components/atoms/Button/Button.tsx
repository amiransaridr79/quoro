import * as React from "react"
import { Loader2Icon } from "lucide-react"

import { Button as BaseButton } from "@/components/ui/button"

type BaseButtonProps = React.ComponentProps<typeof BaseButton>

export type ButtonVariant = NonNullable<BaseButtonProps["variant"]>
export type ButtonSize = NonNullable<BaseButtonProps["size"]>

export type ButtonProps = BaseButtonProps & {
  /** Shows a spinner and blocks clicks while a request is in flight. */
  loading?: boolean
}

/** Design-system button: the shadcn primitive plus a loading state. */
function Button({
  loading = false,
  disabled = false,
  asChild = false,
  children,
  ...props
}: ButtonProps) {
  const state = {
    disabled: disabled || loading,
    "aria-busy": loading || undefined,
  }

  // Slot (asChild) needs exactly one child element, so no spinner in that mode.
  if (asChild) {
    return (
      <BaseButton asChild {...state} {...props}>
        {children}
      </BaseButton>
    )
  }

  return (
    <BaseButton {...state} {...props}>
      {loading && (
        <Loader2Icon
          className="animate-spin"
          data-icon="inline-start"
          aria-hidden
        />
      )}
      {children}
    </BaseButton>
  )
}

export { Button }
