"use client"

import { motion } from "motion/react"

import { useReducedMotion } from "@lib/hooks/use-reduced-motion"

import { HILL_SECTION } from "./section-data"

const WIDTH = 1000
/** Vertical exaggeration: the hill is 130 m high over 8.5 km. */
const EXAGGERATION = 12
const TOP = 96
const SOIL_DEPTH = 92
const CLAY_DEPTH = 16
const SCALE_BAR_KM = 1

const { elevations, lengthKm, domainIndex } = HILL_SECTION
const minElevation = Math.min(...elevations)
const maxElevation = Math.max(...elevations)
const xPerMetre = WIDTH / (lengthKm * 1000)
const yPerMetre = xPerMetre * EXAGGERATION
const step = WIDTH / (elevations.length - 1)

const surface = elevations.map((elevation, index) => ({
  x: index * step,
  y: TOP + (maxElevation - elevation) * yPerMetre,
}))
const groundBottom =
  TOP + (maxElevation - minElevation) * yPerMetre + SOIL_DEPTH
const HEIGHT = groundBottom + 46

const line = (points: { x: number; y: number }[]) =>
  points
    .map((p, i) => `${i ? "L" : "M"}${p.x.toFixed(1)},${p.y.toFixed(1)}`)
    .join("")

const surfacePath = line(surface)
const groundPath = `${surfacePath}L${WIDTH},${groundBottom}L0,${groundBottom}Z`
const clayPath = `${surfacePath}${line(
  [...surface].reverse().map((p) => ({ x: p.x, y: p.y + CLAY_DEPTH }))
).replace(/^M/, "L")}Z`

/** Vines on the slopes: from where the hillside starts rising to the far side. */
const SLOPE_FROM = Math.round(elevations.length * 0.37)
const vines = surface.filter(
  (_, index) => index >= SLOPE_FROM && index % 2 === 0 && index !== domainIndex
)

const domain = surface[domainIndex]
const tarn = surface[0]
const slopeLabel = surface[Math.round((SLOPE_FROM + domainIndex) / 2)]

/**
 * Cross-section of the Long Pech hill from the Tarn to the crest, drawn from
 * the real IGN elevation profile (heights exaggerated), with its landmarks:
 * the river, the slopes where all the vines grow, the cellar on the crest and
 * the clay and limestone soil (drawn schematically). The ground line draws
 * itself when the section comes into view.
 */
