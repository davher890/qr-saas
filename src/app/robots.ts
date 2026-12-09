import type { MetadataRoute } from "next"
import { getSiteUrl } from "@/lib/site"

export default function robots(): MetadataRoute.Robots {
    const base = getSiteUrl()
    return {
        rules: {
            userAgent: "*",
            allow: "/",
            disallow: [
                "/api/",
                "/*/dashboard",
                // Short links redirect and record a scan; crawlers would skew analytics
                "/qr/",
                "/*/qr/",
            ],
        },
        sitemap: `${base}/sitemap.xml`,
        host: base,
    }
}
