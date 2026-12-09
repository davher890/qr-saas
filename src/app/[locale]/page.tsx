"use client"

import { useEffect, useRef, useState, type CSSProperties } from "react"
import { useRouter } from "next/navigation"
import { useTranslations } from "next-intl"
import { QRCodeSVG } from "qrcode.react"
import { supabase } from "@/lib/supabaseClient"
import LanguageSwitcher from "@/components/LanguageSwitcher"
import { Link } from "@/i18n/routing"
import { getSiteUrl } from "@/lib/site"
import { track } from "@/lib/analytics"
import { CookieSettingsButton } from "@/components/ConsentBanner"
import { archivo, martianMono } from "./landingFonts"
import "./landing.css"

const FEATURES = ["dynamic", "analytics", "campaigns", "unlimited", "personalization", "bulk"] as const
// On wide screens these cards span two columns, giving a zigzag over three rows
const WIDE = new Set([1, 2, 5])

// Illustrative scans for the hero "tickets" (not real data; labelled as an example)
const DEMO_SCANS = [
    { flag: "🇪🇸", city: "Madrid", device: "iOS · Safari", time: "09:41", id: "0412" },
    { flag: "🇩🇪", city: "Berlin", device: "Android · Chrome", time: "12:07", id: "0413" },
    { flag: "🇫🇷", city: "Lyon", device: "iOS · Instagram", time: "18:22", id: "0414" },
] as const

/** Staggered page-load order for .reveal elements. */
const order = (i: number) => ({ "--i": i } as CSSProperties)

function LogoMark() {
    // Three finder squares: the part of a QR code everyone recognises
    return (
        <svg viewBox="0 0 24 24" className="h-7 w-7" aria-hidden="true">
            <rect x="1" y="1" width="9" height="9" fill="none" stroke="currentColor" strokeWidth="2.2" />
            <rect x="4" y="4" width="3" height="3" fill="var(--pink)" />
            <rect x="14" y="1" width="9" height="9" fill="none" stroke="currentColor" strokeWidth="2.2" />
            <rect x="17" y="4" width="3" height="3" fill="currentColor" />
            <rect x="1" y="14" width="9" height="9" fill="none" stroke="currentColor" strokeWidth="2.2" />
            <rect x="4" y="17" width="3" height="3" fill="currentColor" />
            <rect x="14" y="14" width="4" height="4" fill="currentColor" />
            <rect x="19" y="19" width="4" height="4" fill="var(--pink)" />
        </svg>
    )
}

