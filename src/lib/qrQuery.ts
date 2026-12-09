import type { QRCodeData } from "@/app/interfaces/interfaces"

/** Select for qr_codes that also embeds each code's most recent scan. */
export const QR_WITH_LAST_SCAN = "*, qr_scans(scanned_at)"

type Row = Omit<QRCodeData, "last_scanned_at"> & { qr_scans?: { scanned_at: string }[] | null }

/** Flatten the embedded qr_scans array into last_scanned_at. */
export function withLastScan(rows: Row[] | null): QRCodeData[] {
    return (rows ?? []).map(({ qr_scans, ...qr }) => ({
        ...qr,
        last_scanned_at: qr_scans?.[0]?.scanned_at ?? null,
    }))
}
