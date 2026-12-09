import type { ReactNode } from "react"
import type { Metadata } from "next"
import { getTranslations } from "next-intl/server"
import { languageAlternates } from "@/lib/site"

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
    const { locale } = await params
    const t = await getTranslations({ locale })
    // A sign-in form has nothing worth indexing
    return {
        title: t("common.login"),
        robots: { index: false, follow: true },
        // Point at itself rather than inheriting the home page's canonical
        alternates: { canonical: `/${locale}/login`, languages: languageAlternates("/login") },
    }
}

export default function LoginLayout({ children }: { children: ReactNode }) {
    return children
}
