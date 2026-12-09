/** Three finder squares: the part of a QR code everyone recognises. */
export default function LogoMark({ className = "h-7 w-7" }: { className?: string }) {
    return (
        <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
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
