"use client"

import { motion, useScroll, useTransform, type MotionValue } from "motion/react"
import { useReducedMotion } from "@lib/hooks/use-reduced-motion"
import { useRef } from "react"

import { TERROIR_MAP, type ContourLevel } from "./contours"

/** Share of the scroll range over which the lines are drawn, lowest first. */
const DRAW_SPREAD = 0.7
const DRAW_EACH = 0.3

function ContourLine({
  level,
  index,
  count,
  progress,
  animate,
}: {
  level: ContourLevel
  index: number
  count: number
  progress: MotionValue<number>
  animate: boolean
}) {
  const start = (index / count) * DRAW_SPREAD
  const pathLength = useTransform(progress, [start, start + DRAW_EACH], [0, 1])

  return (
    <motion.path
      d={level.d}
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={level.major ? 2.2 : 1.1}
      strokeOpacity={level.major ? 0.55 : 0.28}
      // Static: the full line. A value, not `undefined`, so the dash pattern
      // drawn while hydrating is replaced.
      style={{ pathLength: animate ? pathLength : 1 }}
    />
  )
}

/**
 * Contour map of the Long Pech hillside (real IGN elevation data, see
 * scripts/build-terroir-contours.mjs). The lines draw themselves from the
 * valley up to the ridge as the section scrolls into view, then the domain
 * appears on the crest.
 */
export default function TerroirMap({
  domainLabel,
  valleyLabel,
}: {
  domainLabel: string
  valleyLabel: string
}) {
  const ref = useRef<HTMLDivElement>(null)
  const reduceMotion = useReducedMotion()
  const animate = !reduceMotion
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start 0.9", "center 0.45"],
  })
  const markerOpacity = useTransform(scrollYProgress, [0.85, 1], [0, 1])
  const markerScale = useTransform(scrollYProgress, [0.85, 1], [0.4, 1])

  const levels = [...TERROIR_MAP.levels].sort(
    (a, b) => a.elevation - b.elevation
  )
  const { width, height, domain, lowPoint } = TERROIR_MAP

  return (
    <div
      ref={ref}
      // Fits the first screen on desktop: never taller than 80% of the viewport.
      style={{ maxWidth: `min(100%, calc(80svh * ${width / height}))` }}
      className="relative text-encre mx-auto [mask-image:radial-gradient(ellipse_at_center,black_50%,transparent_80%)]"
    >
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="block h-auto w-full"
        role="img"
        aria-label={`Courbes de niveau du coteau : ${domainLabel}, ${valleyLabel}.`}
      >
        {levels.map((level, index) => (
          <ContourLine
            key={level.elevation}
            level={level}
            index={index}
            count={levels.length}
            progress={scrollYProgress}
            animate={animate}
          />
        ))}

        {/* The valley, at the lowest point of the map. */}
        <text
          x={lowPoint.x - 40}
          y={lowPoint.y - 70}
          textAnchor="end"
          className="fill-encre-2 font-display italic"
          fontSize={30}
        >
          {valleyLabel}
        </text>

        {/* The domain, on the crest. */}
        <motion.g
          style={{
            opacity: animate ? markerOpacity : 1,
            scale: animate ? markerScale : 1,
            transformOrigin: `${domain.x}px ${domain.y}px`,
          }}
        >
          <circle
            cx={domain.x}
            cy={domain.y}
            r={26}
            className="fill-brique/15"
          />
          <circle cx={domain.x} cy={domain.y} r={9} className="fill-brique" />
          <line
            x1={domain.x - 14}
            y1={domain.y - 10}
            x2={domain.x - 80}
            y2={domain.y - 60}
            className="stroke-brique"
            strokeWidth={2}
          />
          <text
            x={domain.x - 90}
            y={domain.y - 64}
            textAnchor="end"
            className="fill-encre font-text"
            fontSize={26}
            fontWeight={700}
            letterSpacing={4}
          >
            {domainLabel.toUpperCase()}
          </text>
        </motion.g>

        {/* North arrow. */}
        <g className="fill-encre-2" transform={`translate(${width - 230} 330)`}>
          <path d="M0,-34 L10,0 L0,-8 L-10,0 Z" />
          <text
            y={34}
            textAnchor="middle"
            className="font-text"
            fontSize={24}
            fontWeight={700}
          >
            N
          </text>
        </g>
      </svg>
    </div>
  )
}
