import type { MetadataRoute } from "next"
import { INDEXED_LOCALES, getSiteUrl, languageAlternates } from "@/lib/site"

const PAGES = [
    { path: "", priority: 1, changeFrequency: "weekly" as const },
    { path: "/signup", priority: 0.6, changeFrequency: "monthly" as const },
]

export default function sitemap(): MetadataRoute.Sitemap {
    const base = getSiteUrl()
    return PAGES.flatMap(({ path, priority, changeFrequency }) =>
        INDEXED_LOCALES.map((locale) => ({
            url: `${base}/${locale}${path}`,
            changeFrequency,
            priority,
            alternates: { languages: languageAlternates(path) },
        }))
    )
}
