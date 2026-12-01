import * as React from "react"

export type AuthLayoutProps = {
  title: string
  description?: string
  /** Main content, usually a form organism. */
  children: React.ReactNode
  /** Secondary links under the content (e.g. terms, help). */
  footer?: React.ReactNode
}

/**
 * Mobile-first auth layout: full-width, top-aligned content on phones;
 * a centered card from `sm` up. Contains no data.
 */
function AuthLayout({ title, description, children, footer }: AuthLayoutProps) {
  const titleId = React.useId()

  return (
    <main className="flex min-h-svh flex-col items-center bg-background px-4 pt-12 pb-[max(1.5rem,env(safe-area-inset-bottom))] sm:justify-center sm:bg-muted/40 sm:py-8">
      <section
        aria-labelledby={titleId}
        className="w-full max-w-sm text-card-foreground sm:rounded-xl sm:border sm:bg-card sm:p-6 sm:shadow-sm"
      >
        <header className="mb-8 flex flex-col gap-2 text-center sm:mb-6">
          <h1
            id={titleId}
            className="font-heading text-2xl font-semibold sm:text-xl"
          >
            {title}
          </h1>
          {description && (
            <p className="text-sm text-muted-foreground">{description}</p>
          )}
        </header>
        {children}
        {footer && (
          <footer className="mt-8 text-center text-xs text-muted-foreground sm:mt-6">
            {footer}
          </footer>
        )}
      </section>
    </main>
  )
}

export { AuthLayout }
