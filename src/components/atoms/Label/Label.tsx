import * as React from "react"

import { Label as BaseLabel } from "@/components/ui/label"

export type LabelProps = React.ComponentProps<typeof BaseLabel> & {
  /** Appends a visual required marker (screen readers rely on `required` on the input). */
  required?: boolean
}

/** Design-system form label with an optional required marker. */
function Label({ required = false, children, ...props }: LabelProps) {
  return (
    <BaseLabel {...props}>
      {children}
      {required && (
        <span aria-hidden className="text-destructive">
          *
        </span>
      )}
    </BaseLabel>
  )
}

export { Label }
