"use client"

import { motion } from "motion/react"
import { useReducedMotion } from "@lib/hooks/use-reduced-motion"
import {
  useRef,
  useState,
  type FocusEvent,
  type PointerEvent,
  type ReactNode,
} from "react"

import LocalizedClientLink from "@modules/common/components/localized-client-link"
import RidgeLine from "@modules/layout/components/ridge-line"
import { DOMAIN_FRACTION } from "@modules/layout/components/ridge-line/geometry"
import { cn } from "@/lib/utils"

import { useNavMode } from "./use-nav-mode"

const NAV_LINKS = [
  { href: "/store", label: "Les vins" },
  { href: "/domaine", label: "Le domaine" },
  { href: "/visites", label: "Visites" },
] as const

/** Height of the full desktop bar, without the ridge band. */
export const DESKTOP_NAV_HEIGHT = 76
const FULL_HEIGHT = DESKTOP_NAV_HEIGHT
const COMPACT_HEIGHT = 52
const EASE_OUT = [0.22, 1, 0.36, 1] as const

type DesktopNavProps = {
  search: ReactNode
  cart: ReactNode
}

/**
 * Desktop navigation: an editorial masthead whose bottom border is the real
 * Long Pech ridge. It hides while scrolling down and comes back compact on the
 * way up. Below the `lg` breakpoint it renders nothing (mobile has its own nav).
 */
export default function DesktopNav({ search, cart }: DesktopNavProps) {
  const [mode, reveal] = useNavMode()
  const reduceMotion = useReducedMotion()
  const headerRef = useRef<HTMLElement>(null)
  const [markerAt, setMarkerAt] = useState(DOMAIN_FRACTION)

  const compact = mode === "compact"
  const hidden = mode === "hidden"

  // The bar's background. It is applied to the bar and to the ridge band, which
  // clips it along the ridge so the colour ends exactly on the line.
  const surface = cn(
    "transition-[background-color,backdrop-filter] duration-300",
    "bg-grain",
    compact ? "bg-craie/85 backdrop-blur-md" : "bg-craie"
  )

  // The ridge marker follows whichever link or button is hovered or focused.
  const followItem = (target: EventTarget) => {
    const header = headerRef.current
    const item = target instanceof Element ? target.closest("a, button") : null
    if (!header || !item || !header.contains(item)) {
      return
    }
    const headerBox = header.getBoundingClientRect()
    const itemBox = item.getBoundingClientRect()
    setMarkerAt(
      (itemBox.left + itemBox.width / 2 - headerBox.left) / headerBox.width
    )
  }
  const restMarker = () => setMarkerAt(DOMAIN_FRACTION)

  const slide = reduceMotion
    ? { duration: 0 }
    : { duration: 0.45, ease: EASE_OUT, delay: hidden ? 0.18 : 0 }
  const resize = reduceMotion
    ? { duration: 0 }
    : { duration: 0.35, ease: EASE_OUT }

  return (
    <>
      {/*
        Keeps the page content below the fixed bar. The ridge band is left out on
        purpose: the page starts under it, so the first section's own colour fills
        the area cut out below the ridge.
      */}
      <div
        aria-hidden="true"
        className="hidden lg:block"
        style={{ height: FULL_HEIGHT }}
      />

      <motion.header
        ref={headerRef}
        className={cn(
          "fixed inset-x-0 top-0 z-50 hidden lg:block font-text text-encre"
        )}
        initial={false}
        animate={{ y: hidden ? "-100%" : "0%" }}
        transition={slide}
        onPointerOver={(event: PointerEvent<HTMLElement>) =>
          followItem(event.target)
        }
        onPointerLeave={restMarker}
        onFocus={(event: FocusEvent<HTMLElement>) => {
          reveal()
          followItem(event.target)
        }}
        onBlur={restMarker}
      >
        <div className={surface}>
          <motion.div
            className="content-container grid grid-cols-[1fr_auto_1fr] items-center"
            initial={false}
            animate={{ height: compact ? COMPACT_HEIGHT : FULL_HEIGHT }}
            transition={resize}
          >
            <nav aria-label="Navigation principale">
              <motion.ul
                className="flex items-center gap-x-8"
                initial={false}
                animate={{ opacity: compact ? 0 : 1 }}
                transition={resize}
                style={{ pointerEvents: compact ? "none" : "auto" }}
                aria-hidden={compact}
              >
                {NAV_LINKS.map((link) => (
                  <li key={link.href}>
                    <LocalizedClientLink
                      href={link.href}
                      tabIndex={compact ? -1 : undefined}
                      className="text-[11px] font-semibold uppercase tracking-[0.18em] text-encre-2 transition-colors hover:text-encre focus-visible:text-encre focus-visible:outline-none"
                    >
                      {link.label}
                    </LocalizedClientLink>
                  </li>
                ))}
              </motion.ul>
            </nav>

            <div className="flex flex-col items-center">
              <LocalizedClientLink
                href="/"
                className="font-display leading-none text-encre focus-visible:outline-none"
              >
                <motion.span
                  className="block"
                  initial={false}
                  animate={{ fontSize: compact ? "19px" : "24px" }}
                  transition={resize}
                >
                  Domaine de Long-Pech
                </motion.span>
              </LocalizedClientLink>
              <motion.p
                className="overflow-hidden whitespace-nowrap text-[10px] font-medium uppercase tracking-[0.22em] text-encre-2"
                initial={false}
                animate={{
                  opacity: compact ? 0 : 1,
                  height: compact ? 0 : "auto",
                  marginTop: compact ? 0 : 6,
                }}
                transition={resize}
              >
                Lisle-sur-Tarn · AOP Gaillac · 43°53′ N 1°45′ E
              </motion.p>
            </div>

            <div className="flex items-center justify-end gap-x-7">
              <span
                aria-hidden={compact}
                inert={compact}
                className={cn(
                  "transition-opacity duration-300",
                  compact && "pointer-events-none opacity-0"
                )}
              >
                {search}
              </span>
              <LocalizedClientLink
                href="/account"
                tabIndex={compact ? -1 : undefined}
                aria-hidden={compact}
                className={cn(
                  "text-[11px] font-semibold uppercase tracking-[0.18em] text-encre-2 transition-[color,opacity] duration-300 hover:text-encre focus-visible:text-encre focus-visible:outline-none",
                  compact && "pointer-events-none opacity-0"
                )}
              >
                Compte
              </LocalizedClientLink>
              {cart}
            </div>
          </motion.div>
        </div>

        <RidgeLine
          drawn={!hidden}
          markerAt={markerAt}
          className="text-encre/35"
          fillClassName={surface}
        />
      </motion.header>
    </>
  )
}
