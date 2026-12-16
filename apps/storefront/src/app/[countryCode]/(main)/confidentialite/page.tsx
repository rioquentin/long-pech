import { Metadata } from "next"

import { DOMAIN_COMPANY, DOMAIN_CONTACT } from "@lib/domain"
import { analyticsEnabled } from "@lib/util/analytics"
import {
  LegalPage,
  LegalSection,
  ToComplete,
} from "@modules/legal/components/legal-page"

export const dynamic = "force-static"

export const metadata: Metadata = {
  title: `Confidentialité | ${DOMAIN_CONTACT.name}`,
  description:
    "Les données que la boutique du Domaine de Long-Pech traite, pourquoi, combien de temps, et comment exercer vos droits.",
}

const TOC = [
  { id: "responsable", title: "Responsable du traitement" },
  { id: "donnees", title: "Données traitées" },
  { id: "durees", title: "Durées de conservation" },
  { id: "destinataires", title: "Destinataires" },
  { id: "cookies", title: "Cookies" },
  { id: "droits", title: "Vos droits" },
]

/** Cookies the shop sets, all needed for it to work. */
const COOKIES = [
  {
    name: "lp_adult",
    purpose:
      "Retenir que vous avez confirmé avoir 18 ans ou plus, pour ne pas vous le redemander.",
    duration: "12 mois",
  },
  {
    name: "lp_age_refused",
    purpose:
      "Retenir que vous avez indiqué avoir moins de 18 ans, le temps de la visite.",
    duration: "Fin de la visite",
  },
  {
    name: "_medusa_cart_id",
    purpose: "Retrouver votre panier d'une page à l'autre.",
    duration: "7 jours",
  },
  {
    name: "_medusa_jwt",
    purpose: "Garder votre session ouverte quand vous êtes connecté.",
    duration: "7 jours",
  },
  {
    name: "_medusa_pending_customer",
    purpose:
      "Garder les informations d'inscription le temps de confirmer votre e-mail.",
    duration: "24 heures",
  },
  {
    name: "_medusa_cache_id",
    purpose: "Afficher des pages à jour (cache technique, sans suivi).",
    duration: "24 heures",
  },
]

