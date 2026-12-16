import { Metadata } from "next"

import { DOMAIN_CONTACT } from "@lib/domain"
import {
  LegalPage,
  LegalSection,
  SiteLink,
  ToComplete,
} from "@modules/legal/components/legal-page"

import {
  DELIVERY_DAYS,
  FREE_SHIPPING_FROM_BOTTLES,
  HOME_DELIVERY_DELAY,
  PICKUP_DELAY,
  SHIPPING_CARTON_RATES,
} from "@lib/util/shipping"
import { canonicalPath } from "@lib/util/site"

export const dynamic = "force-static"

export const metadata: Metadata = {
  title: `Livraison | ${DOMAIN_CONTACT.name}`,
  description:
    "Livraison des vins du Domaine de Long-Pech en France métropolitaine, tarifs, délais, retrait au domaine et retours.",
  alternates: { canonical: canonicalPath("/livraison") },
}

const TOC = [
  { id: "zones", title: "Où le domaine livre" },
  { id: "tarifs", title: "Tarifs et cartons" },
  { id: "delais", title: "Délais" },
  { id: "retrait", title: "Retrait au domaine" },
  { id: "reception", title: "À la réception" },
  { id: "retours", title: "Retours" },
]

export default function LivraisonPage() {
  const email = (
    <a href={`mailto:${DOMAIN_CONTACT.email}`}>{DOMAIN_CONTACT.email}</a>
  )

  return (
    <LegalPage title="Livraison" updated="9 décembre 2026" toc={TOC}>
      <LegalSection id="zones" title="Où le domaine livre">
        <p>
          En France continentale, par un transporteur spécialisé dans le vin,
          dans des cartons conçus pour protéger les bouteilles. Le domaine ne
          livre pas la Corse, les départements et régions d&apos;outre-mer ni
          l&apos;étranger.
        </p>
        <p>
          <ToComplete>transporteur retenu</ToComplete>
        </p>
      </LegalSection>

      <LegalSection id="tarifs" title="Tarifs et cartons">
        <p>
          Les vins voyagent en cartons de 1, 3, 6 ou 12 bouteilles. Votre
          commande est emballée dans la combinaison de cartons la moins chère
          pour vous : 4 bouteilles partent dans un carton de 6, 8 bouteilles
          dans un carton de 12. Un magnum compte pour deux bouteilles.
        </p>
        <table className="w-full max-w-md border-collapse text-left text-[14px]">
          <thead>
            <tr className="border-b border-encre/60">
              <th className="py-2 pr-4 font-semibold text-encre">Carton</th>
              <th className="py-2 text-right font-semibold text-encre">
                Frais de livraison TTC
              </th>
            </tr>
          </thead>
          <tbody>
            {SHIPPING_CARTON_RATES.filter(
              (rate) => rate.bottles < FREE_SHIPPING_FROM_BOTTLES
            ).map((rate) => (
              <tr key={rate.bottles} className="border-b border-pierre">
                <td className="py-2.5 pr-4">
                  {rate.bottles} bouteille{rate.bottles > 1 ? "s" : ""}
                </td>
                <td className="py-2.5 text-right tabular-nums">
                  {rate.price} €
                </td>
              </tr>
            ))}
            <tr className="border-b border-pierre">
              <td className="py-2.5 pr-4">
                {FREE_SHIPPING_FROM_BOTTLES} bouteilles et plus
              </td>
              <td className="py-2.5 text-right">Offerte</td>
            </tr>
          </tbody>
        </table>
        <p>
          Les frais exacts sont affichés dans le panier, puis au moment de
          choisir la livraison, avant le paiement.
        </p>
      </LegalSection>

      <LegalSection id="delais" title="Délais">
        <p>
          Votre commande est préparée au domaine sous{" "}
          {DELIVERY_DAYS.preparation} jours ouvrés, puis le transporteur la
          livre en {DELIVERY_DAYS.transit.min} à {DELIVERY_DAYS.transit.max}{" "}
          jours ouvrés : <strong>{HOME_DELIVERY_DELAY}</strong> en tout, en
          France continentale. Pour un retrait, elle est prête sous{" "}
          {PICKUP_DELAY} et nous vous prévenons par e-mail.
        </p>
        <p>
          Dans tous les cas, une commande est livrée au plus tard 30 jours après
          le paiement, sauf date convenue à la commande (voir les{" "}
          <SiteLink href="/cgv#livraison">
            conditions générales de vente
          </SiteLink>
          ).
        </p>
      </LegalSection>

      <LegalSection id="retrait" title="Retrait au domaine">
        <p>
          Vous pouvez choisir de retirer votre commande au domaine,{" "}
          {DOMAIN_CONTACT.street}, {DOMAIN_CONTACT.postalCode}{" "}
          {DOMAIN_CONTACT.city}. Le retrait est gratuit ; le domaine vous
          prévient quand votre commande est prête.
        </p>
        <p>
          <ToComplete>horaires de retrait</ToComplete>
        </p>
      </LegalSection>

      <LegalSection id="reception" title="À la réception">
        <p>
          Vérifiez le colis devant le livreur. Si une bouteille est cassée ou
          manquante, notez-le précisément sur le bon de livraison, prenez des
          photos et écrivez au domaine à {email}. Les bouteilles concernées vous
          sont renvoyées ou remboursées.
        </p>
      </LegalSection>

      <LegalSection id="retours" title="Retours">
        <p>
          Vous avez 14 jours après réception pour changer d&apos;avis. Les
          conditions et le formulaire sont dans les{" "}
          <SiteLink href="/cgv#retractation">
            conditions générales de vente
          </SiteLink>
          .
        </p>
      </LegalSection>
    </LegalPage>
  )
}
