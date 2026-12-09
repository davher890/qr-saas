import type { ReactNode } from "react"
import type { Metadata } from "next"
import { getTranslations } from "next-intl/server"
import { languageAlternates, socialMetadata } from "@/lib/site"

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
    const { locale } = await params
    const t = await getTranslations({ locale })
    const title = t("signup.title")
    const description = t("signup.metaDescription")
    return {
        title,
        description,
        alternates: {
            canonical: `/${locale}/signup`,
            languages: languageAlternates("/signup"),
        },
        ...socialMetadata({ locale, path: "/signup", title, description, siteName: t("common.appName") }),
    }
}

export default function SignupLayout({ children }: { children: ReactNode }) {
    return children
}
