import { QRCodeData } from "@/app/interfaces/interfaces"
import QrCard from "./QrCard"
import { useTranslations } from 'next-intl'

export default function QrGrid({ qrCodes, getDetailHref, showDestinationLink }: { qrCodes: QRCodeData[], getDetailHref?: (id: string) => string, showDestinationLink?: boolean }) {
    const t = useTranslations()
    if (qrCodes.length === 0) {
        return (
            <p className="border-2 border-dashed border-ink p-8 text-center text-ink-soft">
                {t('dashboard.noQRCodes')}
            </p>
        )
    }
    return (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {qrCodes.map((qr) => (
                <QrCard
                    key={qr.id}
                    id={qr.id}
                    original_url={qr.original_url}
                    short_code={qr.short_code}
                    created_at={qr.created_at}
                    fgColor={qr.fg_color || "#000000"}
                    bgColor={qr.bg_color || "#ffffff"}
                    size={qr.size || 128}
                    detailHref={getDetailHref?.(qr.id)}
                    lastScannedAt={qr.last_scanned_at}
                    showDestinationLink={showDestinationLink}
                    campaign={qr.campaign}
                    placement={qr.placement}
                />
            ))}
        </div>
    )
}