export default function ConfidentialitePage() {
  const email = (
    <a href={`mailto:${DOMAIN_CONTACT.email}`}>{DOMAIN_CONTACT.email}</a>
  )

  return (
    <LegalPage
      title="Politique de confidentialité"
      updated="29 novembre 2026"
      toc={TOC}
      intro={
        <p>
          Le domaine ne collecte que ce qui sert à vous vendre et à vous livrer
          ses vins. Rien n&apos;est vendu ni cédé, et le site ne suit pas votre
          navigation.
        </p>
      }
    >
      <LegalSection id="responsable" title="Responsable du traitement">
        <p>
          L&apos;{DOMAIN_COMPANY}, {DOMAIN_CONTACT.name},{" "}
          {DOMAIN_CONTACT.street}, {DOMAIN_CONTACT.postalCode}{" "}
          {DOMAIN_CONTACT.city}. Contact pour vos données : {email}.
        </p>
      </LegalSection>

      <LegalSection id="donnees" title="Données traitées">
        <ul>
          <li>
            <strong>Commande et livraison</strong> : nom, adresses de livraison
            et de facturation, e-mail, téléphone, vins commandés, montants. Base
            légale : l&apos;exécution du contrat de vente.
          </li>
          <li>
            <strong>Compte client</strong>, si vous en créez un : nom, e-mail,
            mot de passe (chiffré), historique des commandes. Base légale :
            l&apos;exécution du contrat.
          </li>
          <li>
            <strong>Rappel de panier</strong> : si vous donnez votre e-mail au
            moment de commander sans aller jusqu&apos;au paiement, nous vous
            envoyons un seul e-mail, quelques heures plus tard, avec un lien
            vers votre panier. Pas d&apos;autre envoi, et aucune publicité. Base
            légale : notre intérêt légitime à vous aider à finir la commande
            commencée. Pour ne pas le recevoir, écrivez-nous.
          </li>
          <li>
            <strong>Paiement</strong> : traité directement par Stripe. Le
            domaine ne reçoit ni ne conserve votre numéro de carte.
          </li>
          <li>
            <strong>Factures</strong> : conservées pour respecter nos
            obligations comptables et fiscales. Base légale : une obligation
            légale.
          </li>
          <li>
            <strong>Demandes de visite</strong> : nom, e-mail, téléphone si vous
            le donnez, formule, date souhaitée, nombre de personnes, message.
            Base légale : les mesures prises à votre demande avant une visite.
          </li>
          <li>
            <strong>Messages</strong> que vous nous envoyez : conservés pour
            vous répondre. Base légale : notre intérêt légitime à vous répondre.
          </li>
        </ul>
      </LegalSection>

      <LegalSection id="durees" title="Durées de conservation">
        <ul>
          <li>Commandes et factures : 10 ans (Code de commerce).</li>
          <li>
            Compte client : jusqu&apos;à sa suppression, ou 3 ans après votre
            dernière commande ou connexion.
          </li>
          <li>Demandes de visite : 2 ans au plus après la demande.</li>
          <li>Messages : 3 ans au plus après le dernier échange.</li>
        </ul>
      </LegalSection>

      <LegalSection id="destinataires" title="Destinataires">
        <p>
          Vos données ne sont lues que par le domaine. Elles sont transmises,
          pour ce qui les concerne, à :
        </p>
        <ul>
          <li>
            Stripe, pour le paiement. Stripe peut traiter des données hors de
            l&apos;Union européenne, dans le cadre des garanties prévues par le
            RGPD (clauses contractuelles types de la Commission européenne).
          </li>
          <li>
            Le transporteur, pour la livraison :{" "}
            <ToComplete>nom du transporteur retenu</ToComplete>.
          </li>
          <li>
            L&apos;hébergeur du site et de la boutique :{" "}
            <ToComplete>nom et pays de l&apos;hébergeur</ToComplete>.
          </li>
          <li>
            Le service d&apos;envoi des e-mails de commande :{" "}
            <ToComplete>prestataire retenu et pays</ToComplete>.
          </li>
        </ul>
      </LegalSection>

      <LegalSection id="cookies" title="Cookies">
        <p>
          Le site ne dépose aucun cookie publicitaire ni de mesure
          d&apos;audience. Les seuls cookies sont ceux sans lesquels la boutique
          ne fonctionne pas ; ils ne demandent pas votre consentement.
        </p>
        {analyticsEnabled && (
          <p>
            Pour savoir quelles pages sont lues, le site compte les visites avec
            un outil installé sur son propre serveur, sans cookie et sans
            conserver votre adresse IP : les visites sont comptées de façon
            anonyme, ne sont pas croisées avec d&apos;autres sites et ne servent
            qu&apos;aux statistiques du domaine. Cette mesure ne demande pas
            votre consentement (exemption prévue par la CNIL).
          </p>
        )}
        <div
          className="overflow-x-auto focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-encre"
          tabIndex={0}
          role="region"
          aria-label="Cookies de la boutique"
        >
          <table className="w-full border-collapse text-left text-[14px]">
            <thead>
              <tr className="border-b border-encre/40">
                <th className="py-2 pr-4 font-semibold text-encre">Cookie</th>
                <th className="py-2 pr-4 font-semibold text-encre">Rôle</th>
                <th className="py-2 font-semibold text-encre">Durée</th>
              </tr>
            </thead>
            <tbody>
              {COOKIES.map((cookie) => (
                <tr key={cookie.name} className="border-b border-pierre">
                  <td className="py-2.5 pr-4 font-mono text-[12.5px] text-encre">
                    {cookie.name}
                  </td>
                  <td className="py-2.5 pr-4">{cookie.purpose}</td>
                  <td className="whitespace-nowrap py-2.5">
                    {cookie.duration}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p>
          Au moment du paiement, Stripe dépose ses propres cookies, nécessaires
          à la sécurité du paiement et à la lutte contre la fraude.
        </p>
      </LegalSection>

      <LegalSection id="droits" title="Vos droits">
        <p>
          Vous pouvez accéder à vos données, les faire rectifier ou effacer,
          demander leur portabilité, limiter leur traitement ou vous y opposer.
          Écrivez à {email}. Le domaine vous répond sous un mois.
        </p>
        <p>
          Si la réponse ne vous satisfait pas, vous pouvez adresser une
          réclamation à la CNIL (
          <a
            href="https://www.cnil.fr"
            target="_blank"
            rel="noopener noreferrer"
          >
            cnil.fr
          </a>
          ).
        </p>
      </LegalSection>
    </LegalPage>
  )
}
