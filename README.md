This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## 🌍 Internationalization (i18n)

This project supports **4 languages** out of the box:
- 🇬🇧 English (en)
- 🇪🇸 Spanish (es)
- ~~🇫🇷 French (fr)~~
- ~~🇩🇪 German (de)~~

The app automatically detects the user's browser language and redirects accordingly!

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Database migrations

SQL changes live in `supabase/migrations/`. Run each new file once in the Supabase SQL editor
(Dashboard → SQL Editor → New query) **before** deploying the code that needs it. The files are
written to be safe to run more than once.

- `20261209_scan_analytics_utm.sql`: per-scan country, city, time zone, device, OS, browser and
  language, plus `campaign`, `placement` and `utm_enabled` on QR codes.
- `20261210_qr_codes_schema_rls.sql`: moves `qr_codes`, `qr_scans` and `admins` from `public` to the
  `qr_codes` schema (the Supabase project is shared, so other tables stay) and
  turns on row-level security, so each user reaches only their own QR codes and scans and the
  public key reaches nothing. Add `qr_codes` under Project Settings → Data API → Exposed schemas
  first; then deploy, then run it (the app is down in between).

The app reads the `qr_codes` schema (`src/lib/dbSchema.ts`). The short-link route `/qr/[code]` uses
the service key on the server, so `SUPABASE_SERVICE_ROLE_KEY` must be set as a runtime secret.

## Analytics and cookie consent

Google Tag Manager loads when the `GTM_ID` build variable is set (GA4 is configured inside GTM).

- **Consent:** Google Consent Mode v2. Every storage type starts as `denied`; a banner asks the
  visitor, and only `analytics_storage` is ever granted (the site runs no ads). The choice is kept
  in `localStorage` (`qrhub_consent`) and can be changed from "Cookie settings" in the landing footer.
  Code: `src/lib/analytics.ts`, `src/components/ConsentBanner.tsx`.
- **Custom events** pushed to the `dataLayer` (`track()` in `src/lib/analytics.ts`), with no personal data:

  | Event | Parameters |
  |---|---|
  | `sign_up`, `login` | `method` |
  | `qr_created` | `method` (`single` or `bulk`), `count`, `utm_enabled`, `has_campaign` |
  | `qr_updated` | `utm_enabled`, `has_campaign` |
  | `qr_deleted` | — |
  | `qr_downloaded` | `location` (`card` or `detail`), `size` |
  | `qr_link_copied` | `location` |

  To send them to GA4, in GTM create a **Custom Event** trigger with event name
  `sign_up|login|qr_created|qr_updated|qr_deleted|qr_downloaded|qr_link_copied` (regex), and a
  **Google Analytics: GA4 Event** tag with event name `{{Event}}`, the parameters above as
  Data Layer Variables, and that trigger.

## Deploy on Cloudflare Workers

The app runs on Cloudflare Workers through the [OpenNext Cloudflare adapter](https://opennext.js.org/cloudflare). Config lives in `wrangler.jsonc` and `open-next.config.ts`. Prerendered pages are served read-only from static assets (the app uses no ISR), so no R2, KV or D1 bindings are needed.

### Environment variables

| Variable | When it's needed | Where to set it |
| --- | --- | --- |
| `SUPABASE_URL` | Build time (inlined into the server and browser bundles via `env` in `next.config.ts`) | Build environment: `.env.local` locally, or Workers Builds → *Build variables and secrets* |
| `SUPABASE_ANON_KEY` | Build time | Same as above |
| `APP_HOSTNAME` | Build time; the base URL encoded in QR codes, e.g. `https://qr.example.com` | Same as above |
| `GTM_ID` | Build time, optional; Google Tag Manager container (`GTM-XXXXXXX`). Empty disables GTM | Same as above |
| `SUPABASE_SERVICE_ROLE_KEY` | Runtime (admin API routes) | `npx wrangler secret put SUPABASE_SERVICE_ROLE_KEY` |

The four public variables are mapped in `next.config.ts` because Next.js only exposes `NEXT_PUBLIC_*` names to the browser on its own; anything added to that list becomes public. `.env` is committed with empty values as a template; put real values in `.env.local` (git-ignored) and never commit them, since this repository is public. For local Workers runs, also copy `.dev.vars.example` to `.dev.vars`.

### Commands

```bash
npm run preview   # build and run the Worker locally (http://localhost:8787)
npm run deploy    # build and deploy to Cloudflare
```

`npm run deploy` needs `npx wrangler login` first (or `CLOUDFLARE_API_TOKEN` in CI). To deploy on every push instead, connect the repository in the Cloudflare dashboard (Workers & Pages → Create → Import a repository) with build command `npx opennextjs-cloudflare build` and deploy command `npx opennextjs-cloudflare deploy`.
