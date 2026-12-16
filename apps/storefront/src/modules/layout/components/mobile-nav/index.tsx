"use client"

import { Dialog, DialogPanel, DialogTitle } from "@headlessui/react"
import { motion } from "motion/react"
import { useState, type ReactNode } from "react"

import { DOMAIN_CONTACT } from "@lib/domain"
import { useReducedMotion } from "@lib/hooks/use-reduced-motion"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import { useNavMode } from "@modules/layout/components/desktop-nav/use-nav-mode"
import RidgeLine from "@modules/layout/components/ridge-line"
import { DOMAIN_FRACTION } from "@modules/layout/components/ridge-line/geometry"
import { cn } from "@/lib/utils"

/** Height of the mobile bar, without the ridge band. */
export const MOBILE_NAV_HEIGHT = 56

const MAIN_LINKS = [
  { href: "/store", label: "Les vins" },
  { href: "/domaine", label: "Le domaine" },
  { href: "/visites", label: "Visites" },
] as const

const SECONDARY_LINKS = [
  { href: "/search", label: "Rechercher" },
  { href: "/account", label: "Compte" },
  { href: "/cart", label: "Panier" },
] as const

/**
 * Mobile navigation (below `lg`): menu, the domain's name, the cart, over the
 * Long Pech ridge. Like the desktop bar, it hides while scrolling down and
 * comes back on the way up. The menu opens full screen.
 */
export default function MobileNav({ cart }: { cart: ReactNode }) {
  const [mode] = useNavMode()
  const [open, setOpen] = useState(false)
  const reduceMotion = useReducedMotion()
  const hidden = mode === "hidden" && !open
  const floating = mode === "floating"
  const [phone] = DOMAIN_CONTACT.phones

  const surface = cn(
    "bg-grain transition-[background-color,backdrop-filter] duration-300",
    floating ? "bg-craie/85 backdrop-blur-md" : "bg-craie"
  )

  return (
    <>
      <div
        aria-hidden="true"
        className="lg:hidden"
        style={{ height: MOBILE_NAV_HEIGHT }}
      />
      <motion.header
        className="fixed inset-x-0 top-0 z-50 font-text text-encre lg:hidden"
        initial={false}
        animate={{ y: hidden ? "-100%" : "0%" }}
        transition={
          reduceMotion
            ? { duration: 0 }
            : { duration: 0.4, ease: [0.22, 1, 0.36, 1] }
        }
      >
        <div className={surface}>
          <div
            className="content-container grid grid-cols-[1fr_auto_1fr] items-center"
            style={{ height: MOBILE_NAV_HEIGHT }}
          >
            <button
              type="button"
              onClick={() => setOpen(true)}
              aria-expanded={open}
              aria-controls="mobile-menu"
              className="-ml-3 flex items-center gap-x-2 justify-self-start px-3 py-5 text-[11px] font-semibold uppercase tracking-[0.18em] text-encre-2"
              data-testid="nav-menu-button"
            >
              <span aria-hidden="true" className="flex w-4 flex-col gap-[5px]">
                <span className="h-px w-full bg-encre" />
                <span className="h-px w-2/3 bg-encre" />
              </span>
              <span className="sr-only min-[400px]:not-sr-only">Menu</span>
            </button>
            <LocalizedClientLink
              href="/"
              className="whitespace-nowrap py-5 font-display text-[15px] leading-none text-encre min-[400px]:text-[17px]"
            >
              Domaine de Long&#8209;Pech
            </LocalizedClientLink>
            {/* Padding gives each control a 44 px touch area; the negative margins
                keep them where they were. */}
            <div className="-mr-3 justify-self-end whitespace-nowrap [&_a]:px-3 [&_a]:py-4 max-[399px]:[&_a]:tracking-[0.1em]">
              {cart}
            </div>
          </div>
        </div>
        <RidgeLine
          drawn={!hidden}
          markerAt={DOMAIN_FRACTION}
          className="text-encre/35"
          fillClassName={surface}
        />
      </motion.header>

      <Dialog
        open={open}
        onClose={setOpen}
        className="relative z-[80] lg:hidden"
      >
        <DialogPanel
          id="mobile-menu"
          className="fixed inset-0 flex flex-col overflow-y-auto bg-craie bg-grain font-text text-encre"
        >
          <div
            className="content-container flex items-center justify-between"
            style={{ height: MOBILE_NAV_HEIGHT }}
          >
            <DialogTitle className="text-[11px] font-semibold uppercase tracking-[0.22em] text-brique">
              Menu
            </DialogTitle>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="text-[11px] font-semibold uppercase tracking-[0.18em] text-encre-2"
              data-testid="close-menu-button"
            >
              Fermer
            </button>
          </div>

          <nav
            aria-label="Navigation principale"
            className="content-container flex flex-1 flex-col pb-10 pt-8"
          >
            <ul className="border-t border-encre/80">
              {MAIN_LINKS.map((link, index) => (
                <motion.li
                  key={link.href}
                  className="border-b border-pierre"
                  initial={reduceMotion ? false : { opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{
                    delay: reduceMotion ? 0 : 0.05 + index * 0.06,
                    duration: 0.4,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                >
                  <LocalizedClientLink
                    href={link.href}
                    onClick={() => setOpen(false)}
                    className="flex items-baseline justify-between py-4 font-display text-[2.1rem] leading-tight transition-colors active:text-brique"
                  >
                    {link.label}
                    <span
                      aria-hidden="true"
                      className="text-[1.2rem] text-encre-2"
                    >
                      →
                    </span>
                  </LocalizedClientLink>
                </motion.li>
              ))}
            </ul>
            <ul className="mt-8 flex flex-wrap gap-x-8 gap-y-3">
              {SECONDARY_LINKS.map((link) => (
                <li key={link.href}>
                  <LocalizedClientLink
                    href={link.href}
                    onClick={() => setOpen(false)}
                    className="text-[12px] font-semibold uppercase tracking-[0.16em] text-encre-2"
                  >
                    {link.label}
                  </LocalizedClientLink>
                </li>
              ))}
            </ul>

            <div className="mt-auto pt-12 text-[14px] text-encre-2">
              <p className="font-display text-[1.1rem] text-encre">
                {DOMAIN_CONTACT.name}
              </p>
              <p className="mt-1">
                {DOMAIN_CONTACT.postalCode} {DOMAIN_CONTACT.city} ·{" "}
                <a
                  href={`tel:${phone.tel}`}
                  className="text-encre underline decoration-pierre underline-offset-4"
                >
                  {phone.display}
                </a>
              </p>
              <p className="mt-4 text-[12px]">
                L&apos;abus d&apos;alcool est dangereux pour la santé, à
                consommer avec modération.
              </p>
            </div>
          </nav>
        </DialogPanel>
      </Dialog>
    </>
  )
}
