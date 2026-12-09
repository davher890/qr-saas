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
