"use client"

import { useMemo } from "react"
import { useFormatter, useTranslations } from 'next-intl'
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts"

export interface QRScan {
    scanned_at: string
    ip_address: string
    user_agent: string
}

const DAY = 24 * 60 * 60 * 1000

function dayKey(d: Date) {
    return new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime()
}

export default function QrScanStats({ scans }: { scans: QRScan[] }) {
    const t = useTranslations()
    const format = useFormatter()

    const sorted = useMemo(
        () => [...scans].sort((a, b) => new Date(a.scanned_at).getTime() - new Date(b.scanned_at).getTime()),
        [scans]
    )

    // Counts per day, including days with zero scans so the chart's time axis is honest
    const chartData = useMemo(() => {
        if (sorted.length === 0) return []
        const counts = new Map<number, number>()
        for (const scan of sorted) {
            const key = dayKey(new Date(scan.scanned_at))
            counts.set(key, (counts.get(key) ?? 0) + 1)
        }
        const first = dayKey(new Date(sorted[0].scanned_at))
        const last = dayKey(new Date(sorted[sorted.length - 1].scanned_at))
        const data: { date: number; count: number }[] = []
        // Step by day; round to absorb DST shifts
        for (let d = first; d <= last; d = dayKey(new Date(d + DAY + DAY / 2))) {
            data.push({ date: d, count: counts.get(d) ?? 0 })
        }
        return data
    }, [sorted])

    const lastScan = sorted[sorted.length - 1]
    const formatDay = (value: number) => format.dateTime(new Date(value), { month: "short", day: "numeric" })

    return (
        <div className="w-full rounded-xl border border-gray-200 bg-white p-6 shadow-sm md:w-2/3">
            <h2 className="mb-4 text-xl font-semibold text-gray-900">{t('qrDetailPage.scanAnalytics')}</h2>

            <div className="mb-6 grid grid-cols-2 gap-3">
                <div className="rounded-lg bg-gray-50 p-4">
                    <p className="text-xs uppercase tracking-wide text-gray-500">{t('qrDetailPage.totalScans')}</p>
                    <p className="mt-1 text-2xl font-semibold text-gray-900">{format.number(scans.length)}</p>
                </div>
                <div className="rounded-lg bg-gray-50 p-4">
                    <p className="text-xs uppercase tracking-wide text-gray-500">{t('qrDetailPage.lastScan')}</p>
                    <p className="mt-1 text-lg font-semibold text-gray-900">
                        {lastScan ? format.relativeTime(new Date(lastScan.scanned_at), new Date()) : "—"}
                    </p>
                </div>
            </div>

            {scans.length === 0 ? (
                <p className="rounded-lg border border-dashed border-gray-300 p-8 text-center text-gray-500">
                    {t('qrDetailPage.noScans')}
                </p>
            ) : (
                <>
                    <ResponsiveContainer width="100%" height={260}>
                        <AreaChart data={chartData} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
                            <defs>
                                <linearGradient id="scanFill" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="0%" stopColor="#2563eb" stopOpacity={0.25} />
                                    <stop offset="100%" stopColor="#2563eb" stopOpacity={0} />
                                </linearGradient>
                            </defs>
                            <CartesianGrid stroke="#e5e7eb" vertical={false} />
                            <XAxis
                                dataKey="date"
                                tickFormatter={formatDay}
                                tick={{ fontSize: 12, fill: "#6b7280" }}
                                tickLine={false}
                                axisLine={{ stroke: "#e5e7eb" }}
                                minTickGap={24}
                            />
                            <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: "#6b7280" }} tickLine={false} axisLine={false} />
                            <Tooltip
                                labelFormatter={(value) => formatDay(Number(value))}
                                formatter={(value) => [value, t('qrDetailPage.scansLabel')]}
                            />
                            <Area
                                type="monotone"
                                dataKey="count"
                                stroke="#2563eb"
                                strokeWidth={2}
                                fill="url(#scanFill)"
                                dot={chartData.length === 1}
                            />
                        </AreaChart>
                    </ResponsiveContainer>

                    <h3 className="mb-2 mt-6 text-base font-semibold text-gray-900">{t('qrDetailPage.recentScans')}</h3>
                    <ul className="divide-y divide-gray-100 text-sm">
                        {sorted.slice(-5).reverse().map((scan, index) => (
                            <li key={index} className="flex justify-between gap-4 py-2">
                                <span className="text-gray-800">
                                    {format.dateTime(new Date(scan.scanned_at), { dateStyle: "medium", timeStyle: "short" })}
                                </span>
                                <span className="font-mono text-xs text-gray-500">{scan.ip_address}</span>
                            </li>
                        ))}
                    </ul>
                </>
            )}
        </div>
    )
}
