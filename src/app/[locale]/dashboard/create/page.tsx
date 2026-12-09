"use client"

import { useEffect, useState } from "react"
import { useTranslations } from 'next-intl'
import { Link } from "@/i18n/routing"
import QrDetail from "@/components/QrDetail"
import LoadingSpinner from "@/components/LoadingSpinner"

export default function CreateQrPage() {
    const t = useTranslations()
    // Generated once, in the browser: drawing it during render would give the server
    // and the client different codes and break hydration
    const [shortCode, setShortCode] = useState("")
    useEffect(() => {
        setShortCode(Math.random().toString(36).substring(2, 16))
    }, [])

    return (
        <div className="mx-auto max-w-lg">
            <Link href="/dashboard" className="mono mb-6 inline-block text-xs uppercase underline-offset-4 hover:underline">
                ← {t('qrDetailPage.backToDashboard')}
            </Link>
            <h1 className="reveal display misreg mb-8 text-[clamp(2rem,7vw,3.25rem)] uppercase">{t('createQR.title')}</h1>
            {!shortCode ? <LoadingSpinner /> : <QrDetail
                id={null as unknown as string}
                original_url={""}
                short_code={shortCode}
                fg_color="#000000"
                bg_color="#ffffff"
                size={128}
                created_at=""
                className=""
            />}
        </div>
    )
}
