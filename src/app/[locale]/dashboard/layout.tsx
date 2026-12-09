import type { ReactNode } from "react"
import type { Metadata } from "next"
import DashboardHeader from "@/components/DashboardHeader"
import BrowserTimeZone from "@/components/BrowserTimeZone"

// Signed-in area: keep it out of search results
export const metadata: Metadata = {
    robots: { index: false, follow: false },
}

export default function DashboardLayout({ children }: { children: ReactNode }) {
    return (
        <BrowserTimeZone>
            <div className="relative isolate min-h-screen overflow-x-clip">
                <DashboardHeader />
                <div aria-hidden="true" className="halftone-ink fade-radial pointer-events-none absolute right-0 top-16 -z-10 h-80 w-80 opacity-20" />
                <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">{children}</main>
            </div>
        </BrowserTimeZone>
    )
}
