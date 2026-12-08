"use client"

import { useEffect, useState } from "react"
import { Link, usePathname, useRouter } from "@/i18n/routing"
import { useTranslations } from 'next-intl'
import { supabase } from "@/lib/supabaseClient"
import LanguageSwitcher from "./LanguageSwitcher"

export default function DashboardHeader() {
    const router = useRouter()
    const pathname = usePathname()
    const t = useTranslations()
    const [isAdmin, setIsAdmin] = useState(false)

    useEffect(() => {
        let cancelled = false
        const checkAdmin = async () => {
            const { data: { session } } = await supabase.auth.getSession()
            if (!session?.access_token) return
            try {
                const res = await fetch("/api/admin/me", {
                    headers: { Authorization: `Bearer ${session.access_token}` },
                })
                if (!res.ok) return
                const data = await res.json()
                if (!cancelled) setIsAdmin(data.isAdmin === true)
            } catch {
                // Leave the admin button hidden if the check fails
            }
        }
        checkAdmin()
        return () => {
            cancelled = true
        }
    }, [])

    const handleLogout = async () => {
        await supabase.auth.signOut()
        router.push("/")
    }

    const navButton = (active: boolean) =>
        `px-3 py-2 rounded-md text-sm font-medium transition-colors ${
            active ? "bg-gray-100 text-gray-900" : "text-gray-600 hover:bg-gray-100 hover:text-gray-900"
        }`

    return (
        <header className="sticky top-0 z-10 border-b border-gray-200 bg-white/90 backdrop-blur">
            <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
                <Link href="/dashboard" className="text-xl font-bold text-gray-900 hover:text-blue-600 transition-colors">
                    {t('dashboard.title')}
                </Link>
                <nav className="flex flex-wrap items-center gap-1 sm:gap-2">
                    <LanguageSwitcher />
                    {isAdmin && (
                        <Link href="/dashboard/admin" className={navButton(pathname.startsWith("/dashboard/admin"))}>
                            {t('dashboard.admin')}
                        </Link>
                    )}
                    <Link href="/dashboard/account" className={navButton(pathname === "/dashboard/account")}>
                        {t('dashboard.myAccount')}
                    </Link>
                    <button
                        className="px-3 py-2 rounded-md text-sm font-medium text-red-600 hover:bg-red-50 transition-colors"
                        onClick={handleLogout}
                    >
                        {t('dashboard.logout')}
                    </button>
                </nav>
            </div>
        </header>
    )
}
