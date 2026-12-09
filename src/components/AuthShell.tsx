import type { ReactNode } from "react"
import { Link } from "@/i18n/routing"
import LanguageSwitcher from "./LanguageSwitcher"
import LogoMark from "./LogoMark"

/**
 * Frame for the sign-in and sign-up pages: masthead, and a form "sheet" pinned
 * beside a big misregistered headline over a halftone field.
 */
export default function AuthShell({ appName, backLabel, kicker, title, children }: {
    appName: string
    backLabel: string
    kicker: string
    title: string
    children: ReactNode
}) {
    return (
        <div className="relative isolate flex min-h-screen flex-col overflow-x-clip">
            <nav className="border-b-2 border-ink">
                <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
                    <Link href="/" aria-label={appName} className="flex items-center gap-2">
                        <LogoMark />
                        <span aria-hidden="true" className="display hidden whitespace-nowrap text-base min-[430px]:inline sm:text-xl">{appName}</span>
                    </Link>
                    <div className="flex items-center gap-3">
                        <LanguageSwitcher />
                        <Link href="/" className="mono hidden whitespace-nowrap text-xs uppercase underline-offset-4 hover:underline sm:inline">
                            ← {backLabel}
                        </Link>
                    </div>
                </div>
            </nav>

            <main className="relative mx-auto grid w-full max-w-6xl flex-1 items-center gap-10 px-4 py-12 sm:px-6 lg:grid-cols-[1fr_minmax(0,26rem)] lg:gap-16 lg:py-20">
                <div aria-hidden="true" className="halftone-pink fade-radial pointer-events-none absolute -left-16 top-8 -z-10 h-96 w-96 opacity-60" />
                <div className="reveal" style={{ "--i": 0 } as React.CSSProperties}>
                    <p className="tag mb-5 bg-yellow">{kicker}</p>
                    <h1 className="display misreg break-words text-[clamp(2.2rem,9vw,5rem)] uppercase">{title}</h1>
                </div>
                <div className="reveal crop sheet p-6 sm:p-8" style={{ "--i": 1 } as React.CSSProperties}>
                    {children}
                </div>
            </main>
        </div>
    )
}
