"use client"

import { useEffect, useState } from "react"
import { Link, usePathname, useRouter } from "@/i18n/routing"
import { useTranslations } from 'next-intl'
import { supabase } from "@/lib/supabaseClient"
import LanguageSwitcher from "./LanguageSwitcher"
import LogoMark from "./LogoMark"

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
        `mono whitespace-nowrap px-2 py-1.5 text-[0.7rem] uppercase sm:text-xs ${
            active ? "bg-yellow outline-2 outline-ink" : "underline-offset-4 hover:underline"
        }`

    return (
        <header className="sticky top-0 z-40 border-b-2 border-ink bg-paper/95 backdrop-blur">
            <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-x-3 gap-y-2 px-4 py-3 sm:px-6">
                <Link href="/dashboard" className="flex items-center gap-2">
                    <LogoMark />
                    <span className="display whitespace-nowrap text-lg uppercase sm:text-xl">{t('dashboard.title')}</span>
                </Link>
                <nav className="flex flex-wrap items-center gap-1.5 sm:gap-3">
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
                        className="mono whitespace-nowrap px-2 py-1.5 text-[0.7rem] uppercase text-red underline-offset-4 hover:underline sm:text-xs"
                        onClick={handleLogout}
                    >
                        {t('dashboard.logout')}
                    </button>
                </nav>
            </div>
        </header>
    )
}
