import { Metadata } from "next"

import { DOMAIN_COMPANY, DOMAIN_CONTACT } from "@lib/domain"
import {
  LegalPage,
  LegalSection,
  SiteLink,
  ToComplete,
} from "@modules/legal/components/legal-page"
import { canonicalPath } from "@lib/util/site"

export const dynamic = "force-static"

export const metadata: Metadata = {
  title: `Mentions légales | ${DOMAIN_CONTACT.name}`,
  description:
    "Éditeur, hébergeur, propriété intellectuelle et crédits du site du Domaine de Long-Pech.",
  alternates: { canonical: canonicalPath("/mentions-legales") },
}

const TOC = [
  { id: "editeur", title: "Éditeur du site" },
  { id: "publication", title: "Direction de la publication" },
  { id: "hebergement", title: "Hébergement" },
  { id: "propriete", title: "Propriété intellectuelle" },
  { id: "credits", title: "Crédits" },
  { id: "alcool", title: "Vente d'alcool" },
]

export default function MentionsLegalesPage() {
  const { phones } = DOMAIN_CONTACT
  return (
    <LegalPage title="Mentions légales" updated="29 novembre 2026" toc={TOC}>
      <LegalSection id="editeur" title="Éditeur du site">
        <p>
          Le site est édité par l&apos;<strong>{DOMAIN_COMPANY}</strong>, qui
          exploite le {DOMAIN_CONTACT.name}, {DOMAIN_CONTACT.street},{" "}
          {DOMAIN_CONTACT.postalCode} {DOMAIN_CONTACT.city}.
        </p>
        <ul>
          <li>SIRET : 432 313 708 00013</li>
          <li>
            Forme, capital social et immatriculation (RCS) :{" "}
            <ToComplete>capital et numéro RCS de l&apos;EARL</ToComplete>
          </li>
          <li>
            Numéro de TVA intracommunautaire :{" "}
            <ToComplete>numéro de TVA</ToComplete>
          </li>
          <li>
            Téléphone :{" "}
            {phones.map((phone, index) => (
              <span key={phone.tel}>
                {index > 0 && " ou "}
                <a href={`tel:${phone.tel}`}>{phone.display}</a>
              </span>
            ))}
          </li>
          <li>
            E-mail :{" "}
            <a href={`mailto:${DOMAIN_CONTACT.email}`}>
              {DOMAIN_CONTACT.email}
            </a>
          </li>
        </ul>
      </LegalSection>

      <LegalSection id="publication" title="Direction de la publication">
        <p>
          <ToComplete>
            nom du directeur ou de la directrice de la publication
          </ToComplete>
        </p>
      </LegalSection>

      <LegalSection id="hebergement" title="Hébergement">
        <p>
          <ToComplete>
            nom, adresse et téléphone de l&apos;hébergeur du site et de la
            boutique
          </ToComplete>
        </p>
      </LegalSection>

      <LegalSection id="propriete" title="Propriété intellectuelle">
        <p>
          Les textes, les photographies, les illustrations et la mise en page de
          ce site appartiennent au {DOMAIN_CONTACT.name} ou à leurs auteurs.
          Toute reproduction, même partielle, demande un accord écrit préalable,
          sauf pour les œuvres sous licence libre citées ci-dessous, qui suivent
          leur propre licence.
        </p>
      </LegalSection>

      <LegalSection id="credits" title="Crédits">
        <ul>
          <li>
            Photographie des vignes : Lukáš Kulla, sous licence Unsplash.{" "}
            <ToComplete>
              photos du domaine à créditer quand elles remplaceront celle-ci
            </ToComplete>
          </li>
          <li>
            Hirondelles : d&apos;après Nicolas Robert (1614-1685), Vélins du
            Muséum national d&apos;histoire naturelle. Numérisation sous licence
            CC BY-SA 4.0 ; les silhouettes détourées sont partagées sous la même
            licence.
          </li>
          <li>
            Planches des cépages : Pierre Viala et Victor Vermorel,{" "}
            <em>Ampélographie</em> (1901-1910), lithographies de Jules Troncy,
            domaine public.
          </li>
          <li>
            Courbes de niveau, rivières et itinéraires : données de l&apos;IGN
            (Géoplateforme), sous Licence Ouverte Etalab 2.0.
          </li>
        </ul>
      </LegalSection>

      <LegalSection id="alcool" title="Vente d'alcool">
        <p>
          La vente d&apos;alcool aux mineurs est interdite (article L. 3342-1 du
          Code de la santé publique). La boutique s&apos;adresse aux personnes
          majeures : voir les{" "}
          <SiteLink href="/cgv">conditions générales de vente</SiteLink>.
        </p>
      </LegalSection>
    </LegalPage>
  )
}
