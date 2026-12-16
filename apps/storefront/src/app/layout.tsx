import { displayFont, textFont } from "@lib/fonts"
import { AGE_STATUS_SCRIPT } from "@lib/util/age-gate"
import { getBaseURL } from "@lib/util/env"
import AgeGate from "@modules/age-gate"
import { Metadata } from "next"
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
      className={`${displayFont.variable} ${textFont.variable} not-data-[age=ok]:overflow-hidden`}
      // `data-age` is set by the age script before React hydrates.
      suppressHydrationWarning
    >
      <head>
        {/* A plain inline script, not next/script: it must run before the
            first paint, or the age screen flashes for adults. React warns
            about it in dev when a page is rendered on the client (404). */}
        <script dangerouslySetInnerHTML={{ __html: AGE_STATUS_SCRIPT }} />
        <link rel="ucp" href="/.well-known/ucp" />
      </head>
      <body>
        <main className="relative">{props.children}</main>
        <AgeGate />
      </body>
    </html>
  )
}
