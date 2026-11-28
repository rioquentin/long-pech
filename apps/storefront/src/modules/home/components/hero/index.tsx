import HeroWindow, { type HeroContent } from "./hero-window"

// PROVISIONAL copy and photo. The title is the domain's tagline from the
// archived showcase site; the photo is a stock image (see
// public/images/hero/CREDITS.md) to replace with the domain's own.
const HERO_CONTENT: HeroContent = {
  eyebrow: "Vins de Gaillac",
  title: "Une vigneronne, une longue colline, tous les gaillacs.",
  lede: "Des vins nés sur le coteau du Long Pech, à Lisle-sur-Tarn, à découvrir au domaine ou à recevoir chez vous.",
  primaryCta: { label: "Découvrir les vins", href: "/store" },
  secondaryCta: { label: "Venir au domaine", href: "/visites" },
  closingLine: "Tout commence dans le rang.",
  photo: {
    src: "/images/hero/vignes-rangs-automne.webp",
    alt: "Allée enherbée entre deux rangs de vigne aux feuilles d'automne, bordée d'arbres.",
  },
}

export default function Hero() {
  return <HeroWindow content={HERO_CONTENT} />
}
