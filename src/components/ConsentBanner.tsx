"use client"

import { useEffect, useState } from "react"
import { useTranslations } from "next-intl"
import { OPEN_CONSENT_EVENT, getConsent, setConsent, type ConsentChoice } from "@/lib/analytics"

/**
 * Cookie banner for Google Consent Mode v2. Shown until the visitor chooses; analytics
 * cookies stay off until they accept. Reopened by the OPEN_CONSENT_EVENT window event.
 */
export default function ConsentBanner() {
    const t = useTranslations("consent")
    const [open, setOpen] = useState(false)

    useEffect(() => {
        // Read after mount: the choice lives in localStorage, which the server can't see
        if (getConsent() === null) setOpen(true)
        const reopen = () => setOpen(true)
        window.addEventListener(OPEN_CONSENT_EVENT, reopen)
        return () => window.removeEventListener(OPEN_CONSENT_EVENT, reopen)
    }, [])

    if (!open) return null

    const choose = (choice: ConsentChoice) => {
        setConsent(choice)
        setOpen(false)
    }

    return (
        <div
            role="dialog"
            aria-modal="false"
            aria-labelledby="consent-title"
            aria-describedby="consent-text"
            className="fixed inset-x-0 bottom-0 z-50 p-4 sm:inset-x-auto sm:right-4 sm:bottom-4 sm:max-w-md"
        >
            <div className="sheet p-5">
                <h2 id="consent-title" className="display text-xl uppercase">{t("title")}</h2>
                <p id="consent-text" className="mt-2 text-sm leading-relaxed text-ink-soft">{t("text")}</p>
                {/* Equal weight for both choices: rejecting must be as easy as accepting */}
                <div className="mt-5 grid grid-cols-2 gap-3">
                    <button
                        type="button"
                        onClick={() => choose("denied")}
                        className="btn btn-paper btn-sm"
                    >
                        {t("reject")}
                    </button>
                    <button
                        type="button"
                        onClick={() => choose("granted")}
                        className="btn btn-paper btn-sm"
                    >
                        {t("accept")}
                    </button>
                </div>
            </div>
        </div>
    )
}

/** Link-style button that reopens the cookie banner. */
export function CookieSettingsButton({ className = "" }: { className?: string }) {
    const t = useTranslations("consent")
    return (
        <button
            type="button"
            onClick={() => window.dispatchEvent(new Event(OPEN_CONSENT_EVENT))}
            className={`underline-offset-2 hover:underline ${className}`}
        >
            {t("settings")}
        </button>
    )
}
