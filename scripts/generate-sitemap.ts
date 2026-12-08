// Runs before `vite dev` and `vite build` (predev/prebuild hooks); writes public/sitemap.xml.

import { writeFileSync } from "fs"
import { resolve } from "path"

const BASE_URL = "https://modern-legal-spark.lovable.app"

interface SitemapEntry {
  path: string
  lastmod?: string
  changefreq?: "always" | "hourly" | "daily" | "weekly" | "monthly" | "yearly" | "never"
  priority?: string
}

const entries: SitemapEntry[] = [
  { path: "/", changefreq: "weekly", priority: "1.0" },
  { path: "/home", changefreq: "weekly", priority: "0.9" },
  { path: "/landing", changefreq: "monthly", priority: "0.8" },
  { path: "/services", changefreq: "monthly", priority: "0.9" },
  { path: "/book", changefreq: "monthly", priority: "0.9" },
  { path: "/subscriptions", changefreq: "monthly", priority: "0.9" },
  { path: "/contracts", changefreq: "weekly", priority: "0.8" },
  { path: "/case-analysis", changefreq: "monthly", priority: "0.8" },
  { path: "/affiliates", changefreq: "monthly", priority: "0.7" },
  { path: "/partnerships/rogers", changefreq: "monthly", priority: "0.5" },
  { path: "/partnerships/bell", changefreq: "monthly", priority: "0.5" },
  { path: "/partnerships/telus", changefreq: "monthly", priority: "0.5" },
  { path: "/partnerships/bet99", changefreq: "monthly", priority: "0.5" },
  { path: "/price-match", changefreq: "monthly", priority: "0.7" },
  { path: "/about", changefreq: "yearly", priority: "0.6" },
  { path: "/contact", changefreq: "yearly", priority: "0.6" },
  { path: "/faq", changefreq: "monthly", priority: "0.6" },
  { path: "/blog", changefreq: "weekly", priority: "0.6" },
  { path: "/community", changefreq: "monthly", priority: "0.5" },
  { path: "/promo-deals", changefreq: "weekly", priority: "0.5" },
  { path: "/founder-members", changefreq: "monthly", priority: "0.5" },
  { path: "/privacy", changefreq: "yearly", priority: "0.3" },
  { path: "/terms", changefreq: "yearly", priority: "0.3" },
]

function generateSitemap(entries: SitemapEntry[]) {
  const urls = entries.map((e) =>
    [
      `  <url>`,
      `    <loc>${BASE_URL}${e.path}</loc>`,
      e.lastmod ? `    <lastmod>${e.lastmod}</lastmod>` : null,
      e.changefreq ? `    <changefreq>${e.changefreq}</changefreq>` : null,
      e.priority ? `    <priority>${e.priority}</priority>` : null,
      `  </url>`,
    ]
      .filter(Boolean)
      .join("\n"),
  )

  return [
    `<?xml version="1.0" encoding="UTF-8"?>`,
    `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">`,
    ...urls,
    `</urlset>`,
  ].join("\n")
}

writeFileSync(resolve("public/sitemap.xml"), generateSitemap(entries))
console.log(`sitemap.xml written (${entries.length} entries)`)
