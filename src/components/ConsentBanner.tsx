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
            <div className="rounded-xl border border-gray-200 bg-white p-5 text-gray-800 shadow-lg">
                <h2 id="consent-title" className="text-base font-semibold text-gray-900">{t("title")}</h2>
                <p id="consent-text" className="mt-2 text-sm text-gray-600">{t("text")}</p>
                {/* Equal weight for both choices: rejecting must be as easy as accepting */}
                <div className="mt-4 grid grid-cols-2 gap-2">
                    <button
                        type="button"
                        onClick={() => choose("denied")}
                        className="rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-800 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                        {t("reject")}
                    </button>
                    <button
                        type="button"
                        onClick={() => choose("granted")}
                        className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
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
