"use client"

import { motion } from "motion/react"
import { useReducedMotion } from "@lib/hooks/use-reduced-motion"
import { useEffect, useRef, useState } from "react"

import { cn } from "@/lib/utils"

import { RIDGE_HEIGHT, ridgeClipPath, ridgePath, ridgeYAt } from "./geometry"

const MARKER_SIZE = 5

type RidgeLineProps = {
  /** Whether the line is drawn. Turning it off "un-draws" it. */
  drawn: boolean
  /** Horizontal position of the marker, as a fraction of the width (0 to 1). */
  markerAt: number
  className?: string
  /** Classes for a background that fills the band down to the ridge, e.g. the bar's colour. */
  fillClassName?: string
}

/**
 * The real elevation profile of the Long Pech ridge, used as a hairline border.
 * A small marker rests on the ridge and glides along it to follow the hovered item.
 */
export default function RidgeLine({
  drawn,
  markerAt,
  className,
  fillClassName,
}: RidgeLineProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const [width, setWidth] = useState(0)
  const reduceMotion = useReducedMotion()

  useEffect(() => {
    const element = containerRef.current
    if (!element) {
      return
    }
    const observer = new ResizeObserver(([entry]) => {
      setWidth(entry.contentRect.width)
    })
    observer.observe(element)
    return () => observer.disconnect()
  }, [])

  const drawTransition = reduceMotion
    ? { duration: 0 }
    : {
        duration: drawn ? 0.9 : 0.25,
        ease: [0.65, 0, 0.35, 1] as const,
        delay: drawn ? 0.15 : 0,
      }

  const markerTransition = reduceMotion
    ? { duration: 0 }
    : { type: "spring" as const, stiffness: 260, damping: 30, mass: 0.6 }

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className={cn("relative", className)}
      style={{ height: RIDGE_HEIGHT }}
    >
      {width > 0 && fillClassName && (
        <div
          className={cn("absolute inset-0", fillClassName)}
          style={{ clipPath: ridgeClipPath(width) }}
        />
      )}
      {width > 0 && (
        <svg
          width={width}
          height={RIDGE_HEIGHT}
          viewBox={`0 0 ${width} ${RIDGE_HEIGHT}`}
          className="relative block overflow-visible"
        >
          <motion.path
            d={ridgePath(width)}
            fill="none"
            stroke="currentColor"
            strokeWidth={1}
            strokeLinejoin="round"
            initial={false}
            animate={{ pathLength: drawn ? 1 : 0 }}
            transition={drawTransition}
          />
          <motion.circle
            r={MARKER_SIZE / 2}
            className="fill-brique"
            initial={false}
            animate={{
              cx: markerAt * width,
              cy: ridgeYAt(markerAt),
              opacity: drawn ? 1 : 0,
            }}
            transition={markerTransition}
          />
        </svg>
      )}
    </div>
  )
}
