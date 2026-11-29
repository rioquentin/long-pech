import { Metadata } from "next"

import { DOMAIN_CONTACT } from "@lib/domain"
import {
  LegalPage,
  LegalSection,
  SiteLink,
  ToComplete,
} from "@modules/legal/components/legal-page"

export const dynamic = "force-static"

export const metadata: Metadata = {
  title: `Livraison | ${DOMAIN_CONTACT.name}`,
  description:
    "Livraison des vins du Domaine de Long-Pech en France métropolitaine, tarifs, délais, retrait au domaine et retours.",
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
    <LegalPage title="Livraison" updated="29 novembre 2026" toc={TOC}>
      <LegalSection id="zones" title="Où le domaine livre">
        <p>
          En France métropolitaine, par un transporteur spécialisé dans le vin,
          dans des cartons conçus pour protéger les bouteilles.
        </p>
        <p>
          <ToComplete>
            transporteur retenu, et livraison ou non en Corse
          </ToComplete>
        </p>
      </LegalSection>

      <LegalSection id="tarifs" title="Tarifs et cartons">
        <p>
          Les vins voyagent en cartons de 1, 3, 6 ou 12 bouteilles. Les frais
          dépendent du carton et du poids ; ils sont calculés dans le panier et
          affichés avant le paiement.
        </p>
        <p>
          <ToComplete>grille des tarifs par carton</ToComplete>
        </p>
      </LegalSection>

      <LegalSection id="delais" title="Délais">
        <p>
          <ToComplete>
            délai de préparation au domaine et délai de transport
          </ToComplete>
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
          {DOMAIN_CONTACT.city}. Le domaine vous prévient quand elle est prête.
        </p>
        <p>
          <ToComplete>horaires de retrait et tarif éventuel</ToComplete>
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
