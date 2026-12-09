"use client"

import { useEffect, useState, type ReactNode } from "react"
import { NextIntlClientProvider, useLocale, useMessages, useNow, useTimeZone } from "next-intl"

/**
 * Formats dates in the visitor's own time zone. The server (a Cloudflare Worker) runs in
 * UTC, so without this every time in the dashboard would be shown in UTC. Starts with the
 * server's zone to match the server render, then switches after mount.
 */
export default function BrowserTimeZone({ children }: { children: ReactNode }) {
    const locale = useLocale()
    const messages = useMessages()
    const now = useNow()
    const serverTimeZone = useTimeZone()
    const [timeZone, setTimeZone] = useState(serverTimeZone)

    useEffect(() => {
        const browserTimeZone = Intl.DateTimeFormat().resolvedOptions().timeZone
        if (browserTimeZone) setTimeZone(browserTimeZone)
    }, [])

    return (
        <NextIntlClientProvider locale={locale} messages={messages} now={now} timeZone={timeZone}>
            {children}
        </NextIntlClientProvider>
    )
}
