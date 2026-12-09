export interface QRCodeData {
    id: string
    original_url: string
    short_code: string
    created_at: string
    fg_color: string
    bg_color: string
    size: number
    /** Most recent scan time; undefined when not loaded */
    last_scanned_at?: string | null
}
