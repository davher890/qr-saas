"use client"

import { useEffect, useState } from "react"
import { useRouter } from "@/i18n/routing"
import { useTranslations } from "next-intl"
import { supabase } from "@/lib/supabaseClient"
import LoadingSpinner from "@/components/LoadingSpinner"

type AdminUser = {
  id: string
  email: string
  username: string
}

export default function AdminUsersPage() {
  const router = useRouter()
  const t = useTranslations()
  const [users, setUsers] = useState<AdminUser[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const fetchUsers = async () => {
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
      const res = await fetch("/api/admin/users", {
        headers: {
          Authorization: `Bearer ${session.access_token}`,
        },
      })
      if (!res.ok) {
        if (res.status === 403) setError(t("admin.accessDenied"))
        else if (res.status === 401) setError(t("admin.notSignedIn"))
        else setError(t("admin.errorLoading"))
        setLoading(false)
        return
      }
      const data = await res.json()
      setUsers(data.users ?? [])
      setLoading(false)
    }
    fetchUsers()
  }, [t])

  if (loading) return <LoadingSpinner />
  if (error)
    return (
      <div>
        <p role="alert" className="mono mb-5 border-l-4 border-red bg-paper-deep px-4 py-3 text-xs text-red">{error}</p>
        <button
          className="btn btn-paper btn-sm"
          onClick={() => router.push("/dashboard")}
        >
          {t("qrDetailPage.backToDashboard")}
        </button>
      </div>
    )

  return (
    <div>
      <h1 className="reveal display misreg mb-2 break-words text-[clamp(2rem,7vw,3.25rem)] uppercase">{t("admin.title")}</h1>
      <p className="mono mb-8 text-xs uppercase text-ink-soft">
        {t("admin.totalUsers", { count: users.length })}
      </p>
      <div className="sheet overflow-x-auto">
        <table className="w-full min-w-[36rem] text-left">
          <thead className="mono bg-ink text-[0.7rem] uppercase text-paper">
            <tr>
              <th className="p-3 font-normal">{t("admin.email")}</th>
              <th className="p-3 font-normal">{t("common.username")}</th>
              <th className="p-3 font-normal">{t("admin.userId")}</th>
            </tr>
          </thead>
          <tbody>
            {users.map((u) => (
              <tr
                key={u.id}
                className="cursor-pointer border-b-[1.5px] border-dashed border-ink-soft last:border-b-0 hover:bg-yellow"
                onClick={() => router.push(`/dashboard/admin/users/${u.id}`)}
              >
                <td className="p-3 font-semibold">{u.email || "—"}</td>
                <td className="p-3">{u.username || "—"}</td>
                <td className="mono p-3 text-xs text-ink-soft">{u.id}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
