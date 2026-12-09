"use client"

import { useState } from "react"
import { Link, useRouter } from "@/i18n/routing"
import { useTranslations } from 'next-intl'
import { supabase } from "@/lib/supabaseClient"
import { track } from "@/lib/analytics"
import AuthShell from "@/components/AuthShell"

export default function SignupPage() {
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [username, setUsername] = useState("")
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const router = useRouter()
  const t = useTranslations()

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault()
    setBusy(true)
    setError(null)

    const { data, error } = await supabase.auth.signUp({ email, password })
    if (error) {
      setBusy(false)
      setError(error.message)
      return
    }
    track({ event: "sign_up", method: "email" })

    // Store the optional display name in the user's metadata
    if (data.user && username.trim() !== "") {
      const { error } = await supabase.auth.updateUser({ data: { display_name: username.trim() } })
      if (error) {
        setBusy(false)
        setError(error.message)
        return
      }
    }

    router.push("/dashboard")
  }

  return (
    <AuthShell appName={t('common.appName')} backLabel={t('common.backToHome')} kicker={t('signup.kicker')} title={t('signup.title')}>
      <form onSubmit={handleSignup}>
        <label htmlFor="signup-username" className="label">{t('signup.usernamePlaceholder')}</label>
        <input
          id="signup-username"
          type="text"
          autoComplete="nickname"
          className="field mb-4"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
        />

        <label htmlFor="signup-email" className="label">{t('signup.emailPlaceholder')}</label>
        <input
          id="signup-email"
          type="email"
          autoComplete="email"
          required
          autoFocus
          className="field mb-4"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />

        <label htmlFor="signup-password" className="label">{t('signup.passwordPlaceholder')}</label>
        <input
          id="signup-password"
          type="password"
          autoComplete="new-password"
          required
          className="field"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />

        {error && (
          <p role="alert" className="mono mt-4 border-l-4 border-red bg-paper-deep px-3 py-2 text-xs text-red">
            {error}
          </p>
        )}

        <button type="submit" disabled={busy} className="btn btn-ink mt-6 w-full">
          {busy ? t('common.loading') : t('signup.submitButton')}
        </button>

        <p className="mt-5 text-center text-sm">
          {t('signup.alreadyHaveAccount')}{" "}
          <Link href="/login" className="font-semibold underline decoration-pink decoration-2 underline-offset-4">
            {t('signup.loginLink')}
          </Link>
        </p>
      </form>
    </AuthShell>
  )
}
