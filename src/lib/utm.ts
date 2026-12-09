// UTM tagging for QR destinations, so scans show up as campaign traffic in the
// destination site's own analytics (GA4 and others).

export interface UtmSettings {
    short_code: string
    campaign?: string | null
    placement?: string | null
    utm_enabled?: boolean | null
}

export const UTM_SOURCE = "qr_code"

/** Turns a free label into a tidy UTM value: "Summer Sale 2026" -> "summer_sale_2026". */
export function utmValue(label: string): string {
    return label
        .normalize("NFD")
        .replace(/[̀-ͯ]/g, "")
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9]+/g, "_")
        .replace(/^_+|_+$/g, "")
}

/** Ensures the URL has a scheme, the way the redirect route always has. */
export function absoluteUrl(url: string): string {
    const trimmed = url.trim()
    return /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`
}

/**
 * The URL a scan redirects to. With UTM on, adds utm_source/medium/campaign/content,
 * but never overrides a utm_* parameter the destination already has.
 */
export function destinationUrl(originalUrl: string, qr: UtmSettings): string {
    const target = absoluteUrl(originalUrl)
    if (!qr.utm_enabled) return target

    let url: URL
    try {
        url = new URL(target)
    } catch {
        return target
    }

    const params: Record<string, string> = {
        utm_source: UTM_SOURCE,
        utm_medium: utmValue(qr.placement ?? "") || "qr",
        utm_content: qr.short_code,
    }
    const campaign = utmValue(qr.campaign ?? "")
    if (campaign) params.utm_campaign = campaign

    for (const [key, value] of Object.entries(params)) {
        if (!url.searchParams.has(key)) url.searchParams.set(key, value)
    }
    return url.toString()
}
