// Describes a scan from its request: device from the User-Agent, language from
// Accept-Language and location from Cloudflare's request metadata (`cf`).
// No external services and no extra dependencies.

export type DeviceType = "mobile" | "tablet" | "desktop" | "bot"

export interface DeviceInfo {
    device_type: DeviceType
    os: string | null
    browser: string | null
}

export interface GeoInfo {
    country: string | null
    region: string | null
    city: string | null
    timezone: string | null
}

const BOT = /bot|crawl|spider|slurp|preview|facebookexternalhit|whatsapp|telegram|curl|wget|python-requests|headless/i

export function parseUserAgent(ua: string): DeviceInfo {
    let os: string | null = null
    if (/iPhone|iPod/.test(ua)) os = "iOS"
    else if (/iPad/.test(ua)) os = "iPadOS"
    else if (/Android/.test(ua)) os = "Android"
    else if (/Windows/.test(ua)) os = "Windows"
    else if (/CrOS/.test(ua)) os = "ChromeOS"
    else if (/Macintosh|Mac OS X/.test(ua)) os = "macOS"
    else if (/Linux/.test(ua)) os = "Linux"

    // Order matters: most of these also claim to be Chrome and/or Safari
    let browser: string | null = null
    if (/Instagram/.test(ua)) browser = "Instagram"
    else if (/FBAN|FBAV/.test(ua)) browser = "Facebook"
    else if (/SamsungBrowser/.test(ua)) browser = "Samsung Internet"
    else if (/Edg(e|A|iOS)?\//.test(ua)) browser = "Edge"
    else if (/OPR\/|Opera/.test(ua)) browser = "Opera"
    else if (/Firefox|FxiOS/.test(ua)) browser = "Firefox"
    else if (/Chrome|CriOS/.test(ua)) browser = "Chrome"
    else if (/Safari/.test(ua)) browser = "Safari"

    let device_type: DeviceType = "desktop"
    if (BOT.test(ua)) device_type = "bot"
    else if (/iPad|Tablet/.test(ua) || (/Android/.test(ua) && !/Mobile/.test(ua))) device_type = "tablet"
    else if (/Mobi|iPhone|iPod|Android/.test(ua)) device_type = "mobile"

    return { device_type, os, browser }
}

/** Primary language subtag of the visitor's first preference, e.g. "es-ES,es;q=0.9" -> "es". */
export function parseLanguage(acceptLanguage: string | null): string | null {
    const first = acceptLanguage?.split(",")[0]?.split(";")[0]?.trim()
    if (!first || first === "*") return null
    const primary = first.split("-")[0].toLowerCase()
    return /^[a-z]{2,3}$/.test(primary) ? primary : null
}

type CfLike = Partial<Record<"country" | "region" | "city" | "timezone", unknown>> | undefined

const str = (value: unknown) => (typeof value === "string" && value.trim() ? value.trim() : null)

/** Location from Cloudflare's `cf` object, falling back to the CF-IPCountry header. */
export function readGeo(cf: CfLike, headers: Headers): GeoInfo {
    // "XX" = unknown, "T1" = Tor
    const country = str(cf?.country) ?? str(headers.get("cf-ipcountry"))
    return {
        country: country && country !== "XX" && country !== "T1" ? country.toUpperCase() : null,
        region: str(cf?.region),
        city: str(cf?.city),
        timezone: str(cf?.timezone),
    }
}
