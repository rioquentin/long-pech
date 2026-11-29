// Builds the access map of the home page "venir au domaine" section from real
// IGN data (Géoplateforme):
//
// 1. The Tarn and the Garonne (BD TOPO, WFS) and the road route from Toulouse,
//    Albi and Montauban to the domain (itinéraire service, fastest by car).
//    Cached in scripts/data/visit-map.json; pass --refresh to fetch again.
// 2. Projects everything onto a 1000-wide SVG space, clips the rivers to the
//    map, simplifies them (Douglas-Peucker).
// 3. Writes a small TypeScript module used by the section.
//
// Usage (from apps/storefront): node scripts/build-visit-map.mjs [--refresh]

import { existsSync } from "node:fs"
import { mkdir, readFile, writeFile } from "node:fs/promises"

// Domain location, geocoded from "582 route de Lapeyrière, 81310 Lisle-sur-Tarn".
const DOMAIN = { lon: 1.752598, lat: 43.894592 }

// Cities the visitors come from (town halls / centres), with a road route.
const CITIES = [
  { name: "Toulouse", lon: 1.444209, lat: 43.604652 },
  { name: "Albi", lon: 2.148075, lat: 43.928765 },
  { name: "Montauban", lon: 1.355037, lat: 44.017584 },
]
// Towns shown for context, without a route.
const TOWNS = [
  { name: "Gaillac", lon: 1.897216, lat: 43.901638 },
  { name: "Lisle-sur-Tarn", lon: 1.810327, lat: 43.852648 },
]
// Rivers, with where their name is written (a point beside the river).
const RIVERS = [
  { name: "Tarn", toponyme: "le Tarn", label: { lon: 1.62, lat: 43.745 } },
  {
    name: "Garonne",
    toponyme: "la Garonne",
    label: { lon: 1.335, lat: 43.745 },
  },
]

const AREA = { west: 1.27, east: 2.24, south: 43.55, north: 44.08 }
const VIEW_WIDTH = 1000
const SIMPLIFY = 0.8

const CACHE = new URL("./data/visit-map.json", import.meta.url)
const OUTPUT = new URL(
  "../src/modules/home/components/visit/map-data.ts",
  import.meta.url
)

async function fetchJson(url) {
  const response = await fetch(url)
  if (!response.ok) {
    throw new Error(`${response.status} for ${url}`)
  }
  return response.json()
}

async function fetchRiver(toponyme) {
  const params = new URLSearchParams({
    SERVICE: "WFS",
    VERSION: "2.0.0",
    REQUEST: "GetFeature",
    TYPENAMES: "BDTOPO_V3:cours_d_eau",
    OUTPUTFORMAT: "application/json",
    SRSNAME: "EPSG:4326",
    CQL_FILTER: `toponyme='${toponyme}'`,
  })
  const json = await fetchJson(`https://data.geopf.fr/wfs/ows?${params}`)
  const lines = json.features.flatMap((feature) =>
    feature.geometry.type === "MultiLineString"
      ? feature.geometry.coordinates
      : [feature.geometry.coordinates]
  )
  // Keep only the points around the map (a small margin), so the cache stays
  // small: the rivers are hundreds of kilometres long.
  const margin = 0.02
  const near = ([lon, lat]) =>
    lon >= AREA.west - margin &&
    lon <= AREA.east + margin &&
    lat >= AREA.south - margin &&
    lat <= AREA.north + margin
  return lines
    .map((line) =>
      line.filter(near).map(([lon, lat]) => [+lon.toFixed(5), +lat.toFixed(5)])
    )
    .filter((line) => line.length > 1)
}

async function fetchRoute(city) {
  const params = new URLSearchParams({
    resource: "bdtopo-osrm",
    start: `${city.lon},${city.lat}`,
    end: `${DOMAIN.lon},${DOMAIN.lat}`,
    profile: "car",
    optimization: "fastest",
    distanceUnit: "kilometer",
    timeUnit: "minute",
  })
  const json = await fetchJson(
    `https://data.geopf.fr/navigation/itineraire?${params}`
  )
  return { km: json.distance, minutes: json.duration }
}

