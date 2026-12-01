/** Site-wide SEO config. Set NEXT_PUBLIC_SITE_URL in each environment (no trailing slash). */
export const siteConfig = {
  name: "کوئرا",
  description: "کوئرا؛ ورود سریع و امن با شماره موبایل.",
  url: (process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000").replace(
    /\/$/,
    ""
  ),
  locale: "fa_IR",
} as const

/** Public, indexable routes (used by sitemap.ts). Add new public pages here. */
export const publicRoutes = ["/", "/login"] as const
