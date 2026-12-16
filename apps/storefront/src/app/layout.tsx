import { displayFont, textFont } from "@lib/fonts"
import {
  analyticsEnabled,
  UMAMI_URL,
  UMAMI_WEBSITE_ID,
} from "@lib/util/analytics"
import { getBaseURL } from "@lib/util/env"
import { Metadata } from "next"
import Script from "next/script"
import "styles/globals.css"

export const metadata: Metadata = {
  metadataBase: new URL(getBaseURL()),
  title: "Domaine de Long-Pech · Vins AOP Gaillac",
  description:
    "Les vins du Domaine de Long-Pech, à Lisle-sur-Tarn (AOP Gaillac), en direct de la propriété : livraison en France ou retrait au domaine.",
  applicationName: "Domaine de Long-Pech",
  openGraph: {
    siteName: "Domaine de Long-Pech",
    locale: "fr_FR",
    type: "website",
  },
}

export default function RootLayout(props: { children: React.ReactNode }) {
  return (
    <html
      lang="fr"
      data-mode="light"
      className={`${displayFont.variable} ${textFont.variable}`}
    >
      <head>
        <link rel="ucp" href="/.well-known/ucp" />
      </head>
      <body>
        <main className="relative">{props.children}</main>
        {analyticsEnabled && (
          <Script
            src={`${UMAMI_URL}/script.js`}
            data-website-id={UMAMI_WEBSITE_ID}
            strategy="afterInteractive"
          />
        )}
      </body>
    </html>
  )
}