async function loadData() {
  if (existsSync(CACHE) && !process.argv.includes("--refresh")) {
    return JSON.parse(await readFile(CACHE, "utf8"))
  }
  const data = { rivers: {}, routes: {} }
  for (const river of RIVERS) {
    data.rivers[river.name] = await fetchRiver(river.toponyme)
  }
  for (const city of CITIES) {
    data.routes[city.name] = await fetchRoute(city)
  }
  await mkdir(new URL("./data/", import.meta.url), { recursive: true })
  await writeFile(CACHE, JSON.stringify(data))
  return data
}

// Equirectangular projection, scaled by cos(latitude) so distances look right.
const midLat = ((AREA.north + AREA.south) / 2) * (Math.PI / 180)
const spanX = (AREA.east - AREA.west) * Math.cos(midLat)
const spanY = AREA.north - AREA.south
const VIEW_HEIGHT = Math.round((VIEW_WIDTH * spanY) / spanX)

function project([lon, lat]) {
  return [
    ((lon - AREA.west) * Math.cos(midLat) * VIEW_WIDTH) / spanX,
    ((AREA.north - lat) * VIEW_HEIGHT) / spanY,
  ]
}

const inside = ([x, y]) =>
  x >= 0 && x <= VIEW_WIDTH && y >= 0 && y <= VIEW_HEIGHT

/** Splits a line into the runs of points that fall inside the map. */
function clip(points) {
  const runs = []
  let run = []
  for (const point of points) {
    if (inside(point)) {
      run.push(point)
    } else if (run.length) {
      runs.push(run)
      run = []
    }
  }
  if (run.length) {
    runs.push(run)
  }
  return runs.filter((r) => r.length > 1)
}

function simplify(points, tolerance) {
  if (points.length < 3) {
    return points
  }
  const [ax, ay] = points[0]
  const [bx, by] = points[points.length - 1]
  const length = Math.hypot(bx - ax, by - ay) || 1
  let farthest = 0
  let index = 0
  for (let i = 1; i < points.length - 1; i++) {
    const [px, py] = points[i]
    const distance =
      Math.abs((by - ay) * px - (bx - ax) * py + bx * ay - by * ax) / length
    if (distance > farthest) {
      farthest = distance
      index = i
    }
  }
  if (farthest <= tolerance) {
    return [points[0], points[points.length - 1]]
  }
  return [
    ...simplify(points.slice(0, index + 1), tolerance).slice(0, -1),
    ...simplify(points.slice(index), tolerance),
  ]
}

const toPath = (runs) =>
  runs
    .map(
      (run) =>
        "M" + run.map(([x, y]) => `${Math.round(x)},${Math.round(y)}`).join("L")
    )
    .join("")

const round = ([x, y]) => ({ x: Math.round(x), y: Math.round(y) })

const data = await loadData()

const rivers = Object.fromEntries(
  RIVERS.map((river) => [
    river.name,
    toPath(
      data.rivers[river.name]
        .flatMap((line) => clip(line.map(project)))
        .map((run) => simplify(run, SIMPLIFY))
    ),
  ])
)

const output = `// Generated by scripts/build-visit-map.mjs from IGN data (BD TOPO rivers,
// itinéraire service for the road routes). Do not edit by hand.

export const VISIT_MAP = {
  width: ${VIEW_WIDTH},
  height: ${VIEW_HEIGHT},
  domain: ${JSON.stringify(round(project([DOMAIN.lon, DOMAIN.lat])))},
  cities: ${JSON.stringify(
    CITIES.map((city) => ({
      name: city.name,
      ...round(project([city.lon, city.lat])),
      km: Math.round(data.routes[city.name].km),
      minutes: Math.round(data.routes[city.name].minutes),
    }))
  )},
  towns: ${JSON.stringify(
    TOWNS.map((town) => ({
      name: town.name,
      ...round(project([town.lon, town.lat])),
    }))
  )},
  rivers: ${JSON.stringify(
    RIVERS.map((river) => ({
      name: river.name,
      d: rivers[river.name],
      label: round(project([river.label.lon, river.label.lat])),
    }))
  )},
} as const
`

await mkdir(new URL("../src/modules/home/components/visit/", import.meta.url), {
  recursive: true,
})
await writeFile(OUTPUT, output)
console.log(
  `map ${VIEW_WIDTH}x${VIEW_HEIGHT}, ${Math.round(output.length / 1024)} KB`,
  CITIES.map((c) => `${c.name} ${Math.round(data.routes[c.name].km)} km`).join(
    ", "
  )
)
