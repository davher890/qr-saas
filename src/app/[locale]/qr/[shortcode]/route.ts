import { NextResponse } from "next/server"
import { getCloudflareContext } from "@opennextjs/cloudflare"
import { createSupabaseAdmin } from "@/lib/supabaseAdmin"
import { parseLanguage, parseUserAgent, readGeo } from "@/lib/scanContext"
import { destinationUrl } from "@/lib/utm"

function cfProperties() {
  try {
    return getCloudflareContext().cf
  } catch {
    // Not running on Cloudflare (plain `next dev`): no location data
    return undefined
  }
}

export async function GET(req: Request, { params }: { params: Promise<{ shortcode: string }> }) {
  const { shortcode } = await params
  // Service key on the server: row-level security keeps qr_codes and qr_scans private to
  // their owners, so the public key can neither look codes up nor record scans
  const supabase = createSupabaseAdmin()
  const { data: qrData, error: lookupError } = await supabase
    .from("qr_codes")
    .select("id, original_url, short_code, campaign, placement, utm_enabled")
    .eq("short_code", shortcode)
    .maybeSingle()

  // A database error is not "not found": a printed code must not look dead because of an outage
  if (lookupError) {
    console.error("QR lookup failed", lookupError.message)
    return NextResponse.json({ error: "Temporarily unavailable" }, { status: 503 })
  }
  if (!qrData) return NextResponse.json({ error: "QR not found" }, { status: 404 })

  // Cloudflare sets cf-connecting-ip; x-forwarded-for can hold a proxy chain, so take its first entry
  const ip =
    req.headers.get("cf-connecting-ip") ||
    req.headers.get("x-forwarded-for")?.split(",")[0].trim() ||
    "unknown"
  const ua = req.headers.get("user-agent") || "unknown"

  const baseScan = { qr_id: qrData.id, ip_address: ip, user_agent: ua }
  const { error } = await supabase.from("qr_scans").insert({
    ...baseScan,
    ...readGeo(cfProperties(), req.headers),
    ...parseUserAgent(ua),
    language: parseLanguage(req.headers.get("accept-language")),
  })
  // If the analytics columns are missing (migration not run yet), still record the scan
  if (error) await supabase.from("qr_scans").insert(baseScan)

  return NextResponse.redirect(destinationUrl(qrData.original_url, qrData))
}
