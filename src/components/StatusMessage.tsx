"use client"

import { useTranslations } from "next-intl"

export type Status = { type: "success" | "error"; message: string } | null

export default function StatusMessage({ status, onDismiss }: { status: Status; onDismiss?: () => void }) {
    const t = useTranslations()
    if (!status) return null
    const styles =
        status.type === "success"
            ? "bg-green-50 text-green-800 border-green-200"
            : "bg-red-50 text-red-800 border-red-200"
    return (
        <div
            role={status.type === "error" ? "alert" : "status"}
            className={`flex items-start justify-between gap-3 rounded-lg border px-4 py-3 text-sm ${styles}`}
        >
            <span>{status.message}</span>
            {onDismiss && (
                <button
                    type="button"
                    onClick={onDismiss}
                    aria-label={t("common.dismiss")}
                    className="-my-1 rounded px-1 text-lg leading-none opacity-60 hover:opacity-100"
                >
                    ×
                </button>
            )}
        </div>
    )
}
