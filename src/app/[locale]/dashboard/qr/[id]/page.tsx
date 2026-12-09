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
        <Link href="/dashboard" className="mono mb-6 inline-block text-xs uppercase underline-offset-4 hover:underline">
            ← {t('qrDetailPage.backToDashboard')}
        </Link>
    )

    if (loading) return <LoadingSpinner />

    if (notFound || !qr) {
        return (
            <div>
                {backLink}
                <p className="border-2 border-dashed border-ink p-10 text-center text-ink-soft">
                    {t('qrDetailPage.qrNotFound')}
                </p>
            </div>
        )
    }

    return (
        <div>
            {backLink}
            <h1 className="reveal display misreg mb-8 text-[clamp(2rem,7vw,3.25rem)] uppercase">{t('qrDetailPage.title')}</h1>

            <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,23rem)_minmax(0,1fr)]">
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
                    className=""
                />

                <QrScanStats scans={scans} />
            </div>
        </div>
    )
}
