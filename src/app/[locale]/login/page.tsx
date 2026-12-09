"use client"

import { useTranslations } from "next-intl"
import AuthShell from "@/components/AuthShell"
import LoginForm from "@/components/LoginForm"

export default function LoginPage() {
    const t = useTranslations()
    return (
        <AuthShell appName={t("common.appName")} backLabel={t("common.backToHome")} kicker={t("login.kicker")} title={t("login.title")}>
            <LoginForm autoFocus />
        </AuthShell>
    )
}
