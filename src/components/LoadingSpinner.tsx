"use client"

import { useTranslations } from "next-intl"

export default function LoadingSpinner({ label }: { label?: string }) {
    const t = useTranslations()
    return (
        <div role="status" className="flex flex-col items-center justify-center gap-3 py-20">
            <span className="loading-bar" aria-hidden="true" />
            <span className="mono text-xs uppercase text-ink-soft">{label ?? t("common.loading")}</span>
        </div>
    )
}
