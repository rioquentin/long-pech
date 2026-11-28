// Builds the contour map of the Long Pech hillside for the home page "terroir"
// section, from real IGN elevation data (RGE ALTI).
//
// 1. Samples an elevation grid around the domain (cached in
//    scripts/data/terroir-grid.json; pass --refresh to fetch it again).
// 2. Smooths and upsamples it, then traces contour lines with d3-contour.
// 3. Writes a small TypeScript module with one SVG path per elevation level.
//
// Usage (from apps/storefront): node scripts/build-terroir-contours.mjs [--refresh]

import { existsSync } from "node:fs"
import { mkdir, readFile, writeFile } from "node:fs/promises"

import { contours } from "d3-contour"

// Domain location, geocoded from "582 route de Lapeyrière, 81310 Lisle-sur-Tarn".
const DOMAIN = { lon: 1.752598, lat: 43.894592 }

// Area: from the Tarn valley south of the hill up past the ridge, about
// 6.4 km wide and 7.8 km tall.
const AREA = { west: 1.7126, east: 1.7926, south: 43.845, north: 43.915 }
const COLUMNS = 72
const ROWS = 88

const CACHE = new URL("./data/terroir-grid.json", import.meta.url)
const OUTPUT = new URL(
  "../src/modules/home/components/terroir/contours.ts",
  import.meta.url
)

/** Width of the SVG coordinate space; the height follows the area's aspect. */
const VIEW_WIDTH = 1000
/** Contour interval in metres; every fifth line is a major (index) contour. */
const INTERVAL = 5
const MAJOR_EVERY = 25
/** Upsampling factor before tracing, for smoother lines. */
const UPSAMPLE = 2
/** Simplification tolerance, in SVG units (the map is 1000 wide). */
const SIMPLIFY = 1.2

const CHUNK = 450

async function fetchGrid() {
  const points = []
  for (let row = 0; row < ROWS; row++) {
    const lat = AREA.north - ((AREA.north - AREA.south) * row) / (ROWS - 1)
    for (let column = 0; column < COLUMNS; column++) {
      const lon = AREA.west + ((AREA.east - AREA.west) * column) / (COLUMNS - 1)
      points.push([lon.toFixed(6), lat.toFixed(6)])
    }
  }

  const elevations = []
  for (let start = 0; start < points.length; start += CHUNK) {
    const chunk = points.slice(start, start + CHUNK)
    const response = await fetch(
      "https://data.geopf.fr/altimetrie/1.0/calcul/alti/rest/elevation.json",
      {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          lon: chunk.map((p) => p[0]).join("|"),
          lat: chunk.map((p) => p[1]).join("|"),
          resource: "ign_rge_alti_wld",
          zonly: "true",
        }),
        signal: AbortSignal.timeout(60_000),
      }
    )
    if (!response.ok) {
      throw new Error(`IGN altimetry API: ${response.status} ${await response.text()}`)
    }
    const { elevations: values } = await response.json()
    elevations.push(...values)
    console.log(`fetched ${elevations.length}/${points.length}`)
    await new Promise((resolve) => setTimeout(resolve, 400))
  }
  return { area: AREA, columns: COLUMNS, rows: ROWS, elevations }
}

/** Separable box blur, a few passes approximate a Gaussian. */
function blur(values, width, height, radius, passes) {
  let current = Float64Array.from(values)
  for (let pass = 0; pass < passes; pass++) {
    const horizontal = new Float64Array(current.length)
    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        let sum = 0
        let count = 0
        for (let k = -radius; k <= radius; k++) {
          const xx = Math.min(width - 1, Math.max(0, x + k))
          sum += current[y * width + xx]
          count++
        }
        horizontal[y * width + x] = sum / count
      }
    }
    const vertical = new Float64Array(current.length)
    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        let sum = 0
        let count = 0
        for (let k = -radius; k <= radius; k++) {
          const yy = Math.min(height - 1, Math.max(0, y + k))
          sum += horizontal[yy * width + x]
          count++
        }
        vertical[y * width + x] = sum / count
      }
    }
    current = vertical
  }
  return current
}

/** Bilinear upsampling of a grid. */
function upsample(values, width, height, factor) {
  const outWidth = (width - 1) * factor + 1
  const outHeight = (height - 1) * factor + 1
  const out = new Float64Array(outWidth * outHeight)
  for (let y = 0; y < outHeight; y++) {
    const sy = y / factor
    const y0 = Math.floor(sy)
    const y1 = Math.min(height - 1, y0 + 1)
    const ty = sy - y0
    for (let x = 0; x < outWidth; x++) {
      const sx = x / factor
      const x0 = Math.floor(sx)
      const x1 = Math.min(width - 1, x0 + 1)
      const tx = sx - x0
      const top = values[y0 * width + x0] * (1 - tx) + values[y0 * width + x1] * tx
      const bottom = values[y1 * width + x0] * (1 - tx) + values[y1 * width + x1] * tx
      out[y * outWidth + x] = top * (1 - ty) + bottom * ty
    }
  }
  return { values: out, width: outWidth, height: outHeight }
}

/** Squared distance from point p to segment ab. */
function segmentDistance2(p, a, b) {
  const dx = b[0] - a[0]
  const dy = b[1] - a[1]
  const length2 = dx * dx + dy * dy
  const t =
    length2 === 0
      ? 0
      : Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / length2))
  const x = a[0] + t * dx - p[0]
  const y = a[1] + t * dy - p[1]
  return x * x + y * y
}

