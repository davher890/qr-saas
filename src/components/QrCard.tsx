"use client"

import { useRef, useState } from "react"
import { Link } from "@/i18n/routing"
import { useFormatter, useTranslations } from 'next-intl'
import { QRCodeCanvas } from "qrcode.react"
import { displayUrl, downloadCanvas, getShortUrl } from "@/lib/qr"
import { track } from "@/lib/analytics"

interface QrCardProps {
  id: string
  original_url: string
  short_code: string
  created_at: string
  fgColor: string
  bgColor: string
  size: number
  detailHref?: string
  /** ISO time of the latest scan; null = never scanned; undefined = not loaded */
  lastScannedAt?: string | null
  /** Show the destination URL as a link that opens in a new tab */
  showDestinationLink?: boolean
  campaign?: string | null
  placement?: string | null
}

export default function QrCard({ id, original_url, short_code, created_at, fgColor, bgColor, detailHref, lastScannedAt, showDestinationLink, campaign, placement }: QrCardProps) {
  const t = useTranslations()
  const format = useFormatter()
  const qrRef = useRef<HTMLCanvasElement>(null)
  const [copied, setCopied] = useState(false)
  const shortUrl = getShortUrl(short_code)

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(shortUrl)
      track({ event: "qr_link_copied", location: "card" })
      setCopied(true)
      setTimeout(() => setCopied(false), 1500)
    } catch {
      // Clipboard can be unavailable (e.g. insecure context); nothing else to do
    }
  }

  return (
    <div className="flex flex-col rounded-xl border border-gray-200 bg-white shadow-sm transition hover:shadow-md">
      <Link
        href={detailHref ?? `/dashboard/qr/${id}`}
        aria-label={t('qrCard.viewDetails', { url: original_url })}
        className="flex flex-1 flex-col items-center gap-3 rounded-t-xl p-4 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
      >
        <QRCodeCanvas
          ref={qrRef}
          value={shortUrl}
          fgColor={fgColor}
          bgColor={bgColor}
          marginSize={2}
          className="rounded"
        />
        <div className="w-full min-w-0 text-center">
          {!showDestinationLink && (
            <p className="truncate font-semibold text-gray-900" title={original_url}>
              {displayUrl(original_url)}
            </p>
          )}
          <p className="mt-1 truncate font-mono text-xs text-gray-500">/qr/{short_code}</p>
          {(campaign || placement) && (
            <p className="mt-1 flex flex-wrap justify-center gap-1 text-xs">
              {campaign && <span className="rounded-full bg-indigo-50 px-2 py-0.5 text-indigo-700">{campaign}</span>}
              {placement && <span className="rounded-full bg-gray-100 px-2 py-0.5 text-gray-600">{placement}</span>}
            </p>
          )}
          <p className="mt-1 text-xs text-gray-400">
            {t('qrCard.created')}: {format.dateTime(new Date(created_at), { dateStyle: "medium" })}
          </p>
          {lastScannedAt !== undefined && (
            <p className="mt-1 text-xs text-gray-500">
              {lastScannedAt
                ? <>{t('qrCard.lastScan')}: <time dateTime={lastScannedAt} title={format.dateTime(new Date(lastScannedAt), { dateStyle: "medium", timeStyle: "short" })}>{format.relativeTime(new Date(lastScannedAt), new Date())}</time></>
                : t('qrCard.neverScanned')}
            </p>
          )}
        </div>
      </Link>
      {showDestinationLink && (
        <a
          href={original_url}
          target="_blank"
          rel="noopener noreferrer"
          title={original_url}
          aria-label={t('qrCard.openInNewTab', { url: original_url })}
          className="mx-4 mb-3 -mt-1 truncate text-center text-sm font-semibold text-blue-600 hover:underline"
        >
          {displayUrl(original_url)} ↗
        </a>
      )}
      <div className="flex border-t border-gray-100 text-sm">
        <button
          type="button"
          onClick={copyLink}
          className="flex-1 rounded-bl-xl px-3 py-2 text-gray-600 hover:bg-gray-50 hover:text-gray-900"
        >
          {copied ? t('qrCard.copied') : t('qrCard.copyLink')}
        </button>
        <button
          type="button"
          onClick={() => {
            downloadCanvas(qrRef.current, `qr-${short_code}.png`)
            track({ event: "qr_downloaded", location: "card", size: qrRef.current?.width ?? 0 })
          }}
          className="flex-1 rounded-br-xl border-l border-gray-100 px-3 py-2 text-blue-600 hover:bg-blue-50"
        >
          {t('qrCard.download')}
        </button>
      </div>
    </div>
  )
}
