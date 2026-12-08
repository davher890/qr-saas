import type { ReactNode } from "react"
import DashboardHeader from "@/components/DashboardHeader"

export default function DashboardLayout({ children }: { children: ReactNode }) {
    return (
        <div className="min-h-screen bg-gray-50 text-gray-800">
            <DashboardHeader />
            <main className="mx-auto max-w-6xl px-4 py-6 sm:px-6">{children}</main>
        </div>
    )
}
