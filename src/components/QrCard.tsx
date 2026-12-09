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
    <div className="proof flex flex-col">
      <Link
        href={detailHref ?? `/dashboard/qr/${id}`}
        aria-label={t('qrCard.viewDetails', { url: original_url })}
        className="flex flex-1 flex-col items-center gap-4 p-5 focus-visible:-outline-offset-4"
      >
        <span className="border-[1.5px] border-ink p-1.5">
          <QRCodeCanvas
            ref={qrRef}
            value={shortUrl}
            fgColor={fgColor}
            bgColor={bgColor}
            marginSize={2}
            className="block"
          />
        </span>
        <div className="w-full min-w-0 text-center">
          {!showDestinationLink && (
            <p className="truncate text-base font-bold" title={original_url}>
              {displayUrl(original_url)}
            </p>
          )}
          <p className="mono mt-1 truncate text-xs text-ink-soft">/qr/{short_code}</p>
          {(campaign || placement) && (
            <p className="mt-2.5 flex flex-wrap justify-center gap-1.5">
              {campaign && <span className="tag bg-pink">{campaign}</span>}
              {placement && <span className="tag">{placement}</span>}
            </p>
          )}
          <p className="mono mt-3 text-[0.68rem] uppercase text-ink-soft">
            {t('qrCard.created')}: {format.dateTime(new Date(created_at), { dateStyle: "medium" })}
          </p>
          {lastScannedAt !== undefined && (
            <p className="mono mt-1 text-[0.68rem] uppercase text-ink-soft">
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
          className="mx-5 mb-4 -mt-1 truncate text-center text-sm font-semibold text-blue underline-offset-4 hover:underline"
        >
          {displayUrl(original_url)} ↗
        </a>
      )}
      <div className="mono flex border-t-[1.5px] border-ink text-[0.7rem] uppercase">
        <button
          type="button"
          onClick={copyLink}
          className="flex-1 px-3 py-2.5 hover:bg-yellow"
        >
          {copied ? t('qrCard.copied') : t('qrCard.copyLink')}
        </button>
        <button
          type="button"
          onClick={() => {
            downloadCanvas(qrRef.current, `qr-${short_code}.png`)
            track({ event: "qr_downloaded", location: "card", size: qrRef.current?.width ?? 0 })
          }}
          className="flex-1 border-l-[1.5px] border-ink bg-ink px-3 py-2.5 text-paper hover:bg-blue"
        >
          {t('qrCard.download')}
        </button>
      </div>
    </div>
  )
}
