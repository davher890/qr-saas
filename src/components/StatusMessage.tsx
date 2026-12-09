"use client"

import { useTranslations } from "next-intl"

export type Status = { type: "success" | "error"; message: string } | null

export default function StatusMessage({ status, onDismiss }: { status: Status; onDismiss?: () => void }) {
    const t = useTranslations()
    if (!status) return null
    const styles =
        status.type === "success"
            ? "border-green text-green"
            : "border-red text-red"
    return (
        <div
            role={status.type === "error" ? "alert" : "status"}
            className={`mono flex items-start justify-between gap-3 border-l-4 bg-paper-deep px-4 py-3 text-xs ${styles}`}
        >
            <span>{status.message}</span>
            {onDismiss && (
                <button
                    type="button"
                    onClick={onDismiss}
                    aria-label={t("common.dismiss")}
                    className="-my-1 px-1 text-lg leading-none opacity-70 hover:opacity-100"
                >
                    ×
                </button>
            )}
        </div>
    )
}
