import * as React from "react"
import Link from "next/link"
import { ArrowLeftIcon } from "lucide-react"

import { Button } from "@/components/atoms/Button"

export type AccountLayoutProps = {
  /** Page heading (the page's only h1). */
  title: string
  /** Shows a back button linking here. */
  backHref?: string
  /** Header actions, e.g. logout. */
  actions?: React.ReactNode
  children: React.ReactNode
}

/** Signed-in area layout: sticky app bar + single mobile-first content column. */
function AccountLayout({
  title,
  backHref,
  actions,
  children,
}: AccountLayoutProps) {
  return (
    <div className="min-h-svh bg-muted/40">
      <header className="sticky top-0 z-10 border-b bg-background/95 pt-[env(safe-area-inset-top)] backdrop-blur">
        <div className="mx-auto flex h-14 max-w-2xl items-center gap-2 px-4">
          {backHref && (
            <Button asChild variant="ghost" size="icon-lg" className="size-11">
              <Link href={backHref} aria-label="بازگشت">
                <ArrowLeftIcon className="rtl:rotate-180" />
              </Link>
            </Button>
          )}
          <h1 className="flex-1 truncate font-heading text-lg font-semibold">
            {title}
          </h1>
          {actions}
        </div>
      </header>
      <main className="mx-auto flex max-w-2xl flex-col gap-4 px-4 pt-4 pb-[max(1.5rem,env(safe-area-inset-bottom))] sm:pt-6">
        {children}
      </main>
    </div>
  )
}

export { AccountLayout }
