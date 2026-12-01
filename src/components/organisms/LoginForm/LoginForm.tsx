"use client"

import * as React from "react"

import { Button } from "@/components/atoms/Button"
import { FormField } from "@/components/molecules/FormField"
import { cn } from "@/lib/utils"

export type LoginValues = {
  username: string
  password: string
}

export type LoginFormProps = {
  /** Performs the login request; a rejected promise shows a form-level error. */
  onSubmit: (values: LoginValues) => Promise<void>
  className?: string
}

type FieldErrors = Partial<Record<keyof LoginValues, string>>

const MIN_PASSWORD_LENGTH = 8

/** Reads login values from the form, tolerating missing fields. */
function readValues(form: HTMLFormElement): LoginValues {
  const data = new FormData(form)
  return {
    username: String(data.get("username") ?? "").trim(),
    password: String(data.get("password") ?? ""),
  }
}

/** Client-side validation; returns an empty object when valid. */
function validate(values: LoginValues): FieldErrors {
  const errors: FieldErrors = {}
  if (!values.username) errors.username = "نام کاربری یا ایمیل را وارد کنید."
  if (values.password.length < MIN_PASSWORD_LENGTH) {
    errors.password = "رمز عبور باید حداقل ۸ کاراکتر باشد."
  }
  return errors
}

/** Login form with validation and duplicate-submit protection. */
function LoginForm({ onSubmit, className }: LoginFormProps) {
  const [errors, setErrors] = React.useState<FieldErrors>({})
  const [formError, setFormError] = React.useState<string | null>(null)
  const [pending, setPending] = React.useState(false)
  // Ref guard blocks a second submit before React re-renders the disabled button.
  const pendingRef = React.useRef(false)

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (pendingRef.current) return

    const values = readValues(event.currentTarget)
    const nextErrors = validate(values)
    setErrors(nextErrors)
    setFormError(null)
    if (Object.keys(nextErrors).length > 0) return

    pendingRef.current = true
    setPending(true)
    try {
      await onSubmit(values)
    } catch {
      setFormError("ورود ناموفق بود. لطفاً دوباره تلاش کنید.")
    } finally {
      pendingRef.current = false
      setPending(false)
    }
  }

  return (
    <form
      noValidate
      aria-busy={pending}
      onSubmit={handleSubmit}
      className={cn("flex flex-col gap-4", className)}
    >
      <FormField
        name="username"
        label="نام کاربری یا ایمیل"
        autoComplete="username"
        dir="auto"
        required
        readOnly={pending}
        error={errors.username}
      />
      <FormField
        name="password"
        type="password"
        label="رمز عبور"
        autoComplete="current-password"
        dir="ltr"
        required
        readOnly={pending}
        error={errors.password}
      />
      {formError && (
        <p role="alert" className="text-sm text-destructive">
          {formError}
        </p>
      )}
      <Button type="submit" size="lg" loading={pending} className="w-full">
        ورود
      </Button>
    </form>
  )
}

export { LoginForm }