/** Ramer-Douglas-Peucker simplification of a polyline. */
function simplify(points, tolerance) {
  if (points.length < 3) return points
  const keep = new Uint8Array(points.length)
  keep[0] = 1
  keep[points.length - 1] = 1
  const stack = [[0, points.length - 1]]
  const tolerance2 = tolerance * tolerance
  while (stack.length) {
    const [start, end] = stack.pop()
    let worst = -1
    let worstDistance = tolerance2
    for (let i = start + 1; i < end; i++) {
      const d = segmentDistance2(points[i], points[start], points[end])
      if (d > worstDistance) {
        worst = i
        worstDistance = d
      }
    }
    if (worst > 0) {
      keep[worst] = 1
      stack.push([start, worst], [worst, end])
    }
  }
  return points.filter((_, i) => keep[i])
}

const grid =
  existsSync(CACHE) && !process.argv.includes("--refresh")
    ? JSON.parse(await readFile(CACHE, "utf8"))
    : await fetchGrid()

if (!existsSync(CACHE) || process.argv.includes("--refresh")) {
  await mkdir(new URL("./data/", import.meta.url), { recursive: true })
  await writeFile(CACHE, JSON.stringify(grid))
}

const smooth = blur(grid.elevations, grid.columns, grid.rows, 1, 2)
const fine = upsample(smooth, grid.columns, grid.rows, UPSAMPLE)

const min = Math.min(...fine.values)
const max = Math.max(...fine.values)
const first = Math.ceil(min / INTERVAL) * INTERVAL
const thresholds = []
for (let level = first; level < max; level += INTERVAL) {
  thresholds.push(level)
}

const scale = VIEW_WIDTH / (fine.width - 1)
const viewHeight = Math.round((fine.height - 1) * scale)
/**
 * d3-contour closes each polygon along the edge of the grid. Those edge runs
 * are not contour lines, so each ring is split into open polylines without them.
 */
function openLines(ring) {
  const onBorder = ([x, y]) =>
    x <= 0.5 || y <= 0.5 || x >= fine.width - 1.5 || y >= fine.height - 1.5
  const lines = []
  let current = []
  for (let i = 1; i < ring.length; i++) {
    const a = ring[i - 1]
    const b = ring[i]
    if (onBorder(a) && onBorder(b)) {
      if (current.length > 1) lines.push(current)
      current = []
      continue
    }
    if (current.length === 0) current.push(a)
    current.push(b)
  }
  if (current.length > 1) lines.push(current)
  return lines
}

const levels = contours()
  .size([fine.width, fine.height])
  .thresholds(thresholds)(Array.from(fine.values))
  .map((geometry) => {
    const d = geometry.coordinates
      .flatMap((polygon) => polygon.flatMap(openLines))
      .map((line) =>
        simplify(
          line.map(([x, y]) => [x * scale, y * scale]),
          SIMPLIFY
        )
      )
      // Drop tiny fragments (noise bumps) that would only add specks.
      .filter((line) => line.length > 3)
      .map(
        (line) =>
          "M" + line.map(([x, y]) => `${Math.round(x)},${Math.round(y)}`).join("L")
      )
      .join("")
    return {
      elevation: geometry.value,
      major: geometry.value % MAJOR_EVERY === 0,
      d,
    }
  })
  .filter((level) => level.d.length > 0)

/** Position (in the SVG space) of a geographic point inside the area. */
function project(lon, lat) {
  const x = ((lon - AREA.west) / (AREA.east - AREA.west)) * VIEW_WIDTH
  const y = ((AREA.north - lat) / (AREA.north - AREA.south)) * viewHeight
  return { x: Math.round(x), y: Math.round(y) }
}

// Exact elevation at the domain (the grid is smoothed, so it is queried directly).
const domainResponse = await fetch(
  `https://data.geopf.fr/altimetrie/1.0/calcul/alti/rest/elevation.json?lon=${DOMAIN.lon}&lat=${DOMAIN.lat}&resource=ign_rge_alti_wld&zonly=true`,
  { signal: AbortSignal.timeout(30_000) }
)
if (!domainResponse.ok) {
  throw new Error(`IGN altimetry API: ${domainResponse.status}`)
}
const domainElevation = Math.round((await domainResponse.json()).elevations[0])

// Lowest point of the map: the Tarn valley side.
let lowIndex = 0
for (let i = 1; i < fine.values.length; i++) {
  if (fine.values[i] < fine.values[lowIndex]) lowIndex = i
}
const lowPoint = {
  x: Math.round((lowIndex % fine.width) * scale),
  y: Math.round(Math.floor(lowIndex / fine.width) * scale),
}

const source = `// Generated by scripts/build-terroir-contours.mjs from IGN RGE ALTI data. Do not edit.
// Contour lines every ${INTERVAL} m around the Domaine de Long-Pech (Lisle-sur-Tarn),
// ${Math.round(min)} m to ${Math.round(max)} m. North is up.

export type ContourLevel = { elevation: number; major: boolean; d: string }

export const TERROIR_MAP = {
  width: ${VIEW_WIDTH},
  height: ${viewHeight},
  minElevation: ${Math.round(min)},
  maxElevation: ${Math.round(max)},
  domain: { ...${JSON.stringify(project(DOMAIN.lon, DOMAIN.lat))}, elevation: ${domainElevation} },
  lowPoint: { ...${JSON.stringify(lowPoint)}, elevation: ${Math.round(min)} },
  levels: ${JSON.stringify(levels)} as ContourLevel[],
} as const
`

await writeFile(OUTPUT, source)
console.log(
  `Wrote ${levels.length} levels (${Math.round(min)}-${Math.round(max)} m), ` +
    `${Math.round(source.length / 1024)} KB, domain at ${domainElevation} m`
)
