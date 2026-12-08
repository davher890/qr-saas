export function getShortUrl(shortCode: string) {
    return `${process.env.NEXT_PUBLIC_APP_HOSTNAME}/qr/${shortCode}`
}

export function isValidUrl(value: string) {
    try {
        const url = new URL(value.trim())
        return url.protocol === "http:" || url.protocol === "https:"
    } catch {
        return false
    }
}

/** Strip the protocol and trailing slash so URLs read cleanly in lists. */
export function displayUrl(value: string) {
    return value.replace(/^https?:\/\//, "").replace(/\/$/, "")
}

export function downloadCanvas(canvas: HTMLCanvasElement | null, filename: string) {
    if (!canvas) return
    const link = document.createElement("a")
    link.href = canvas.toDataURL("image/png")
    link.download = filename
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
}

function luminance(hex: string) {
    const m = hex.replace("#", "").match(/.{2}/g)
    if (!m || m.length < 3) return 0
    const [r, g, b] = m.slice(0, 3).map((c) => {
        const v = parseInt(c, 16) / 255
        return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4)
    })
    return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

/** WCAG contrast ratio between two hex colors (1–21). */
export function contrastRatio(a: string, b: string) {
    const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x)
    return (hi + 0.05) / (lo + 0.05)
}
