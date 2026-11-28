// Full-resolution screenshots of the local storefront, for visual checks.
//
// Usage (from apps/storefront, with the storefront running on :8000):
//   node scripts/capture.mjs <out-dir> [path] [selector] [width] [height]
// Example:
//   node scripts/capture.mjs ../../docs/captures /fr "section[aria-labelledby=cuvees-title]"
//
// With a selector, only that element is captured (the page is scrolled through
// first so scroll-linked content is drawn). Reduced motion is emulated so the
// captures are deterministic.

import { mkdir } from "node:fs/promises"
import { chromium } from "@playwright/test"

const [outDir = "captures", path = "/fr", selector, width = "1440", height = "900"] =
  process.argv.slice(2)

await mkdir(outDir, { recursive: true })
const browser = await chromium.launch()
const page = await browser.newPage({
  viewport: { width: Number(width), height: Number(height) },
  deviceScaleFactor: 1,
  reducedMotion: "reduce",
})
await page.goto(`http://localhost:8000${path}`, { waitUntil: "networkidle" })

const name = `${path.replace(/\W+/g, "-").replace(/^-|-$/g, "") || "home"}-${width}`
if (selector) {
  const element = page.locator(selector).first()
  await element.scrollIntoViewIfNeeded()
  await page.waitForTimeout(600)
  const file = `${outDir}/${name}-section.png`
  await element.screenshot({ path: file })
  console.log(file)
} else {
  const file = `${outDir}/${name}.png`
  await page.screenshot({ path: file, fullPage: true })
  console.log(file)
}
await browser.close()
