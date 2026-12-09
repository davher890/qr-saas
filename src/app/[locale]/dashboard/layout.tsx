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
            <div className="min-h-screen bg-gray-50 text-gray-800">
                <DashboardHeader />
                <main className="mx-auto max-w-6xl px-4 py-6 sm:px-6">{children}</main>
            </div>
        </BrowserTimeZone>
    )
}
