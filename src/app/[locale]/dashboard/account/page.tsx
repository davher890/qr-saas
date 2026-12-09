"use client"

import { useEffect, useState } from "react"
import { useTranslations } from 'next-intl'
import { supabase } from "@/lib/supabaseClient"
import LoadingSpinner from "@/components/LoadingSpinner"
import StatusMessage, { Status } from "@/components/StatusMessage"

export default function AccountPage() {
    const t = useTranslations()
    const [loading, setLoading] = useState(true)
    const [saving, setSaving] = useState<"profile" | "password" | null>(null)
    const [email, setEmail] = useState("")
    const [username, setUsername] = useState("")
    const [newPassword, setNewPassword] = useState("")
    const [profileStatus, setProfileStatus] = useState<Status>(null)
    const [passwordStatus, setPasswordStatus] = useState<Status>(null)

    useEffect(() => {
        const loadProfile = async () => {
            const { data: { user } } = await supabase.auth.getUser()
            if (!user) {
                setProfileStatus({ type: "error", message: t('signup.userNotFound') })
            } else {
                setEmail(user.email || "")
                setUsername(user.user_metadata.display_name || "")
            }
            setLoading(false)
        }
        loadProfile()
    }, [t])

    const updateProfile = async (e: React.FormEvent) => {
        e.preventDefault()
        setSaving("profile")
        setProfileStatus(null)
        const { error } = await supabase.auth.updateUser({ data: { display_name: username } })
        setSaving(null)
        setProfileStatus(error
            ? { type: "error", message: error.message }
            : { type: "success", message: t('account.profileUpdated') })
    }

    const changePassword = async (e: React.FormEvent) => {
        e.preventDefault()
        setSaving("password")
        setPasswordStatus(null)
        const { error } = await supabase.auth.updateUser({ password: newPassword })
        setSaving(null)
        if (error) {
            setPasswordStatus({ type: "error", message: error.message })
        } else {
            setPasswordStatus({ type: "success", message: t('account.passwordUpdated') })
            setNewPassword("")
        }
    }

    if (loading) return <LoadingSpinner />

    return (
        <div className="mx-auto max-w-xl">
            <h1 className="reveal display misreg mb-10 text-[clamp(2.2rem,7vw,3.75rem)] uppercase">{t('account.title')}</h1>

            <div className="flex flex-col gap-10">
                <form onSubmit={updateProfile} className="reveal crop sheet flex flex-col gap-5 p-6 sm:p-8" style={{ "--i": 1 } as React.CSSProperties}>
                    <div>
                        <label htmlFor="account-email" className="label">{t('account.emailLabel')}</label>
                        <input id="account-email" type="email" value={email} disabled className="field" />
                    </div>
                    <div>
                        <label htmlFor="account-username" className="label">{t('account.usernameLabel')}</label>
                        <input
                            id="account-username"
                            type="text"
                            autoComplete="nickname"
                            value={username}
                            onChange={(e) => setUsername(e.target.value)}
                            className="field"
                        />
                    </div>
                    <StatusMessage status={profileStatus} onDismiss={() => setProfileStatus(null)} />
                    <button type="submit" disabled={saving !== null} className="btn btn-ink self-start">
                        {saving === "profile" ? t('common.loading') : t('account.saveProfile')}
                    </button>
                </form>

                <form onSubmit={changePassword} className="reveal crop sheet flex flex-col gap-5 p-6 sm:p-8" style={{ "--i": 2 } as React.CSSProperties}>
                    <div>
                        <label htmlFor="account-password" className="label">{t('account.newPasswordLabel')}</label>
                        <input
                            id="account-password"
                            type="password"
                            autoComplete="new-password"
                            required
                            value={newPassword}
                            onChange={(e) => setNewPassword(e.target.value)}
                            className="field"
                        />
                    </div>
                    <StatusMessage status={passwordStatus} onDismiss={() => setPasswordStatus(null)} />
                    <button type="submit" disabled={saving !== null} className="btn btn-paper self-start">
                        {saving === "password" ? t('common.loading') : t('account.updatePassword')}
                    </button>
                </form>
            </div>
        </div>
    )
}
