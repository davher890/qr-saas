"use client"

import { use, useEffect, useState } from "react"
import { useRouter } from "@/i18n/routing"
import { useTranslations } from "next-intl"
import { QRCodeCanvas } from "qrcode.react"
import { supabase } from "@/lib/supabaseClient"
import { QRCodeData } from "@/app/interfaces/interfaces"
import QrScanStats, { QRScan } from "@/components/QrScanStats"
import LoadingSpinner from "@/components/LoadingSpinner"

export default function AdminQrStatsPage({
  params,
}: {
  params: Promise<{ userId: string; qrId: string }>
}) {
  const { userId, qrId } = use(params)
  const router = useRouter()
  const t = useTranslations()
  const [qr, setQr] = useState<QRCodeData | null>(null)
  const [scans, setScans] = useState<QRScan[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true)
      setError(null)
      const {
        data: { session },
        error: sessionError,
      } = await supabase.auth.getSession()
      if (sessionError || !session?.access_token) {
        setError(t("admin.notSignedIn"))
        setLoading(false)
        return
      }
      const res = await fetch(
        `/api/admin/users/${encodeURIComponent(userId)}/qr-codes/${encodeURIComponent(qrId)}`,
        { headers: { Authorization: `Bearer ${session.access_token}` } }
      )
      if (!res.ok) {
        if (res.status === 403) setError(t("admin.accessDenied"))
        else if (res.status === 401) setError(t("admin.notSignedIn"))
        else if (res.status === 404) setError(t("qrDetailPage.qrNotFound"))
        else setError(t("admin.errorLoadingQrCodes"))
        setLoading(false)
        return
      }
      const data = await res.json()
      setQr(data.qr ?? null)
      setScans(data.scans ?? [])
      setLoading(false)
    }
    fetchData()
  }, [userId, qrId, t])

  const backButton = (
    <button
      className="mono mb-6 inline-block text-xs uppercase underline-offset-4 hover:underline"
      onClick={() => router.push(`/dashboard/admin/users/${userId}`)}
    >
      ← {t("admin.backToUserQrCodes")}
    </button>
  )

  if (loading) return <LoadingSpinner />
  if (error || !qr)
    return (
      <div>
        <p role="alert" className="mono mb-5 border-l-4 border-red bg-paper-deep px-4 py-3 text-xs text-red">{error ?? t("qrDetailPage.qrNotFound")}</p>
        {backButton}
      </div>
    )

  return (
    <div>
      {backButton}
      <h1 className="reveal display misreg mb-2 break-words text-[clamp(2rem,7vw,3.25rem)] uppercase mb-8">{t("qrDetailPage.title")}</h1>

      <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,23rem)_minmax(0,1fr)]">
        <div className="sheet flex flex-col items-center p-6 text-center">
          <QRCodeCanvas
            className="border-[1.5px] border-ink"
            style={{ maxWidth: "100%", height: "auto" }}
            value={process.env.APP_HOSTNAME + "/qr/" + qr.short_code}
            size={qr.size || 128}
            fgColor={qr.fg_color || "#000000"}
            bgColor={qr.bg_color || "#ffffff"}
          />
          <p className="mt-5 break-all font-bold">{qr.original_url}</p>
          <p className="mono mt-2 text-xs text-ink-soft">
            {t("qrDetail.shortcode")}: {qr.short_code}
          </p>
          <p className="mono text-xs text-ink-soft">
            {t("qrDetail.createdAt")}: {new Date(qr.created_at).toLocaleString()}
          </p>
          <p className="tag mt-4 bg-yellow">
            {t("admin.totalScans", { count: scans.length })}
          </p>
        </div>

        <QrScanStats scans={scans} />
      </div>
    </div>
  )
}
