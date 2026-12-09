import type { Metadata } from "next";
import { NextIntlClientProvider } from 'next-intl';
import { getMessages, getTranslations } from 'next-intl/server';
import { INDEXED_LOCALES, getSiteUrl, languageAlternates, socialMetadata } from '@/lib/site';
import { routing } from '@/i18n/routing';
import { notFound } from 'next/navigation';
import "../globals.css";
import { GoogleTagManagerNoScript, GoogleTagManagerScript, hasGoogleTagManager } from '@/components/GoogleTagManager';
import ConsentBanner from "@/components/ConsentBanner";
import { archivo, martianMono } from "@/lib/fonts";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
    const { locale } = await params;
    const t = await getTranslations({ locale, namespace: "landing" });
    const appName = (await getTranslations({ locale, namespace: "common" }))("appName");
    const title = t("title");
    const description = t("description");
    const indexed = (INDEXED_LOCALES as readonly string[]).includes(locale);

    return {
        metadataBase: new URL(getSiteUrl()),
        title: { default: title, template: `%s | ${appName}` },
        description,
        applicationName: appName,
        alternates: {
            canonical: `/${locale}`,
            languages: languageAlternates(""),
        },
        ...socialMetadata({ locale, path: "", title, description, siteName: appName }),
        // Only locales offered in the language switcher are indexed
        robots: indexed ? { index: true, follow: true } : { index: false, follow: true },
    };
}

export function generateStaticParams() {
    return routing.locales.map((locale) => ({ locale }));
}

export default async function RootLayout({
    children,
    params
}: Readonly<{
    children: React.ReactNode;
    params: Promise<{ locale: string }>;
}>) {
    const { locale } = await params;

    // Ensure that the incoming `locale` is valid
    if (!routing.locales.includes(locale as (typeof routing.locales)[number])) {
        notFound();
    }

    // Providing all messages to the client
    // side is the easiest way to get started
    const messages = await getMessages();

    return (
        <html lang={locale} className={`${archivo.variable} ${martianMono.variable}`}>
            <body className="antialiased">
                <GoogleTagManagerNoScript />
                <NextIntlClientProvider messages={messages}>
                    {children}
                    {hasGoogleTagManager && <ConsentBanner />}
                </NextIntlClientProvider>
                <GoogleTagManagerScript />
            </body>
        </html>
    );
}

