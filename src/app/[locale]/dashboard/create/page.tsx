"use client"

import { useState } from "react"
import { useTranslations } from 'next-intl'
import { Link } from "@/i18n/routing"
import QrDetail from "@/components/QrDetail"

export default function CreateQrPage() {
    const t = useTranslations()
    // Generate once so re-renders don't change the code shown in the preview
    const [shortCode] = useState(() => Math.random().toString(36).substring(2, 16))

    return (
        <div className="mx-auto max-w-md">
            <Link href="/dashboard" className="mb-4 inline-block text-sm text-gray-600 hover:text-gray-900">
                ← {t('qrDetailPage.backToDashboard')}
            </Link>
            <h1 className="mb-4 text-2xl font-bold text-gray-900">{t('createQR.title')}</h1>
            <QrDetail
                id={null as unknown as string}
                original_url={""}
                short_code={shortCode}
                fg_color="#000000"
                bg_color="#ffffff"
                size={128}
                created_at=""
                className=""
            />
        </div>
    )
}
