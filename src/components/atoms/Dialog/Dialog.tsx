"use client"

import * as React from "react"
import { XIcon } from "lucide-react"

import { Button } from "@/components/atoms/Button"
import { useDirection } from "@/components/ui/direction"
import {
  Dialog,
  DialogClose,
  DialogContent as BaseDialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"

export type DialogContentProps = React.ComponentProps<
  typeof BaseDialogContent
> & {
  /** Accessible label of the corner close button (hidden when false). */
  closeLabel?: string | false
}

/**
 * Dialog panel: inherits the app direction (portal content renders outside the tree)
 * and uses a Persian, touch-sized close button.
 */
function DialogContent({
  closeLabel = "بستن",
  dir,
  children,
  ...props
}: DialogContentProps) {
  const direction = useDirection()
  return (
    <BaseDialogContent
      dir={dir ?? direction}
      showCloseButton={false}
      {...props}
    >
      {children}
      {closeLabel && (
        <DialogClose asChild>
          <Button
            variant="ghost"
            size="icon"
            className="absolute end-2 top-2 size-11"
            aria-label={closeLabel}
          >
            <XIcon aria-hidden />
          </Button>
        </DialogClose>
      )}
    </BaseDialogContent>
  )
}

export {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
}
