"use client"

import { use, useEffect, useState } from "react"
import { useRouter } from "@/i18n/routing"
import { useTranslations } from "next-intl"
import { supabase } from "@/lib/supabaseClient"
import { QRCodeData } from "@/app/interfaces/interfaces"
import QrGrid from "@/components/QrGrid"
import LoadingSpinner from "@/components/LoadingSpinner"

type AdminUser = {
  id: string
  email: string
  username: string
}

export default function AdminUserQrCodesPage({
  params,
}: {
  params: Promise<{ userId: string }>
}) {
  const { userId } = use(params)
  const router = useRouter()
  const t = useTranslations()
  const [user, setUser] = useState<AdminUser | null>(null)
  const [qrCodes, setQrCodes] = useState<QRCodeData[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const fetchQrCodes = async () => {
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
      const res = await fetch(`/api/admin/users/${encodeURIComponent(userId)}/qr-codes`, {
        headers: {
          Authorization: `Bearer ${session.access_token}`,
        },
      })
      if (!res.ok) {
        if (res.status === 403) setError(t("admin.accessDenied"))
        else if (res.status === 401) setError(t("admin.notSignedIn"))
        else if (res.status === 404) setError(t("admin.userNotFound"))
        else setError(t("admin.errorLoadingQrCodes"))
        setLoading(false)
        return
      }
      const data = await res.json()
      setUser(data.user ?? null)
      setQrCodes(data.qrCodes ?? [])
      setLoading(false)
    }
    fetchQrCodes()
  }, [userId, t])

  const backButton = (
    <button
      className="mono mb-6 inline-block text-xs uppercase underline-offset-4 hover:underline"
      onClick={() => router.push("/dashboard/admin")}
    >
      ← {t("admin.backToUsers")}
    </button>
  )

  if (loading) return <LoadingSpinner />
  if (error)
    return (
      <div>
        <p role="alert" className="mono mb-5 border-l-4 border-red bg-paper-deep px-4 py-3 text-xs text-red">{error}</p>
        {backButton}
      </div>
    )

  return (
    <div>
      {backButton}
      <h1 className="reveal display misreg mb-2 break-words text-[clamp(2rem,7vw,3.25rem)] uppercase">
        {t("admin.userQrCodesTitle", { name: user?.username || user?.email || userId })}
      </h1>
      <div className="mono mb-8 flex flex-wrap gap-x-4 gap-y-1 text-xs text-ink-soft">
        {user?.email && <span>{user.email}</span>}
        <span>{userId}</span>
        <span className="uppercase text-ink">{t("admin.totalQrCodes", { count: qrCodes.length })}</span>
      </div>
      <QrGrid
        qrCodes={qrCodes}
        getDetailHref={(qrId) => `/dashboard/admin/users/${userId}/qr/${qrId}`}
        showDestinationLink
      />
    </div>
  )
}
