"use client"

import { motion } from "motion/react"
import { useReducedMotion } from "@lib/hooks/use-reduced-motion"
import type { ReactNode } from "react"

/**
 * Lifts a grape plate into place when it scrolls into view, one after the
 * other along the row. With reduced motion it appears at once. The same
 * element is rendered either way, so server and client HTML match.
 */
export default function PlateReveal({
  index,
  children,
}: {
  index: number
  children: ReactNode
}) {
  const reduceMotion = useReducedMotion()
  return (
    <motion.div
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
      {children}
    </motion.div>
  )
}
