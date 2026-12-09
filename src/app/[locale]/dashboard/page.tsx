"use client"

import { useCallback, useEffect, useMemo, useState } from "react"
import { Link } from "@/i18n/routing"
import { useTranslations } from 'next-intl'
import { supabase } from "@/lib/supabaseClient"
import { isValidUrl } from "@/lib/qr"
import { track } from "@/lib/analytics"
import { QR_WITH_LAST_SCAN, withLastScan } from "@/lib/qrQuery"
import { QRCodeData } from "@/app/interfaces/interfaces"
import QrGrid from "@/components/QrGrid"
import StatusMessage, { Status } from "@/components/StatusMessage"

function GridSkeleton() {
    return (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4" aria-hidden="true">
            {Array.from({ length: 8 }).map((_, i) => (
                <div key={i} className="flex flex-col items-center gap-3 border-[1.5px] border-dashed border-ink-soft p-4">
                    <div className="skeleton h-32 w-32" />
                    <div className="skeleton h-4 w-3/4" />
                    <div className="skeleton h-3 w-1/2" />
                </div>
            ))}
        </div>
    )
}

export default function DashboardPage() {
    const t = useTranslations()
    const [qrCodes, setQrCodes] = useState<QRCodeData[]>([])
    const [loading, setLoading] = useState(true)
    const [uploading, setUploading] = useState(false)
    const [search, setSearch] = useState("")
    const [campaignFilter, setCampaignFilter] = useState("")
    const [status, setStatus] = useState<Status>(null)

    const fetchQRCodes = useCallback(async () => {
        const { data: { user }, error: userError } = await supabase.auth.getUser()
        if (!user) {
            setStatus({ type: "error", message: userError?.message ?? t('dashboard.loadError') })
            setLoading(false)
            return
        }
        const { data, error } = await supabase
            .from("qr_codes")
            .select(QR_WITH_LAST_SCAN)
            .eq("user_id", user.id)
            .order("created_at", { ascending: false })
            .order("scanned_at", { referencedTable: "qr_scans", ascending: false })
            .limit(1, { referencedTable: "qr_scans" })

        if (error) setStatus({ type: "error", message: `${t('dashboard.loadError')} ${error.message}` })
        else setQrCodes(withLastScan(data))
        setLoading(false)
    }, [t])

    useEffect(() => {
        fetchQRCodes()
    }, [fetchQRCodes])

    const campaigns = useMemo(
        () => [...new Set(qrCodes.map((qr) => qr.campaign?.trim()).filter((c): c is string => Boolean(c)))]
            .sort((a, b) => a.localeCompare(b)),
        [qrCodes]
    )

    const query = search.trim().toLowerCase()
    const filtering = Boolean(query || campaignFilter)
    const filteredQrCodes = useMemo(
        () => qrCodes.filter((qr) =>
            (!campaignFilter || qr.campaign?.trim() === campaignFilter) &&
            (!query ||
                qr.original_url.toLowerCase().includes(query) ||
                qr.short_code.toLowerCase().includes(query) ||
                Boolean(qr.campaign?.toLowerCase().includes(query)) ||
                Boolean(qr.placement?.toLowerCase().includes(query)))),
        [qrCodes, query, campaignFilter]
    )

    const clearFilters = () => {
        setSearch("")
        setCampaignFilter("")
    }

    const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
        const input = event.target
        const file = input.files?.[0]
        // Reset so picking the same file again still triggers onChange
        input.value = ""
        if (!file) return

        setStatus(null)
        const lines = (await file.text()).split(/\r?\n/).map((line) => line.trim()).filter(Boolean)
        if (lines.length === 0) {
            setStatus({ type: "error", message: t('dashboard.fileEmpty') })
            return
        }

        const urls = lines.filter(isValidUrl)
        const skipped = lines.length - urls.length
        if (urls.length === 0) {
            setStatus({ type: "error", message: t('dashboard.fileNoValidUrls') })
            return
        }

        setUploading(true)
        const { data: { user } } = await supabase.auth.getUser()
        const { error } = await supabase.from("qr_codes").insert(
            urls.map((url) => ({
                original_url: url,
                short_code: Math.random().toString(36).substring(2, 8),
                user_id: user?.id,
            }))
        )
        setUploading(false)

        if (error) {
            setStatus({ type: "error", message: error.message })
            return
        }
        track({ event: "qr_created", method: "bulk", count: urls.length })
        const message = t('dashboard.fileSuccess', { count: urls.length })
        setStatus({
            type: "success",
            message: skipped > 0 ? `${message} ${t('dashboard.fileSkipped', { count: skipped })}` : message,
        })
        await fetchQRCodes()
    }

    const hasCodes = qrCodes.length > 0

    const createButton = (
        <Link href="/dashboard/create" className="btn btn-ink">
            <span aria-hidden="true">+</span> {t('dashboard.createNewQR')}
        </Link>
    )

    return (
        <div className="flex flex-col gap-8">
            <div className="reveal flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between" style={{ "--i": 0 } as React.CSSProperties}>
                <div>
                    <h1 className="display misreg text-[clamp(2.2rem,7vw,3.75rem)] uppercase">{t('dashboard.heading')}</h1>
                    {!loading && hasCodes && (
                        <p className="mono mt-3 text-xs uppercase text-ink-soft" aria-live="polite">
                            {filtering
                                ? t('dashboard.searchResults', { count: filteredQrCodes.length, total: qrCodes.length })
                                : t('dashboard.totalCount', { total: qrCodes.length })}
                        </p>
                    )}
                </div>
                <div className="flex flex-wrap gap-3">
                    <label
                        title={t('dashboard.uploadHint')}
                        className={`btn btn-paper focus-within:outline-3 focus-within:outline-offset-3 focus-within:outline-blue ${uploading ? "pointer-events-none opacity-60" : ""}`}
                    >
                        {uploading ? t('dashboard.uploading') : t('dashboard.uploadFile')}
                        <input
                            type="file"
                            accept=".txt,.csv"
                            className="sr-only"
                            onChange={handleFileUpload}
                            disabled={uploading}
                        />
                    </label>
                    {createButton}
                </div>
            </div>

            {hasCodes && (
                <div className="reveal flex flex-col gap-3 border-y-2 border-ink py-4 sm:flex-row" style={{ "--i": 1 } as React.CSSProperties}>
                    <div className="flex-1">
                        <label htmlFor="qr-search" className="sr-only">{t('dashboard.searchLabel')}</label>
                        <input
                            id="qr-search"
                            type="search"
                            placeholder={t('dashboard.searchPlaceholder')}
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            className="field"
                        />
                    </div>
                    {campaigns.length > 0 && (
                        <div className="sm:w-64">
                            <label htmlFor="qr-campaign-filter" className="sr-only">{t('dashboard.campaignFilterLabel')}</label>
                            <select
                                id="qr-campaign-filter"
                                value={campaignFilter}
                                onChange={(e) => setCampaignFilter(e.target.value)}
                                className="field"
                            >
                                <option value="">{t('dashboard.allCampaigns')}</option>
                                {campaigns.map((c) => <option key={c} value={c}>{c}</option>)}
                            </select>
                        </div>
                    )}
                </div>
            )}

            <StatusMessage status={status} onDismiss={() => setStatus(null)} />

            {loading ? (
                <GridSkeleton />
            ) : !hasCodes ? (
                <div className="crop relative flex flex-col items-center gap-4 overflow-hidden border-2 border-dashed border-ink px-6 py-20 text-center">
                    <div aria-hidden="true" className="halftone-pink fade-radial pointer-events-none absolute inset-0 -z-10 opacity-40" />
                    <h2 className="display text-3xl uppercase">{t('dashboard.emptyTitle')}</h2>
                    <p className="max-w-md text-ink-soft">{t('dashboard.emptyDescription')}</p>
                    <div className="mt-3">{createButton}</div>
                </div>
            ) : filteredQrCodes.length === 0 ? (
                <div className="flex flex-col items-center gap-3 border-2 border-dashed border-ink px-6 py-14 text-center">
                    <p className="text-ink-soft">{t('dashboard.noResults', { query: [search.trim(), campaignFilter].filter(Boolean).join(" · ") })}</p>
                    <button type="button" onClick={clearFilters} className="btn btn-paper btn-sm">
                        {t('dashboard.clearSearch')}
                    </button>
                </div>
            ) : (
                <QrGrid qrCodes={filteredQrCodes} />
            )}
        </div>
    )
}
