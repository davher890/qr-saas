import type { NextConfig } from "next";
import createNextIntlPlugin from 'next-intl/plugin';

const withNextIntl = createNextIntlPlugin('./src/i18n/request.ts');

// Public settings, read from the build environment and inlined into both the
// server and browser bundles. Next.js only does this automatically for
// NEXT_PUBLIC_* names, so these are mapped explicitly. They end up in the
// browser bundle: never list a secret here.
const PUBLIC_ENV = ["SUPABASE_URL", "SUPABASE_ANON_KEY", "APP_HOSTNAME", "GTM_ID"] as const;

// Crawlers that read the raw HTML without running JavaScript. Next.js streams metadata
// (<title>, description, canonical, hreflang, Open Graph) into the <body> unless the
// user agent matches htmlLimitedBots, and setting that option replaces Next's own list,
// so its defaults are repeated here and the AI search crawlers added.
const NEXT_DEFAULT_HTML_LIMITED_BOTS =
  "[\\w-]+-Google|Google-[\\w-]+|Chrome-Lighthouse|Slurp|DuckDuckBot|baiduspider|yandex|sogou|bitlybot|tumblr|vkShare|quora link preview|redditbot|ia_archiver|Bingbot|BingPreview|applebot|facebookexternalhit|facebookcatalog|Twitterbot|LinkedInBot|Slackbot|Discordbot|WhatsApp|SkypeUriPreview|Yeti|googleweblight";
const AI_CRAWLERS =
  "GPTBot|OAI-SearchBot|ChatGPT-User|PerplexityBot|Perplexity-User|ClaudeBot|Claude-User|Claude-SearchBot|anthropic-ai|CCBot|Amazonbot|Bytespider|meta-externalagent|cohere-ai|YouBot|DuckAssistBot|MistralAI-User";

const nextConfig: NextConfig = {
  env: Object.fromEntries(PUBLIC_ENV.map((name) => [name, process.env[name] ?? ""])),
  htmlLimitedBots: new RegExp(`${NEXT_DEFAULT_HTML_LIMITED_BOTS}|${AI_CRAWLERS}`, "i"),
};

export default withNextIntl(nextConfig);

// Make Cloudflare bindings available during `next dev`
import { initOpenNextCloudflareForDev } from "@opennextjs/cloudflare";
initOpenNextCloudflareForDev();
