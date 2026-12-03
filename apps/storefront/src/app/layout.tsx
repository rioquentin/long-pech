import { displayFont, textFont } from "@lib/fonts"
import { AGE_STATUS_SCRIPT } from "@lib/util/age-gate"
import { getBaseURL } from "@lib/util/env"
import AgeGate from "@modules/age-gate"
import { Metadata } from "next"
import "styles/globals.css"

export const metadata: Metadata = {
  metadataBase: new URL(getBaseURL()),
}

export default function RootLayout(props: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      data-mode="light"
      className={`${displayFont.variable} ${textFont.variable} not-data-[age=ok]:overflow-hidden`}
      // `data-age` is set by the age script before React hydrates.
      suppressHydrationWarning
    >
      <head>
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
