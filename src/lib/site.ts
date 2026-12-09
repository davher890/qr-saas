/** Locales offered in the language switcher; the only ones we ask search engines to index. */
export const INDEXED_LOCALES = ["en", "es", "fr", "de"] as const

/** Public base URL of the site, without a trailing slash. */
export function getSiteUrl() {
    const fromEnv = process.env.APP_HOSTNAME?.trim().replace(/\/$/, "")
    if (fromEnv && /^https?:\/\//.test(fromEnv)) return fromEnv
    return "https://qrhubapp.com"
}

/** hreflang map for a path below the locale segment, e.g. "" or "/signup". */
export function languageAlternates(path: string) {
    const base = getSiteUrl()
    return {
        ...Object.fromEntries(INDEXED_LOCALES.map((l) => [l, `${base}/${l}${path}`])),
        "x-default": `${base}/en${path}`,
    }
}

/** Social share image (public/og-image.png, rendered by scripts/og-image.mjs). */
export const OG_IMAGE = { url: "/og-image.png", width: 1200, height: 630, alt: "QR Code Hub: free dynamic QR codes with scan analytics" }

const OG_LOCALES: Record<string, string> = { en: "en_US", es: "es_ES", fr: "fr_FR", de: "de_DE" }

/**
 * Open Graph and Twitter fields for a page. Next.js merges metadata shallowly, so a
 * page that sets its own `openGraph` must pass everything, not just what differs.
 */
export function socialMetadata({ locale, path, title, description, siteName }: {
    locale: string
    path: string
    title: string
    description: string
    siteName: string
}) {
    return {
        openGraph: {
            type: "website" as const,
            siteName,
            title,
            description,
            url: `/${locale}${path}`,
            locale: OG_LOCALES[locale] ?? locale,
            images: [OG_IMAGE],
        },
        twitter: { card: "summary_large_image" as const, title, description, images: [OG_IMAGE.url] },
    }
}
