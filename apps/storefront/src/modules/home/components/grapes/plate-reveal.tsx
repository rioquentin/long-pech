"use client"

import { motion, useScroll, useTransform } from "motion/react"
import { useRef, type ReactNode } from "react"

import { useReducedMotion } from "@lib/hooks/use-reduced-motion"

/** How far (px) a plate drifts against the scroll, for a bit of depth. */
const DRIFT = 26

/**
 * Lifts a grape plate into place when it comes into view, one after the
 * other along the row, then lets it drift slightly slower than the page
 * (parallax). With reduced motion it appears at once and stays still. The
 * same elements are rendered either way, so server and client HTML match.
 */
export default function PlateReveal({
  index,
  children,
}: {
  index: number
  children: ReactNode
}) {
  const ref = useRef<HTMLDivElement>(null)
  const reduceMotion = useReducedMotion()
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  })
  const drift = useTransform(scrollYProgress, [0, 1], [DRIFT, -DRIFT])

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 28 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "0px 0px -15% 0px" }}
      transition={
        reduceMotion
          ? { duration: 0 }
          : { duration: 0.9, delay: index * 0.12, ease: [0.22, 1, 0.36, 1] }
      }
      className="flex h-full items-end justify-center"
    >
      <motion.div style={{ y: reduceMotion ? 0 : drift }}>
        {children}
      </motion.div>
    </motion.div>
  )
}
