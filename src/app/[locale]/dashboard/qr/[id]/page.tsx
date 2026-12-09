"use client"

import { useEffect, useState } from "react"
import { Link } from "@/i18n/routing"
import { useTranslations } from 'next-intl'
import { supabase } from "@/lib/supabaseClient"
import QrDetail from "@/components/QrDetail"
import LoadingSpinner from "@/components/LoadingSpinner"
import QrScanStats, { QRScan } from "@/components/QrScanStats"
import { QRCodeData } from "@/app/interfaces/interfaces"

export default function Page({ params }: { params: Promise<{ id: string }> }) {
    const t = useTranslations()
    const [qr, setQr] = useState<QRCodeData | null>(null)
    const [scans, setScans] = useState<QRScan[]>([])
    const [loading, setLoading] = useState(true)
    const [notFound, setNotFound] = useState(false)
    const [qrId, setQrId] = useState<string>("")

    useEffect(() => {
        params.then(p => setQrId(p.id))
    }, [params])

    useEffect(() => {
        if (!qrId) return

        const fetchData = async () => {
            setLoading(true)

            // Fetch QR code info
            const { data: qrData, error: qrError } = await supabase
                .from("qr_codes")
                .select("*")
                .eq("id", qrId)
                .single()

            if (qrError || !qrData) {
                setNotFound(true)
                setLoading(false)
                return
            }

            setQr(qrData)

            // Fetch scan info
            const { data: scanData } = await supabase
                .from("qr_scans")
                .select("*")
                .eq("qr_id", qrId)
                .order("scanned_at", { ascending: true })

            setScans(scanData || [])
            setLoading(false)
        }

        fetchData()
    }, [qrId])

    const backLink = (
        <Link href="/dashboard" className="mb-4 inline-block text-sm text-gray-600 hover:text-gray-900">
            ← {t('qrDetailPage.backToDashboard')}
        </Link>
    )

    if (loading) return <LoadingSpinner />

    if (notFound || !qr) {
        return (
            <div>
                {backLink}
                <p className="rounded-xl border border-gray-200 bg-white p-8 text-center text-gray-600">
                    {t('qrDetailPage.qrNotFound')}
                </p>
            </div>
        )
    }

    return (
        <div>
            {backLink}
            <h1 className="mb-4 text-2xl font-bold text-gray-900">{t('qrDetailPage.title')}</h1>

            <div className="flex flex-col items-start gap-6 md:flex-row">
                <QrDetail
                    key={qr.id}
                    id={qr.id}
                    original_url={qr.original_url}
                    short_code={qr.short_code}
                    created_at={qr.created_at}
                    fg_color={qr.fg_color || "#000000"}
                    bg_color={qr.bg_color || "#ffffff"}
                    size={qr.size || 128}
                    campaign={qr.campaign}
                    placement={qr.placement}
                    utm_enabled={qr.utm_enabled}
                />

                <QrScanStats scans={scans} />
            </div>
        </div>
    )
}