export default function HillSection() {
  const reduceMotion = useReducedMotion()

  return (
    <figure>
      {/* Scrolls sideways on phones, so the landmarks stay readable. */}
      <div
        className="-mx-4 overflow-x-auto px-4 pb-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-encre sm:mx-0 sm:px-0"
        // Scrolls sideways on phones: reachable with the keyboard too.
        tabIndex={0}
        role="region"
        aria-label="Coupe de la colline, à faire défiler"
      >
        <svg
          viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
          className="block h-auto w-full min-w-[720px] overflow-visible"
          role="img"
          aria-label={`Coupe de la colline de Long-Pech, du Tarn à ${Math.round(
            minElevation
          )} mètres jusqu'à la crête à ${Math.round(
            maxElevation
          )} mètres, où se trouve le chai. Toutes les vignes sont sur les coteaux ; le sol est fait d'argile et de calcaire.`}
        >
          <defs>
            <pattern
              id="hill-limestone"
              width="28"
              height="14"
              patternUnits="userSpaceOnUse"
            >
              <rect width="28" height="14" fill="#e9e1cf" />
              <path
                d="M0,13.5H28M14,0V7M0,7H28M7,7V14M21,7V14"
                stroke="#1d2a3a"
                strokeOpacity="0.12"
                strokeWidth="1"
                fill="none"
              />
            </pattern>
          </defs>

          <path d={groundPath} fill="url(#hill-limestone)" />
          <path d={clayPath} fill="#c9b494" opacity={0.85} />

          {/* The Tarn. */}
          <path
            d={`M${tarn.x},${tarn.y - 2}h36q-6,10-18,10q-12,0-18,-10Z`}
            fill="#7a909f"
          />

          {vines.map((vine) => (
            <line
              key={vine.x}
              x1={vine.x}
              y1={vine.y - 1}
              x2={vine.x}
              y2={vine.y - 9}
              stroke="#5a6438"
              strokeWidth={1.6}
              strokeLinecap="round"
            />
          ))}

          <motion.path
            d={surfacePath}
            fill="none"
            stroke="#1d2a3a"
            strokeWidth={2.2}
            strokeLinejoin="round"
            initial={{ pathLength: 0 }}
            whileInView={{ pathLength: 1 }}
            viewport={{ once: true, margin: "0px 0px -20% 0px" }}
            transition={
              reduceMotion
                ? { duration: 0 }
                : { duration: 1.8, ease: [0.45, 0, 0.25, 1] }
            }
          />

          {/* The cellar on the crest. */}
          <g transform={`translate(${domain.x} ${domain.y})`}>
            <path d="M-13,-1V-14L0,-23L13,-14V-1Z" className="fill-brique" />
          </g>

          {/* Landmarks. */}
          <g className="font-text" fontSize={17}>
            <line
              x1={domain.x}
              y1={domain.y - 30}
              x2={domain.x}
              y2={34}
              stroke="#a3432c"
              strokeWidth={1.2}
            />
            <text
              x={domain.x - 10}
              y={26}
              textAnchor="end"
              className="fill-encre"
              fontWeight={700}
              letterSpacing={2.5}
              fontSize={16}
            >
              LA CRÊTE · {Math.round(maxElevation)} M
            </text>
            <text
              x={domain.x - 10}
              y={48}
              textAnchor="end"
              className="fill-encre-2"
            >
              le chai et la vue à 360°
            </text>

            <line
              x1={slopeLabel.x}
              y1={slopeLabel.y - 14}
              x2={slopeLabel.x}
              y2={slopeLabel.y - 58}
              stroke="#1d2a3a"
              strokeOpacity={0.5}
            />
            <text
              x={slopeLabel.x - 8}
              y={slopeLabel.y - 66}
              textAnchor="end"
              className="fill-encre-2"
            >
              Les coteaux : toutes les parcelles
            </text>
            <line
              x1={tarn.x + 18}
              y1={tarn.y - 4}
              x2={tarn.x + 18}
              y2={tarn.y - 46}
              stroke="#1d2a3a"
              strokeOpacity={0.5}
            />
            <text x={tarn.x + 10} y={tarn.y - 54} className="fill-encre-2">
              Le Tarn · {Math.round(minElevation)} m
            </text>

            <text
              x={WIDTH * 0.2}
              y={groundBottom - 26}
              className="fill-encre"
              fontSize={18}
            >
              Le sol : argile et calcaire
            </text>
          </g>

          {/* Scale. */}
          <g className="font-text fill-encre-2" fontSize={14}>
            <path
              d={`M0,${HEIGHT - 18}v-6M0,${HEIGHT - 21}H${
                SCALE_BAR_KM * 1000 * xPerMetre
              }M${SCALE_BAR_KM * 1000 * xPerMetre},${HEIGHT - 18}v-6`}
              stroke="#4a5566"
              strokeWidth={1.2}
              fill="none"
            />
            <text x={SCALE_BAR_KM * 1000 * xPerMetre + 10} y={HEIGHT - 16}>
              {SCALE_BAR_KM} km
            </text>
            <text x={WIDTH} y={HEIGHT - 16} textAnchor="end">
              Hauteurs exagérées {EXAGGERATION} fois
            </text>
          </g>
        </svg>
      </div>
      <figcaption className="mt-4 text-[12.5px] text-encre-2">
        Profil réel du terrain (IGN), du Tarn au chai puis au-delà de la crête ;
        couches du sol schématiques.
      </figcaption>
    </figure>
  )
}
