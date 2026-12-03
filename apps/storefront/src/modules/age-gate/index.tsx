"use client"

import { useEffect } from "react"

import {
  AGE_CONFIRMED_COOKIE,
  AGE_CONFIRMED_MAX_AGE,
  AGE_REFUSED_COOKIE,
  type AgeStatus,
} from "@lib/util/age-gate"
import SiteButton from "@modules/common/components/site-button"
import RidgeLine from "@modules/layout/components/ridge-line"
import { DOMAIN_FRACTION } from "@modules/layout/components/ridge-line/geometry"

/** Records the visitor's answer and lets CSS show the matching screen. */
function answer(status: AgeStatus | null) {
  const secure = window.location.protocol === "https:" ? "; secure" : ""
  if (status === "ok") {
    document.cookie = `${AGE_CONFIRMED_COOKIE}=1; max-age=${AGE_CONFIRMED_MAX_AGE}; path=/; samesite=lax${secure}`
  }
  if (status === "refused") {
    document.cookie = `${AGE_REFUSED_COOKIE}=1; path=/; samesite=lax${secure}`
  } else {
    document.cookie = `${AGE_REFUSED_COOKIE}=; max-age=0; path=/`
  }

  const root = document.documentElement
  if (status) {
    root.dataset.age = status
  } else {
    delete root.dataset.age
  }
  syncPageInert()
}

/** The page behind the gate can't be focused or read out while it is open. */
function syncPageInert() {
  const page = document.querySelector<HTMLElement>("body > main")
  if (page) {
    page.inert = document.documentElement.dataset.age !== "ok"
  }
}

/**
 * Full-screen age check shown before the shop, as French law forbids selling
 * alcohol to minors. Always rendered; hidden by CSS once <html> carries
 * `data-age="ok"` (see `AGE_STATUS_SCRIPT`), so it never flashes, even on
 * statically generated pages.
 */
export default function AgeGate() {
  useEffect(syncPageInert, [])

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Vérification de l’âge"
      className="fixed inset-0 z-[100] flex flex-col overflow-y-auto bg-calcaire bg-grain text-encre in-data-[age=ok]:hidden"
    >
      <div className="flex flex-1 flex-col items-center justify-center px-6 py-16 text-center">
        <p className="font-text text-[11px] font-semibold uppercase tracking-[0.24em] text-encre-2">
          Domaine de Long&#8209;Pech · Gaillac
        </p>

        {/* Question */}
        <div className="flex flex-col items-center in-data-[age=refused]:hidden">
          <h1
            id="age-gate-title"
            className="mt-8 max-w-[14ch] font-display text-[40px] leading-[1.05] tracking-[-0.01em] text-balance sm:text-[56px]"
          >
            Avant d’entrer dans la cave
          </h1>
          <p className="mt-6 max-w-[38ch] font-text text-[16px] leading-relaxed text-encre-2 text-pretty">
            La vente d’alcool est réservée aux personnes majeures. Avez-vous 18
            ans ou plus&nbsp;?
          </p>
          <div className="mt-10 flex w-full max-w-[22rem] flex-col gap-3 sm:max-w-none sm:flex-row sm:justify-center">
            <SiteButton
              type="button"
              className="sm:min-w-[15rem]"
              onClick={() => answer("ok")}
            >
              Oui, j’ai 18 ans ou plus
            </SiteButton>
            <SiteButton
              type="button"
              variant="secondary"
              className="sm:min-w-[10rem]"
              onClick={() => answer("refused")}
            >
              Non
            </SiteButton>
          </div>
          <noscript>
            <p className="mt-8 max-w-[38ch] text-[14px] text-encre-2">
              Activez JavaScript pour répondre et entrer sur le site.
            </p>
          </noscript>
        </div>

        {/* Refusal */}
        <div className="hidden flex-col items-center in-data-[age=refused]:flex">
          <p className="mt-8 font-display text-[40px] leading-[1.05] tracking-[-0.01em] sm:text-[56px]">
            À bientôt, alors.
          </p>
          <p className="mt-6 max-w-[38ch] font-text text-[16px] leading-relaxed text-encre-2 text-pretty">
            Le site du domaine est réservé aux personnes majeures&nbsp;: la
            vente d’alcool aux mineurs est interdite (article L3342-1 du Code de
            la santé publique).
          </p>
          <SiteButton
            type="button"
            variant="ghost"
            className="mt-10"
            onClick={() => answer(null)}
          >
            Je me suis trompé de réponse
          </SiteButton>
        </div>
      </div>

      <div className="px-6 pb-8 sm:px-10">
        <RidgeLine drawn markerAt={DOMAIN_FRACTION} className="text-encre/35" />
        <p className="mt-5 text-center font-display text-[15px] italic text-encre-2">
          L’abus d’alcool est dangereux pour la santé, à consommer avec
          modération.
        </p>
      </div>
    </div>
  )
}
