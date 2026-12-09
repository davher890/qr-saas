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
                <div key={i} className="flex animate-pulse flex-col items-center gap-3 rounded-xl border border-gray-200 bg-white p-4">
                    <div className="h-32 w-32 rounded bg-gray-200" />
                    <div className="h-4 w-3/4 rounded bg-gray-200" />
                    <div className="h-3 w-1/2 rounded bg-gray-100" />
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

    return (
        <div className="flex flex-col gap-5">
            <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                <div className="flex flex-col gap-1 md:w-1/2 lg:w-1/3">
                    <label htmlFor="qr-search" className="sr-only">{t('dashboard.searchLabel')}</label>
                    <input
                        id="qr-search"
                        type="search"
                        placeholder={t('dashboard.searchPlaceholder')}
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        disabled={!hasCodes}
                        className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-gray-900 placeholder:text-gray-400 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/30 disabled:bg-gray-100"
                    />
                    {campaigns.length > 0 && (
                        <>
                            <label htmlFor="qr-campaign-filter" className="sr-only">{t('dashboard.campaignFilterLabel')}</label>
                            <select
                                id="qr-campaign-filter"
                                value={campaignFilter}
                                onChange={(e) => setCampaignFilter(e.target.value)}
                                className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/30"
                            >
                                <option value="">{t('dashboard.allCampaigns')}</option>
                                {campaigns.map((c) => <option key={c} value={c}>{c}</option>)}
                            </select>
                        </>
                    )}
                    {!loading && hasCodes && (
                        <p className="text-xs text-gray-500" aria-live="polite">
                            {filtering
                                ? t('dashboard.searchResults', { count: filteredQrCodes.length, total: qrCodes.length })
                                : t('dashboard.totalCount', { total: qrCodes.length })}
                        </p>
                    )}
                </div>

                <div className="flex flex-wrap gap-2">
                    <label
                        title={t('dashboard.uploadHint')}
                        className={`rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 focus-within:ring-2 focus-within:ring-blue-500 ${uploading ? "pointer-events-none opacity-60" : "cursor-pointer"}`}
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
                    <Link
                        href="/dashboard/create"
                        className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
                    >
                        + {t('dashboard.createNewQR')}
                    </Link>
                </div>
            </div>

            <StatusMessage status={status} onDismiss={() => setStatus(null)} />

            {loading ? (
                <GridSkeleton />
            ) : !hasCodes ? (
                <div className="flex flex-col items-center gap-3 rounded-xl border border-dashed border-gray-300 bg-white px-6 py-16 text-center">
                    <h2 className="text-lg font-semibold text-gray-900">{t('dashboard.emptyTitle')}</h2>
                    <p className="max-w-md text-sm text-gray-500">{t('dashboard.emptyDescription')}</p>
                    <Link
                        href="/dashboard/create"
                        className="mt-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
                    >
                        + {t('dashboard.createNewQR')}
                    </Link>
                </div>
            ) : filteredQrCodes.length === 0 ? (
                <div className="flex flex-col items-center gap-2 rounded-xl border border-dashed border-gray-300 bg-white px-6 py-12 text-center">
                    <p className="text-gray-600">{t('dashboard.noResults', { query: [search.trim(), campaignFilter].filter(Boolean).join(" · ") })}</p>
                    <button type="button" onClick={clearFilters} className="text-sm text-blue-600 hover:underline">
                        {t('dashboard.clearSearch')}
                    </button>
                </div>
            ) : (
                <QrGrid qrCodes={filteredQrCodes} />
            )}
        </div>
    )
}
