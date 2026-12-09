"use client"

import { useRef, useState } from "react"
import { QRCodeCanvas } from "qrcode.react"
import { supabase } from "@/lib/supabaseClient"
import { useRouter } from "@/i18n/routing"
import { useFormatter, useTranslations } from 'next-intl'
import { contrastRatio, downloadCanvas, getShortUrl, isValidUrl } from "@/lib/qr"
import { destinationUrl } from "@/lib/utm"
import { track } from "@/lib/analytics"
import StatusMessage, { Status } from "./StatusMessage"

interface QrDetailProps {
  id: string
  original_url: string
  short_code: string
  created_at: string
  fg_color: string
  bg_color: string
  size: number
  campaign?: string | null
  placement?: string | null
  utm_enabled?: boolean | null
  className?: string
}

const PLACEMENT_SUGGESTIONS = ["poster", "flyer", "billboard", "packaging", "magazine", "business_card", "menu", "tv", "event"] as const

export default function QrDetail({ id, original_url, short_code, fg_color, bg_color, size, created_at, campaign = null, placement = null, utm_enabled = false, className = "md:w-1/3" }: QrDetailProps) {
  const router = useRouter()
  const t = useTranslations()
  const format = useFormatter()
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const isNew = !id

  const [url, setUrl] = useState(original_url)
  const [touched, setTouched] = useState(false)
  const [saving, setSaving] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const [status, setStatus] = useState<Status>(null)
  const [copied, setCopied] = useState(false)

  const [fgColorState, setFgColor] = useState(fg_color)
  const [bgColorState, setBgColor] = useState(bg_color)
  const [sizeState, setSize] = useState(size)

  const [campaignState, setCampaign] = useState(campaign ?? "")
  const [placementState, setPlacement] = useState(placement ?? "")
  const [utmEnabled, setUtmEnabled] = useState(Boolean(utm_enabled))

  const shortUrl = getShortUrl(short_code)
  const urlValid = isValidUrl(url)
  const showUrlError = touched && !urlValid
  const lowContrast = contrastRatio(fgColorState, bgColorState) < 3

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()
    setTouched(true)
    if (!urlValid) return

    setSaving(true)
    setStatus(null)
    const fields = {
      original_url: url.trim(),
      fg_color: fgColorState,
      bg_color: bgColorState,
      size: sizeState,
      // Only send the tracking columns once they are in use, so saving still works on a
      // database without the scan-analytics migration
      ...(campaignState.trim() || placementState.trim() || utmEnabled || campaign || placement || utm_enabled
        ? { campaign: campaignState.trim() || null, placement: placementState.trim() || null, utm_enabled: utmEnabled }
        : {}),
    }

    if (!isNew) {
      const { error } = await supabase.from("qr_codes").update(fields).eq("id", id)
      setSaving(false)
      if (error) {
        setStatus({ type: "error", message: `${t('qrDetail.errorUpdating')}: ${error.message}` })
      } else {
        track({ event: "qr_updated", utm_enabled: utmEnabled, has_campaign: Boolean(campaignState.trim()) })
        setStatus({ type: "success", message: t('qrDetail.successUpdated') })
        router.refresh()
      }
    } else {
      const { data: { user } } = await supabase.auth.getUser()
      const { error } = await supabase.from("qr_codes").insert({ ...fields, short_code, user_id: user?.id })
      if (error) {
        setSaving(false)
        setStatus({ type: "error", message: `${t('qrDetail.errorInserting')}: ${error.message}` })
      } else {
        track({ event: "qr_created", method: "single", count: 1, utm_enabled: utmEnabled, has_campaign: Boolean(campaignState.trim()) })
        router.push("/dashboard")
      }
    }
  }

  const handleDelete = async () => {
    if (!confirm(t('qrDetail.deleteConfirm'))) return

    setDeleting(true)
    setStatus(null)
    const { error } = await supabase.from("qr_codes").delete().eq("id", id)

    if (error) {
      setDeleting(false)
      setStatus({ type: "error", message: `${t('qrDetail.errorDeleting')}: ${error.message}` })
    } else {
      track({ event: "qr_deleted" })
      router.push("/dashboard")
    }
  }

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(shortUrl)
      track({ event: "qr_link_copied", location: "detail" })
      setCopied(true)
      setTimeout(() => setCopied(false), 1500)
    } catch {
      // Clipboard unavailable; the link is still visible to copy by hand
    }
  }

  return (
    <form
      onSubmit={handleSave}
      noValidate
      className={`sheet flex w-full flex-col gap-6 p-5 sm:p-6 ${className}`}
    >
      {/* Preview: the canvas renders at the chosen size but is scaled down to fit the card */}
      <div className="flex flex-col items-center gap-3">
        <div className="halftone-ink relative flex w-full justify-center border-[1.5px] border-ink bg-paper-deep p-5 [background-blend-mode:multiply]">
          <QRCodeCanvas
            ref={canvasRef}
            value={shortUrl}
            size={sizeState}
            fgColor={fgColorState}
            bgColor={bgColorState}
            marginSize={2}
            style={{ maxWidth: "100%", height: "auto" }}
            className="relative shadow-[5px_5px_0_var(--pink)]"
          />
        </div>
        <button
          type="button"
          onClick={() => {
            downloadCanvas(canvasRef.current, `qr-${short_code}.png`)
            track({ event: "qr_downloaded", location: "detail", size: sizeState })
          }}
          className="btn btn-paper btn-sm"
        >
          {t('qrDetail.download')} · {sizeState}×{sizeState}
        </button>
      </div>

      {/* Short link + meta */}
      <div className="text-sm">
        <p className="label">{t('qrDetail.shortLink')}</p>
        <div className="flex items-stretch">
          <code className="mono min-w-0 flex-1 truncate border-2 border-r-0 border-ink bg-paper-deep px-2.5 py-2 text-xs" title={shortUrl}>
            {shortUrl}
          </code>
          <button
            type="button"
            onClick={copyLink}
            className="mono shrink-0 border-2 border-ink bg-ink px-3 text-[0.7rem] uppercase text-paper hover:bg-blue"
          >
            {copied ? t('qrCard.copied') : t('qrCard.copyLink')}
          </button>
        </div>
        {!isNew && created_at && (
          <p className="mono mt-2 text-[0.68rem] uppercase text-ink-soft">
            {t('qrDetail.createdAt')}: {format.dateTime(new Date(created_at), { dateStyle: "medium", timeStyle: "short" })}
          </p>
        )}
      </div>

      {/* Destination URL */}
      <div>
        <label htmlFor="qr-url" className="label">
          {isNew ? t('qrDetail.destinationUrlLabel') : t('qrDetail.editUrlLabel')}
        </label>
        <input
          id="qr-url"
          type="url"
          inputMode="url"
          required
          autoFocus={isNew}
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          onBlur={() => setTouched(true)}
          aria-invalid={showUrlError}
          aria-describedby={showUrlError ? "qr-url-error" : undefined}
          className="field"
          placeholder={t('qrDetail.urlPlaceholder')}
        />
        {showUrlError && (
          <p id="qr-url-error" className="mono mt-2 text-xs text-red">{t('qrDetail.invalidUrl')}</p>
        )}
      </div>

      {/* Appearance */}
      <fieldset className="flex flex-col gap-3">
        <legend className="display mb-3 w-full border-b-2 border-ink pb-2 text-lg uppercase">{t('qrDetail.customize')}</legend>
        <div className="grid grid-cols-2 gap-3">
          <label className="mono flex items-center justify-between gap-2 border-[1.5px] border-ink px-3 py-2 text-[0.7rem] uppercase">
            {t('qrDetail.foreground')}
            <input
              type="color"
              value={fgColorState}
              onChange={(e) => setFgColor(e.target.value)}
              className="h-7 w-9 cursor-pointer border-[1.5px] border-ink bg-transparent p-0.5"
            />
          </label>
          <label className="mono flex items-center justify-between gap-2 border-[1.5px] border-ink px-3 py-2 text-[0.7rem] uppercase">
            {t('qrDetail.background')}
            <input
              type="color"
              value={bgColorState}
              onChange={(e) => setBgColor(e.target.value)}
              className="h-7 w-9 cursor-pointer border-[1.5px] border-ink bg-transparent p-0.5"
            />
          </label>
        </div>
        {lowContrast && (
          <p className="mono border-l-4 border-yellow bg-paper-deep px-3 py-2 text-xs">⚠ {t('qrDetail.lowContrast')}</p>
        )}
        <div>
          <label htmlFor="qr-size" className="label flex justify-between">
            <span>{t('qrDetail.sizeLabel')}</span>
            <span className="text-ink">{sizeState}</span>
          </label>
          <input
            id="qr-size"
            type="range"
            min={64}
            max={1024}
            step={8}
            value={sizeState}
            onChange={(e) => setSize(Number(e.target.value))}
            className="w-full"
          />
        </div>
      </fieldset>

      {/* Campaign tracking */}
      <fieldset className="flex flex-col gap-3">
        <legend className="display mb-3 w-full border-b-2 border-ink pb-2 text-lg uppercase">{t('qrDetail.tracking')}</legend>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label htmlFor="qr-campaign" className="label">{t('qrDetail.campaign')}</label>
            <input
              id="qr-campaign"
              type="text"
              maxLength={80}
              value={campaignState}
              onChange={(e) => setCampaign(e.target.value)}
              placeholder={t('qrDetail.campaignPlaceholder')}
              className="field"
            />
          </div>
          <div>
            <label htmlFor="qr-placement" className="label">{t('qrDetail.placement')}</label>
            <input
              id="qr-placement"
              type="text"
              maxLength={80}
              list="qr-placement-options"
              value={placementState}
              onChange={(e) => setPlacement(e.target.value)}
              placeholder={t('qrDetail.placementPlaceholder')}
              className="field"
            />
            <datalist id="qr-placement-options">
              {PLACEMENT_SUGGESTIONS.map((value) => <option key={value} value={value} />)}
            </datalist>
          </div>
        </div>
        <label className="flex items-start gap-2.5 text-sm">
          <input
            type="checkbox"
            checked={utmEnabled}
            onChange={(e) => setUtmEnabled(e.target.checked)}
            className="mt-0.5 h-4 w-4 shrink-0"
          />
          <span>
            {t('qrDetail.utmEnabled')}
            <span className="mt-0.5 block text-xs text-ink-soft">{t('qrDetail.utmHint')}</span>
          </span>
        </label>
        {utmEnabled && urlValid && (
          <div className="text-xs">
            <p className="label">{t('qrDetail.utmPreview')}</p>
            <code className="mono block break-all border-[1.5px] border-dashed border-ink bg-paper-deep px-2.5 py-2">
              {destinationUrl(url, { short_code, campaign: campaignState, placement: placementState, utm_enabled: true })}
            </code>
          </div>
        )}
      </fieldset>

      <StatusMessage status={status} onDismiss={() => setStatus(null)} />

      <div className="flex flex-wrap gap-3">
        <button
          type="submit"
          disabled={saving || deleting}
          className="btn btn-ink flex-1"
        >
          {isNew
            ? (saving ? t('qrDetail.creating') : t('qrDetail.createQR'))
            : (saving ? t('qrDetail.saving') : t('qrDetail.saveChanges'))}
        </button>

        {!isNew && (
          <button
            type="button"
            onClick={handleDelete}
            disabled={saving || deleting}
            className="btn btn-danger"
          >
            {deleting ? t('qrDetail.deleting') : t('qrDetail.deleteQR')}
          </button>
        )}
      </div>
    </form>
  )
}
