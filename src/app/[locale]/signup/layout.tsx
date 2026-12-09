import type { ReactNode } from "react"
import type { Metadata } from "next"
import { getTranslations } from "next-intl/server"
import { languageAlternates } from "@/lib/site"

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
    const { locale } = await params
    const t = await getTranslations({ locale })
    return {
        title: t("signup.title"),
        alternates: {
            canonical: `/${locale}/signup`,
            languages: languageAlternates("/signup"),
        },
        openGraph: { url: `/${locale}/signup` },
    }
}

export default function SignupLayout({ children }: { children: ReactNode }) {
    return children
}
