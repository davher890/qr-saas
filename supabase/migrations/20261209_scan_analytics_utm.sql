-- Scan analytics and campaign/UTM tracking.
-- Run once in the Supabase SQL editor (Dashboard -> SQL Editor -> New query) before deploying the app code.
-- Safe to run more than once.

-- Where and on what each scan happened. Filled by the /qr/[shortcode] route from
-- Cloudflare's request metadata and the request headers. Older scans stay NULL.
alter table public.qr_scans
  add column if not exists country     text,   -- ISO 3166-1 alpha-2, e.g. 'ES'
  add column if not exists region      text,
  add column if not exists city        text,
  add column if not exists timezone    text,   -- IANA, e.g. 'Europe/Madrid'
  add column if not exists device_type text,   -- 'mobile' | 'tablet' | 'desktop' | 'bot'
  add column if not exists os          text,
  add column if not exists browser     text,
  add column if not exists language    text;   -- primary subtag of Accept-Language, e.g. 'es'

-- Campaign grouping and UTM tagging for each QR code.
alter table public.qr_codes
  add column if not exists campaign    text,   -- free label, also used as utm_campaign
  add column if not exists placement   text,   -- where the code is printed, also used as utm_medium
  add column if not exists utm_enabled boolean not null default false;

create index if not exists qr_codes_user_campaign_idx on public.qr_codes (user_id, campaign);
create index if not exists qr_scans_qr_id_scanned_at_idx on public.qr_scans (qr_id, scanned_at);
