import type { MetadataRoute } from "next"

import { publicRoutes, siteConfig } from "@/lib/site"

/** sitemap.xml built from the public route list. */
export default function sitemap(): MetadataRoute.Sitemap {
  return publicRoutes.map((route) => ({
    url: `${siteConfig.url}${route === "/" ? "" : route}`,
    changeFrequency: "monthly",
    priority: route === "/" ? 1 : 0.5,
  }))
}
