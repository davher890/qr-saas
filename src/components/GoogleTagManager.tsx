import Script from "next/script"

// Only a well-formed container ID is ever written into the page
const GTM_ID = process.env.NEXT_PUBLIC_GTM_ID?.trim()
const VALID_ID = GTM_ID && /^GTM-[A-Z0-9]+$/.test(GTM_ID) ? GTM_ID : null

/** Google Tag Manager loader. Renders nothing unless NEXT_PUBLIC_GTM_ID is set. */
export function GoogleTagManagerScript() {
    if (!VALID_ID) return null
    return (
        <Script id="gtm" strategy="afterInteractive">
            {`(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);})(window,document,'script','dataLayer','${VALID_ID}');`}
        </Script>
    )
}

/** GTM fallback for visitors without JavaScript; place right after <body>. */
export function GoogleTagManagerNoScript() {
    if (!VALID_ID) return null
    return (
        <noscript>
            <iframe
                src={`https://www.googletagmanager.com/ns.html?id=${VALID_ID}`}
                height="0"
                width="0"
                style={{ display: "none", visibility: "hidden" }}
            />
        </noscript>
    )
}
