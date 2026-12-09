import { NextResponse } from "next/server"
import { supabase } from "@/lib/supabaseClient"

export async function GET(req: Request, { params }: { params: Promise<{ shortcode: string }> }) {
  const { shortcode } = await params
  const { data: qrData } = await supabase
    .from("qr_codes")
    .select("*")
    .eq("short_code", shortcode)
    .single()

  if (!qrData) return NextResponse.json({ error: "QR not found" }, { status: 404 })

  // Get IP & User-Agent
  // Cloudflare sets cf-connecting-ip; x-forwarded-for can hold a proxy chain, so take its first entry
  const ip =
    req.headers.get("cf-connecting-ip") ||
    req.headers.get("x-forwarded-for")?.split(",")[0].trim() ||
    "unknown"
  const ua = req.headers.get("user-agent") || "unknown"

  // Log scan
  await supabase.from("qr_scans").insert({
    qr_id: qrData.id,
    ip_address: ip,
    user_agent: ua
  })

  // Ensure URL is absolute for redirect
  let redirectUrl = qrData.original_url
  if (!redirectUrl.startsWith('http://') && !redirectUrl.startsWith('https://')) {
    redirectUrl = `https://${redirectUrl}`
  }

  // Redirect to the original URL
  return NextResponse.redirect(redirectUrl)
}
