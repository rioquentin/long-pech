"use client"

import { motion, useScroll, useTransform } from "motion/react"
import { useRef, type ReactNode } from "react"

import { useReducedMotion } from "@lib/hooks/use-reduced-motion"

/**
 * The register's vertical rule, inked from the first date to the last as the
 * list scrolls through the screen. Full from the start with reduced motion.
 */
export default function RegisterRule({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLOListElement>(null)
  const reduceMotion = useReducedMotion()
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start 0.8", "end 0.6"],
  })
  const scaleY = useTransform(scrollYProgress, [0, 1], [0, 1])

  return (
    <ol ref={ref} className="relative">
      <span
        aria-hidden="true"
        className="absolute bottom-3 left-[8.5rem] top-3 hidden w-px bg-pierre sm:block"
      />
      <motion.span
        aria-hidden="true"
        style={{ scaleY: reduceMotion ? 1 : scaleY }}
        className="absolute bottom-3 left-[8.5rem] top-3 hidden w-px origin-top bg-encre sm:block"
      />
      {children}
    </ol>
  )
}