function LoginPanel({ onClose }: { onClose: () => void }) {
    const t = useTranslations()
    const router = useRouter()
    const [email, setEmail] = useState("")
    const [password, setPassword] = useState("")
    const [error, setError] = useState<string | null>(null)
    const [busy, setBusy] = useState(false)
    const panelRef = useRef<HTMLFormElement>(null)

    useEffect(() => {
        const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose()
        const onClick = (e: MouseEvent) => {
            const target = e.target as HTMLElement
            if (!panelRef.current?.contains(target) && !target.closest("[data-login-toggle]")) onClose()
        }
        document.addEventListener("keydown", onKey)
        document.addEventListener("mousedown", onClick)
        return () => {
            document.removeEventListener("keydown", onKey)
            document.removeEventListener("mousedown", onClick)
        }
    }, [onClose])

    const handleLogin = async (e: React.FormEvent) => {
        e.preventDefault()
        setBusy(true)
        setError(null)
        const { error } = await supabase.auth.signInWithPassword({ email, password })
        if (error) {
            setBusy(false)
            setError(error.message)
            return
        }
        track({ event: "login", method: "email" })
        router.push("/dashboard")
    }

    const field = "w-full border-2 border-[var(--ink)] bg-[var(--paper)] px-3 py-2.5 text-base outline-none placeholder:text-[var(--ink-soft)]"

    return (
        <div className="absolute right-4 top-[calc(100%+14px)] z-50 w-[min(22rem,calc(100vw-2rem))] sm:right-6">
        <form
            ref={panelRef}
            onSubmit={handleLogin}
            aria-label={t("common.login")}
            className="crop border-2 border-[var(--ink)] bg-[var(--paper)] p-5 shadow-[8px_8px_0_var(--ink)]"
        >
            <div className="mb-4 flex items-center justify-between">
                <p className="display text-xl">{t("common.login")}</p>
                <button type="button" onClick={onClose} className="mono text-xs uppercase underline-offset-2 hover:underline">
                    {t("landing.login.close")}
                </button>
            </div>
            <label htmlFor="login-email" className="mono mb-1 block text-[0.7rem] uppercase">{t("common.email")}</label>
            <input
                id="login-email"
                type="email"
                autoComplete="email"
                required
                autoFocus
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className={`${field} mb-3`}
            />
            <label htmlFor="login-password" className="mono mb-1 block text-[0.7rem] uppercase">{t("common.password")}</label>
            <input
                id="login-password"
                type="password"
                autoComplete="current-password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className={field}
            />
            {error && (
                <p role="alert" className="mono mt-3 border-l-4 border-[var(--pink)] bg-[var(--paper-deep)] px-3 py-2 text-xs">
                    {error}
                </p>
            )}
            <button type="submit" disabled={busy} className="btn btn-ink mt-5 w-full disabled:opacity-60">
                {busy ? t("common.loading") : t("common.login")}
            </button>
            <p className="mt-4 text-center text-sm">
                <Link href="/signup" className="font-semibold underline decoration-[var(--pink)] decoration-2 underline-offset-4">
                    {t("common.signup")}
                </Link>
            </p>
        </form>
        </div>
    )
}

