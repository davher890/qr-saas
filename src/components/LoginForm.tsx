"use client"

import { useState } from "react"
import { useTranslations } from "next-intl"
import { Link, useRouter } from "@/i18n/routing"
import { supabase } from "@/lib/supabaseClient"
import { track } from "@/lib/analytics"

/** Email + password sign-in, used by the landing page's nav panel and by /login. */
export default function LoginForm({ autoFocus = false }: { autoFocus?: boolean }) {
    const t = useTranslations()
    const router = useRouter()
    const [email, setEmail] = useState("")
    const [password, setPassword] = useState("")
    const [error, setError] = useState<string | null>(null)
    const [busy, setBusy] = useState(false)

    const handleLogin = async (e: React.FormEvent) => {
        e.preventDefault()
        setBusy(true)
        setError(null)
        const { error } = await supabase.auth.signInWithPassword({ email, password })
        if (error) {
            setBusy(false)
            setError(error.message)
            return
        }
        track({ event: "login", method: "email" })
        router.push("/dashboard")
    }

    return (
        <form onSubmit={handleLogin} aria-label={t("common.login")}>
            <label htmlFor="login-email" className="label">{t("common.email")}</label>
            <input
                id="login-email"
                type="email"
                autoComplete="email"
                required
                autoFocus={autoFocus}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="field mb-4"
            />
            <label htmlFor="login-password" className="label">{t("common.password")}</label>
            <input
                id="login-password"
                type="password"
                autoComplete="current-password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="field"
            />
            {error && (
                <p role="alert" className="mono mt-4 border-l-4 border-red bg-paper-deep px-3 py-2 text-xs text-red">
                    {error}
                </p>
            )}
            <button type="submit" disabled={busy} className="btn btn-ink mt-6 w-full">
                {busy ? t("common.loading") : t("common.login")}
            </button>
            <p className="mt-5 text-center text-sm">
                {t("login.noAccount")}{" "}
                <Link href="/signup" className="font-semibold underline decoration-pink decoration-2 underline-offset-4">
                    {t("common.signup")}
                </Link>
            </p>
        </form>
    )
}
