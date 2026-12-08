"use client"

import { useTranslations } from "next-intl"

export default function LoadingSpinner({ label }: { label?: string }) {
    const t = useTranslations()
    return (
        <div role="status" className="flex items-center justify-center gap-3 py-16 text-gray-500">
            <span className="h-5 w-5 animate-spin rounded-full border-2 border-gray-300 border-t-blue-600" aria-hidden="true" />
            <span>{label ?? t("common.loading")}</span>
        </div>
    )
}
