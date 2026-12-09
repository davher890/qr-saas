"use client"

import { useMemo } from "react"
import { useFormatter, useLocale, useTranslations } from 'next-intl'
import { AreaChart, Area, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts"

export interface QRScan {
    scanned_at: string
    ip_address: string
    user_agent: string
    // Analytics columns; null on scans recorded before they existed
    country?: string | null
    region?: string | null
    city?: string | null
    timezone?: string | null
    device_type?: string | null
    os?: string | null
    browser?: string | null
    language?: string | null
}

const DAY = 24 * 60 * 60 * 1000
const DEVICE_TYPES = ["mobile", "tablet", "desktop", "bot"] as const

function dayKey(d: Date) {
    return new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime()
}

/** Hour of the scan in the scanner's own time zone when known, else the viewer's. */
function scanHour(scan: QRScan): number {
    const date = new Date(scan.scanned_at)
    if (scan.timezone) {
        try {
            const hour = new Intl.DateTimeFormat("en-US", { hour: "numeric", hourCycle: "h23", timeZone: scan.timezone }).format(date)
            return Number(hour) % 24
        } catch {
            // Unknown time zone name: fall through
        }
    }
    return date.getHours()
}

function flag(country: string) {
    return /^[A-Z]{2}$/.test(country)
        ? String.fromCodePoint(...[...country].map((c) => 0x1f1e6 + c.charCodeAt(0) - 65))
        : ""
}

/** Counts per key, most frequent first; missing keys are grouped under "". */
function tally<T>(items: T[], key: (item: T) => string | null | undefined) {
    const counts = new Map<string, number>()
    for (const item of items) {
        const k = key(item) || ""
        counts.set(k, (counts.get(k) ?? 0) + 1)
    }
    return [...counts.entries()].sort((a, b) => b[1] - a[1])
}

function Breakdown({ title, rows, total, label }: {
    title: string
    rows: [string, number][]
    total: number
    label: (key: string) => string
}) {
    const format = useFormatter()
    return (
        <div>
            <h3 className="mb-2 text-sm font-semibold text-gray-900">{title}</h3>
            <ul className="flex flex-col gap-1.5 text-sm">
                {rows.slice(0, 6).map(([key, count]) => (
                    <li key={key || "unknown"} className="relative overflow-hidden rounded-md bg-gray-50 px-2 py-1">
                        <span
                            className="absolute inset-y-0 left-0 bg-blue-100"
                            style={{ width: `${(count / total) * 100}%` }}
                            aria-hidden="true"
                        />
                        <span className="relative flex justify-between gap-2">
                            <span className="truncate text-gray-800">{label(key)}</span>
                            <span className="shrink-0 tabular-nums text-gray-600">
                                {format.number(count)} · {format.number(count / total, { style: "percent" })}
                            </span>
                        </span>
                    </li>
                ))}
            </ul>
        </div>
    )
}

export default function QrScanStats({ scans }: { scans: QRScan[] }) {
    const t = useTranslations()
    const format = useFormatter()
    const locale = useLocale()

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

    const hourData = useMemo(() => {
        const counts = Array.from({ length: 24 }, (_, hour) => ({ hour, count: 0 }))
        for (const scan of scans) counts[scanHour(scan)].count++
        return counts
    }, [scans])

    // A visitor is approximated by IP + user agent; good enough to tell repeat scans apart
    const uniqueVisitors = useMemo(
        () => new Set(scans.map((s) => `${s.ip_address}|${s.user_agent}`)).size,
        [scans]
    )

    const breakdowns = useMemo(() => ({
        countries: tally(scans, (s) => s.country),
        cities: tally(scans, (s) => (s.city ? [s.city, s.country].filter(Boolean).join(", ") : null)),
        devices: tally(scans, (s) => s.device_type),
        os: tally(scans, (s) => s.os),
        browsers: tally(scans, (s) => s.browser),
        languages: tally(scans, (s) => s.language),
    }), [scans])

    const names = useMemo(() => {
        const make = (type: "region" | "language") => {
            try {
                return new Intl.DisplayNames([locale], { type })
            } catch {
                return null
            }
        }
        return { region: make("region"), language: make("language") }
    }, [locale])

    const regionName = (code: string) => {
        try {
            return names.region?.of(code) ?? code
        } catch {
            return code
        }
    }

    const unknown = t('qrDetailPage.unknown')
    const withUnknown = (fn: (key: string) => string) => (key: string) => (key ? fn(key) : unknown)
    const countryLabel = withUnknown((code) => `${flag(code)} ${regionName(code)}`.trim())
    const languageLabel = withUnknown((code) => {
        try {
            return names.language?.of(code) ?? code
        } catch {
            return code
        }
    })
    const deviceLabel = withUnknown((type) =>
        (DEVICE_TYPES as readonly string[]).includes(type) ? t(`qrDetailPage.device.${type}`) : type)
    const plainLabel = withUnknown((value) => value)

    // Older scans have no analytics data; hide the breakdowns until some scan has it
    const hasDetail = scans.some((s) => s.device_type || s.country)
    const topCountry = breakdowns.countries.find(([code]) => code)?.[0]

    const lastScan = sorted[sorted.length - 1]
    const formatDay = (value: number) => format.dateTime(new Date(value), { month: "short", day: "numeric" })
    const formatHour = (hour: number) => `${String(hour).padStart(2, "0")}:00`
    const scansLabel = t('qrDetailPage.scansLabel')

    const stat = (label: string, value: React.ReactNode) => (
        <div className="min-w-0 rounded-lg bg-gray-50 p-4">
            <p className="text-xs uppercase tracking-wide text-gray-500">{label}</p>
            <p className="mt-1 break-words text-2xl font-semibold text-gray-900">{value}</p>
        </div>
    )

    return (
        <div className="w-full rounded-xl border border-gray-200 bg-white p-6 shadow-sm md:w-2/3">
            <h2 className="mb-4 text-xl font-semibold text-gray-900">{t('qrDetailPage.scanAnalytics')}</h2>

            <div className="mb-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
                {stat(t('qrDetailPage.totalScans'), format.number(scans.length))}
                {stat(t('qrDetailPage.uniqueVisitors'), format.number(uniqueVisitors))}
                {stat(t('qrDetailPage.topCountry'), <span className="text-lg">{topCountry ? countryLabel(topCountry) : "—"}</span>)}
                {stat(
                    t('qrDetailPage.lastScan'),
                    <span className="text-lg">{lastScan ? format.relativeTime(new Date(lastScan.scanned_at), new Date()) : "—"}</span>
                )}
            </div>

            {scans.length === 0 ? (
                <p className="rounded-lg border border-dashed border-gray-300 p-8 text-center text-gray-500">
                    {t('qrDetailPage.noScans')}
                </p>
            ) : (
                <>
                    <h3 className="mb-2 text-sm font-semibold text-gray-900">{t('qrDetailPage.scansOverTime')}</h3>
                    <ResponsiveContainer width="100%" height={240}>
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
                                formatter={(value) => [value, scansLabel]}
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

                    <h3 className="mb-1 mt-6 text-sm font-semibold text-gray-900">{t('qrDetailPage.scansByHour')}</h3>
                    <p className="mb-2 text-xs text-gray-500">{t('qrDetailPage.scansByHourHint')}</p>
                    <ResponsiveContainer width="100%" height={160}>
                        <BarChart data={hourData} margin={{ top: 4, right: 8, left: -16, bottom: 0 }}>
                            <CartesianGrid stroke="#e5e7eb" vertical={false} />
                            <XAxis
                                dataKey="hour"
                                tickFormatter={formatHour}
                                tick={{ fontSize: 11, fill: "#6b7280" }}
                                tickLine={false}
                                axisLine={{ stroke: "#e5e7eb" }}
                                interval={2}
                            />
                            <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: "#6b7280" }} tickLine={false} axisLine={false} />
                            <Tooltip
                                cursor={{ fill: "#eff6ff" }}
                                labelFormatter={(value) => formatHour(Number(value))}
                                formatter={(value) => [value, scansLabel]}
                            />
                            <Bar dataKey="count" fill="#2563eb" radius={[3, 3, 0, 0]} />
                        </BarChart>
                    </ResponsiveContainer>

                    {hasDetail ? (
                        <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2">
                            <Breakdown title={t('qrDetailPage.countries')} rows={breakdowns.countries} total={scans.length} label={countryLabel} />
                            <Breakdown title={t('qrDetailPage.cities')} rows={breakdowns.cities} total={scans.length} label={plainLabel} />
                            <Breakdown title={t('qrDetailPage.devices')} rows={breakdowns.devices} total={scans.length} label={deviceLabel} />
                            <Breakdown title={t('qrDetailPage.operatingSystems')} rows={breakdowns.os} total={scans.length} label={plainLabel} />
                            <Breakdown title={t('qrDetailPage.browsers')} rows={breakdowns.browsers} total={scans.length} label={plainLabel} />
                            <Breakdown title={t('qrDetailPage.languages')} rows={breakdowns.languages} total={scans.length} label={languageLabel} />
                        </div>
                    ) : (
                        <p className="mt-6 rounded-lg bg-gray-50 p-4 text-sm text-gray-600">{t('qrDetailPage.noDetailYet')}</p>
                    )}

                    <h3 className="mb-2 mt-6 text-sm font-semibold text-gray-900">{t('qrDetailPage.recentScans')}</h3>
                    <ul className="divide-y divide-gray-100 text-sm">
                        {sorted.slice(-5).reverse().map((scan, index) => {
                            const place = scan.country
                                ? `${flag(scan.country)} ${[scan.city, regionName(scan.country)].filter(Boolean).join(", ")}`
                                : null
                            const device = [scan.os, scan.browser].filter(Boolean).join(" · ") || null
                            const detail = [place, device].filter(Boolean).join(" — ")
                            return (
                                <li key={index} className="flex flex-wrap justify-between gap-x-4 gap-y-0.5 py-2">
                                    <span className="text-gray-800">
                                        {format.dateTime(new Date(scan.scanned_at), { dateStyle: "medium", timeStyle: "short" })}
                                    </span>
                                    {detail
                                        ? <span className="text-xs text-gray-500">{detail}</span>
                                        : <span className="font-mono text-xs text-gray-500">{scan.ip_address}</span>}
                                </li>
                            )
                        })}
                    </ul>
                </>
            )}
        </div>
    )
}