export default function LandingPage() {
    const t = useTranslations()
    const [loginOpen, setLoginOpen] = useState(false)

    const faq = t.raw("landing.faq.questions") as { question: string; answer: string }[]
    const ticker = t.raw("landing.ticker") as string[]
    const steps = t.raw("landing.how.steps") as { title: string; description: string }[]
    const whyFree = t.raw("landing.whyFree.features") as string[]

    const structuredData = [
        {
            "@context": "https://schema.org",
            "@type": "WebApplication",
            name: t("common.appName"),
            url: getSiteUrl(),
            description: t("landing.description"),
            applicationCategory: "BusinessApplication",
            operatingSystem: "Web",
            offers: { "@type": "Offer", price: "0", priceCurrency: "EUR" },
        },
        {
            "@context": "https://schema.org",
            "@type": "FAQPage",
            mainEntity: faq.map((item) => ({
                "@type": "Question",
                name: item.question,
                acceptedAnswer: { "@type": "Answer", text: item.answer },
            })),
        },
    ]

    return (
        <div className={`landing ${archivo.variable} ${martianMono.variable}`}>
            <script
                type="application/ld+json"
                // Escape "<" so translated text can't close the script tag
                dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData).replace(/</g, "\\u003c") }}
            />

            {/* Masthead */}
            <nav className="sticky top-0 z-40 border-b-2 border-[var(--ink)] bg-[var(--paper)]/95 backdrop-blur">
                <div className="relative mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
                    <Link href="/" aria-label={t("common.appName")} className="flex min-w-0 items-center gap-2">
                        <LogoMark />
                        <span aria-hidden="true" className="display hidden whitespace-nowrap text-base min-[430px]:inline sm:text-xl">{t("common.appName")}</span>
                    </Link>
                    <div className="flex items-center gap-2 sm:gap-3">
                        <div className="hidden sm:block"><LanguageSwitcher /></div>
                        <button
                            type="button"
                            data-login-toggle
                            aria-expanded={loginOpen}
                            onClick={() => setLoginOpen((open) => !open)}
                            className="mono whitespace-nowrap px-1.5 py-2 text-[0.7rem] uppercase underline-offset-4 hover:underline sm:px-2 sm:text-sm"
                        >
                            {t("common.login")}
                        </button>
                        <Link href="/signup" className="btn btn-ink whitespace-nowrap !px-3 !py-2 !text-[0.7rem] sm:!px-4 sm:!text-sm">
                            {t("common.signup")}
                        </Link>
                    </div>
                    {loginOpen && <LoginPanel onClose={() => setLoginOpen(false)} />}
                </div>
            </nav>

            {/* Hero */}
            <header className="relative mx-auto grid max-w-7xl items-center gap-12 px-4 pb-16 pt-12 sm:px-6 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)] lg:gap-8 lg:pb-24 lg:pt-20">
                <div aria-hidden="true" className="halftone-pink fade-radial pointer-events-none absolute -left-24 top-10 -z-10 h-80 w-80 opacity-70" />
                <div>
                    <p className="reveal mono mb-6 inline-block border-2 border-[var(--ink)] bg-[var(--yellow)] px-2.5 py-1 text-[0.7rem] uppercase sm:text-xs" style={order(0)}>
                        {t("landing.hero.eyebrow")}
                    </p>
                    <h1 className="reveal display misreg break-words text-[clamp(1.9rem,8vw,4.4rem)] uppercase lg:text-[clamp(2.5rem,4.4vw,5rem)]" style={order(1)}>
                        {/* Keep a spaced dash on the line before it rather than alone on its own */}
                        {t("landing.hero.title").replace(/ ([—–-]) /g, "\u00a0$1 ")}
                    </h1>
                    <p className="reveal mt-7 max-w-xl text-lg leading-relaxed text-[var(--ink-soft)] sm:text-xl" style={order(2)}>
                        {t("landing.hero.subtitle")}
                    </p>
                    <div className="reveal mt-9 flex flex-wrap items-center gap-4" style={order(3)}>
                        <Link href="/signup" className="btn btn-ink">
                            {t("common.getStarted")} <span aria-hidden="true">→</span>
                        </Link>
                        <a href="#how" className="btn btn-paper">{t("landing.hero.secondaryCta")}</a>
                    </div>
                </div>

                {/* Poster: a real, scannable code with scan tickets printing beside it */}
                <div className="reveal relative mx-auto flex w-full max-w-sm flex-col items-center lg:max-w-none lg:flex-row lg:items-center lg:justify-center" style={order(2)}>
                    <figure className="crop relative w-[min(18rem,78vw)] shrink-0 lg:w-[15rem] xl:w-[18rem] rotate-[-2.5deg] border-2 border-[var(--ink)] bg-[var(--paper)] p-5 shadow-[10px_10px_0_var(--ink)]">
                        <div className="relative overflow-hidden">
                            {/* Misregistered pink plate under the ink plate */}
                            <QRCodeSVG
                                value={getSiteUrl()}
                                size={256}
                                fgColor="#ff3fa4"
                                bgColor="transparent"
                                marginSize={0}
                                aria-hidden="true"
                                className="absolute left-[5px] top-[4px] h-auto w-full opacity-80"
                            />
                            <QRCodeSVG
                                value={getSiteUrl()}
                                size={256}
                                fgColor="#171512"
                                bgColor="transparent"
                                marginSize={0}
                                title={t("landing.hero.scanMe")}
                                className="relative h-auto w-full mix-blend-multiply"
                            />
                            <span className="scanline" aria-hidden="true" />
                        </div>
                        <figcaption className="mono mt-4 flex items-center justify-between text-[0.68rem] uppercase">
                            <span>{t("landing.hero.scanMe")}</span>
                            <span className="bg-[var(--ink)] px-1.5 py-0.5 text-[var(--paper)]">qrhubapp.com</span>
                        </figcaption>
                    </figure>

                    {/* Beside the poster on wide screens, overlapping only its border so the code stays scannable */}
                    <div className="relative z-10 mt-10 flex flex-col items-center gap-3 lg:-ml-4 lg:mt-12 lg:items-start" aria-label={t("landing.hero.liveLabel")}>
                        <p className="mono text-[0.65rem] uppercase text-[var(--ink-soft)]">● {t("landing.hero.liveLabel")}</p>
                        {DEMO_SCANS.map((scan, i) => (
                            <div
                                key={scan.id}
                                className="ticket mono relative w-56 border-2 lg:w-48 xl:w-56 border-[var(--ink)] bg-[var(--paper)] px-3 py-2.5 text-[0.7rem] shadow-[4px_4px_0_var(--blue)]"
                                style={{ "--i": i, "--r": `${[1.5, -1, 2][i]}deg` } as CSSProperties}
                            >
                                <div className="flex justify-between border-b border-dashed border-[var(--ink-soft)] pb-1.5 uppercase">
                                    <span>Scan #{scan.id}</span>
                                    <span>{scan.time}</span>
                                </div>
                                <p className="mt-1.5 text-sm font-semibold">{scan.flag} {scan.city}</p>
                                <p className="text-[var(--ink-soft)]">{scan.device}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </header>

            {/* Placements ticker */}
            <div className="overflow-hidden border-y-2 border-[var(--ink)] bg-[var(--ink)] py-3 text-[var(--paper)]" aria-hidden="true">
                <div className="marquee">
                    {[0, 1].map((copy) => (
                        <div key={copy} className="flex shrink-0">
                            {ticker.map((item) => (
                                <span key={`${copy}-${item}`} className="display flex items-center gap-6 px-6 text-xl uppercase sm:text-2xl">
                                    {item}
                                    <span className="text-[var(--pink)]">✳</span>
                                </span>
                            ))}
                        </div>
                    ))}
                </div>
            </div>

            <main>
                {/* Features as a proof sheet */}
                <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:py-28">
                    <div className="mb-14 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
                        <h2 className="display misreg-blue max-w-3xl break-words text-[clamp(1.7rem,7vw,3rem)] uppercase">{t("landing.features.title")}</h2>
                        <p className="mono text-xs uppercase text-[var(--ink-soft)]">{t("landing.features.kicker")}</p>
                    </div>
                    <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
                        {FEATURES.map((key, i) => (
                            <article
                                key={key}
                                className={`proof crop flex flex-col p-6 sm:p-7 ${WIDE.has(i) ? "lg:col-span-2" : ""} ${i === 1 ? "bg-[var(--paper-deep)]" : ""}`}
                            >
                                <span className="mono mb-8 flex items-center justify-between text-xs">
                                    <span className="bg-[var(--ink)] px-1.5 py-0.5 text-[var(--paper)]">{String(i + 1).padStart(2, "0")}</span>
                                    <span aria-hidden="true" className="h-3 w-3 rounded-full" style={{ background: ["var(--pink)", "var(--blue)", "var(--yellow)"][i % 3] }} />
                                </span>
                                <h3 className={`display mb-3 uppercase ${WIDE.has(i) ? "text-3xl sm:text-4xl" : "break-words text-2xl [font-stretch:108%]"}`}>
                                    {t(`landing.features.${key}.title`)}
                                </h3>
                                <p className="mt-auto leading-relaxed text-[var(--ink-soft)]">{t(`landing.features.${key}.description`)}</p>
                            </article>
                        ))}
                    </div>
                </section>

                {/* How it works */}
                <section id="how" className="relative scroll-mt-20 border-y-2 border-[var(--ink)] bg-[var(--paper-deep)]">
                    <div aria-hidden="true" className="halftone-ink fade-radial pointer-events-none absolute right-0 top-0 h-72 w-72 opacity-25" />
                    <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:py-24">
                        <h2 className="display mb-14 break-words text-[clamp(1.7rem,7vw,3rem)] uppercase">{t("landing.how.title")}</h2>
                        <ol className="grid gap-10 md:grid-cols-3">
                            {steps.map((step, i) => (
                                <li key={step.title} className="relative">
                                    <span className="display misreg block text-[5.5rem] leading-none text-[var(--paper)] [-webkit-text-stroke:2px_var(--ink)]">
                                        {i + 1}
                                    </span>
                                    <h3 className="display mt-4 text-2xl uppercase">{step.title}</h3>
                                    <p className="mt-3 leading-relaxed text-[var(--ink-soft)]">{step.description}</p>
                                </li>
                            ))}
                        </ol>
                    </div>
                </section>

                {/* Why free */}
                <section className="mx-auto grid max-w-7xl gap-12 px-4 py-20 sm:px-6 lg:grid-cols-2 lg:py-28">
                    <div>
                        <h2 className="display misreg break-words text-[clamp(1.7rem,7vw,3rem)] uppercase">{t("landing.whyFree.title")}</h2>
                        <p className="mt-6 max-w-lg text-lg leading-relaxed text-[var(--ink-soft)]">{t("landing.whyFree.description")}</p>
                    </div>
                    <ul className="flex flex-col">
                        {whyFree.map((item) => (
                            <li key={item} className="flex items-start gap-4 border-b-2 border-dashed border-[var(--ink)] py-4 first:border-t-2 first:border-solid">
                                <span aria-hidden="true" className="mt-1.5 h-3.5 w-3.5 shrink-0 bg-[var(--pink)] outline outline-2 outline-offset-2 outline-[var(--ink)]" />
                                <span className="text-lg">{item}</span>
                            </li>
                        ))}
                    </ul>
                </section>

                {/* FAQ */}
                <section className="mx-auto max-w-4xl px-4 pb-24 sm:px-6">
                    <h2 className="display mb-10 break-words text-[clamp(1.7rem,7vw,3rem)] uppercase">{t("landing.faq.title")}</h2>
                    <div className="border-t-2 border-[var(--ink)]">
                        {faq.map((item) => (
                            <details key={item.question} className="group border-b-2 border-[var(--ink)]">
                                <summary className="flex items-center justify-between gap-6 py-5 text-lg font-bold sm:text-xl">
                                    {item.question}
                                    <span aria-hidden="true" className="plus mono text-2xl text-[var(--pink)]">+</span>
                                </summary>
                                <p className="max-w-3xl pb-6 leading-relaxed text-[var(--ink-soft)]">{item.answer}</p>
                            </details>
                        ))}
                    </div>
                </section>

                {/* Final call to action */}
                <section className="relative overflow-hidden border-y-2 border-[var(--ink)] bg-[var(--pink)]">
                    <div aria-hidden="true" className="halftone-ink pointer-events-none absolute inset-0 opacity-20" />
                    <div className="relative mx-auto flex max-w-7xl flex-col items-start gap-8 px-4 py-20 sm:px-6 lg:flex-row lg:items-center lg:justify-between">
                        <div>
                            <h2 className="display max-w-3xl break-words text-[clamp(1.8rem,7.6vw,3.75rem)] uppercase">{t("landing.cta.title")}</h2>
                            <p className="mt-4 max-w-xl text-lg">{t("landing.cta.subtitle")}</p>
                        </div>
                        <Link href="/signup" className="btn btn-ink shrink-0 !shadow-[5px_5px_0_var(--paper)]">
                            {t("common.getStarted")} <span aria-hidden="true">→</span>
                        </Link>
                    </div>
                </section>
            </main>

            <footer className="bg-[var(--ink)] text-[var(--paper)]">
                <div className="mono mx-auto flex max-w-7xl flex-col gap-4 px-4 py-8 text-xs uppercase sm:flex-row sm:items-center sm:justify-between sm:px-6">
                    <span>{t("landing.footer.copyright", { year: new Date().getFullYear() })}</span>
                    <span className="flex items-center gap-4">
                        <span className="sm:hidden"><LanguageSwitcher /></span>
                        <CookieSettingsButton />
                    </span>
                </div>
            </footer>
        </div>
    )
}
