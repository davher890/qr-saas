// Analytics helpers: GA4 custom events through GTM's dataLayer, and the visitor's
// cookie consent (Google Consent Mode v2). Browser-only; every function is a no-op
// on the server.

type DataLayerWindow = Window & { dataLayer?: unknown[] }

export const CONSENT_STORAGE_KEY = "qrhub_consent"
/** Fired on window to reopen the cookie banner (e.g. from a "Cookie settings" link). */
export const OPEN_CONSENT_EVENT = "qrhub:open-consent"

export type ConsentChoice = "granted" | "denied"

/**
 * Inline script for the top of the GTM snippet: denies all storage by default, then
 * applies the visitor's saved choice, before GTM loads. Must stay dependency-free.
 */
export const CONSENT_DEFAULTS_SCRIPT = `window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}
gtag('consent','default',{ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied',analytics_storage:'denied',wait_for_update:500});
try{if(localStorage.getItem('${CONSENT_STORAGE_KEY}')==='granted'){gtag('consent','update',{analytics_storage:'granted'});}}catch(e){}`

function dataLayer(): unknown[] | null {
    if (typeof window === "undefined") return null
    const w = window as DataLayerWindow
    w.dataLayer = w.dataLayer || []
    return w.dataLayer
}

/** Same as Google's gtag(): GTM only reads consent commands as an `arguments` object. */
// eslint-disable-next-line @typescript-eslint/no-unused-vars
function gtag(..._args: unknown[]) {
    // eslint-disable-next-line prefer-rest-params
    dataLayer()?.push(arguments)
}

/** The visitor's saved choice, or null when they haven't chosen yet. */
export function getConsent(): ConsentChoice | null {
    try {
        const value = localStorage.getItem(CONSENT_STORAGE_KEY)
        return value === "granted" || value === "denied" ? value : null
    } catch {
        return null
    }
}

/**
 * Saves the choice and tells Google tags. Only analytics storage is ever granted:
 * the site runs no ads, so the ad signals stay denied.
 */
export function setConsent(choice: ConsentChoice) {
    try {
        localStorage.setItem(CONSENT_STORAGE_KEY, choice)
    } catch {
        // Private mode: the choice still applies to this page view
    }
    gtag("consent", "update", { analytics_storage: choice })
    dataLayer()?.push({ event: "consent_update", analytics_consent: choice })
}

export type AnalyticsEvent =
    | { event: "sign_up"; method: "email" }
    | { event: "login"; method: "email" }
    | { event: "qr_created"; method: "single" | "bulk"; count: number; utm_enabled?: boolean; has_campaign?: boolean }
    | { event: "qr_updated"; utm_enabled: boolean; has_campaign: boolean }
    | { event: "qr_deleted" }
    | { event: "qr_downloaded"; location: "card" | "detail"; size: number }
    | { event: "qr_link_copied"; location: "card" | "detail" }

/**
 * Sends a custom event to GTM. Never include personal data (emails, URLs, IDs) in
 * parameters. Without consent, GA4 receives it only as a cookieless ping.
 */
export function track(payload: AnalyticsEvent) {
    dataLayer()?.push(payload)
}
