import Link from "next/link"

import { Button } from "@/components/atoms/Button"
import { siteConfig } from "@/lib/site"

/** Home page (server-rendered): short intro + entry point to mobile login. */
export default function HomePage() {
  return (
    <main className="flex min-h-svh flex-col items-center justify-center gap-6 px-4 py-12 text-center">
      <h1 className="font-heading text-3xl font-bold sm:text-4xl">
        {siteConfig.name}
      </h1>
      <p className="max-w-md text-base text-muted-foreground">
        {siteConfig.description}
      </p>
      <Button asChild size="lg" className="h-11 w-full max-w-xs text-base">
        <Link href="/login">ورود یا ثبت‌نام</Link>
      </Button>
    </main>
  )
}
