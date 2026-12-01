import * as React from "react"

import { Input, type InputProps } from "@/components/atoms/Input"
import { Label } from "@/components/atoms/Label"
import { cn } from "@/lib/utils"

export type FormFieldProps = Omit<InputProps, "invalid"> & {
  label: string
  /** Helper text shown under the input. */
  description?: string
  /** Error message; when set, the input is marked invalid. */
  error?: string
}

/** Joins the ids of the helper/error texts for `aria-describedby`. */
function describedByIds(ids: Array<string | undefined>): string | undefined {
  const joined = ids.filter(Boolean).join(" ")
  return joined || undefined
}

/** Label + Input + helper/error text, wired together for accessibility. */
function FormField({
  label,
  description,
  error,
  id,
  required = false,
  disabled = false,
  className,
  ...inputProps
}: FormFieldProps) {
  const autoId = React.useId()
  const inputId = id ?? autoId
  const descriptionId = description ? `${inputId}-description` : undefined
  const errorId = error ? `${inputId}-error` : undefined

  return (
    <div
      className={cn("group flex flex-col gap-2", className)}
      data-disabled={disabled || undefined}
      data-invalid={Boolean(error) || undefined}
    >
      <Label htmlFor={inputId} required={required}>
        {label}
      </Label>
      <Input
        id={inputId}
        required={required}
        disabled={disabled}
        invalid={Boolean(error)}
        aria-describedby={describedByIds([descriptionId, errorId])}
        {...inputProps}
      />
      {description && (
        <p id={descriptionId} className="text-xs text-muted-foreground">
          {description}
        </p>
      )}
      {error && (
        <p id={errorId} role="alert" className="text-xs text-destructive">
          {error}
        </p>
      )}
    </div>
  )
}

export { FormField }
