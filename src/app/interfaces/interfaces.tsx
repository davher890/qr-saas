export interface QRCodeData {
    id: string
    original_url: string
    short_code: string
    created_at: string
    fg_color: string
    bg_color: string
    size: number
    /** Campaign label, also sent as utm_campaign */
    campaign?: string | null
    /** Where the code is printed or shown, also sent as utm_medium */
    placement?: string | null
    /** Append UTM parameters to the destination on scan */
    utm_enabled?: boolean | null
    /** Most recent scan time; undefined when not loaded */
    last_scanned_at?: string | null
}
