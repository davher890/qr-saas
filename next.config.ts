import type { NextConfig } from "next";
import createNextIntlPlugin from 'next-intl/plugin';

const withNextIntl = createNextIntlPlugin('./src/i18n/request.ts');

// Public settings, read from the build environment and inlined into both the
// server and browser bundles. Next.js only does this automatically for
// NEXT_PUBLIC_* names, so these are mapped explicitly. They end up in the
// browser bundle: never list a secret here.
const PUBLIC_ENV = ["SUPABASE_URL", "SUPABASE_ANON_KEY", "APP_HOSTNAME", "GTM_ID"] as const;

const nextConfig: NextConfig = {
  env: Object.fromEntries(PUBLIC_ENV.map((name) => [name, process.env[name] ?? ""])),
};

export default withNextIntl(nextConfig);

// Make Cloudflare bindings available during `next dev`
import { initOpenNextCloudflareForDev } from "@opennextjs/cloudflare";
initOpenNextCloudflareForDev();
