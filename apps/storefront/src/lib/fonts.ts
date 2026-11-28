import localFont from "next/font/local"

// Self-hosted fonts (OFL licences in src/fonts). Provisional choice carried over
// from the archived "L'Envol" direction until DESIGN.md settles typography.

/** Source Serif 4: display headings and the wordmark. */
export const displayFont = localFont({
  src: [
    {
      path: "../fonts/source-serif-4-latin-400-normal.woff2",
      weight: "400",
      style: "normal",
    },
    {
      path: "../fonts/source-serif-4-latin-400-italic.woff2",
      weight: "400",
      style: "italic",
    },
  ],
  variable: "--font-source-serif",
  display: "swap",
})

/** Manrope (variable weight): text, interface, small caps labels. */
export const textFont = localFont({
  src: "../fonts/manrope-latin-wght-normal.woff2",
  weight: "200 800",
  variable: "--font-manrope",
  display: "swap",
})
