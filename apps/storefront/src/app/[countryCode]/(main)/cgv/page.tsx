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
  title: `Conditions générales de vente | ${DOMAIN_CONTACT.name}`,
  description:
    "Conditions de vente en ligne des vins du Domaine de Long-Pech : commande, prix, paiement, livraison, droit de rétractation et garanties.",
  alternates: { canonical: canonicalPath("/cgv") },
}

const TOC = [
  { id: "champ", title: "1. Champ d'application" },
  { id: "majorite", title: "2. Vente réservée aux majeurs" },
  { id: "vins", title: "3. Les vins" },
  { id: "prix", title: "4. Prix" },
  { id: "commande", title: "5. Commande" },
  { id: "paiement", title: "6. Paiement" },
  { id: "livraison", title: "7. Livraison et retrait" },
  { id: "reception", title: "8. Réception du colis" },
  { id: "retractation", title: "9. Droit de rétractation" },
  { id: "garanties", title: "10. Garanties légales" },
  { id: "donnees", title: "11. Données personnelles" },
  { id: "reclamations", title: "12. Réclamations et médiation" },
  { id: "droit", title: "13. Droit applicable" },
  { id: "formulaire", title: "Formulaire de rétractation" },
]

export default function CgvPage() {
  const address = `${DOMAIN_CONTACT.street}, ${DOMAIN_CONTACT.postalCode} ${DOMAIN_CONTACT.city}`
  const email = (
    <a href={`mailto:${DOMAIN_CONTACT.email}`}>{DOMAIN_CONTACT.email}</a>
  )

  return (
    <LegalPage
      title="Conditions générales de vente"
      updated="29 novembre 2026"
      toc={TOC}
      intro={
        <p>
          Ces conditions s&apos;appliquent aux achats de vins faits sur ce site
          par des particuliers. Elles sont acceptées au moment de passer
          commande.
        </p>
      }
    >
      <LegalSection id="champ" title="1. Champ d'application">
        <p>
          Le vendeur est l&apos;{DOMAIN_COMPANY}, qui exploite le{" "}
          {DOMAIN_CONTACT.name}, {address} (SIRET 432 313 708 00013). Ses
          coordonnées complètes figurent dans les{" "}
          <SiteLink href="/mentions-legales">mentions légales</SiteLink>.
        </p>
        <p>
          Les présentes conditions régissent la vente à distance des vins du
          domaine à des consommateurs, pour une livraison en France
          métropolitaine ou un retrait au domaine. Les conditions applicables
          sont celles en vigueur le jour de la commande.
        </p>
      </LegalSection>

      <LegalSection id="majorite" title="2. Vente réservée aux majeurs">
        <p>
          La vente d&apos;alcool aux mineurs est interdite (article L. 3342-1 du
          Code de la santé publique). En passant commande, vous déclarez avoir
          au moins 18 ans. Le domaine ou le transporteur peut demander une pièce
          d&apos;identité à la livraison ou au retrait, et refuser la remise des
          vins à une personne mineure.
        </p>
      </LegalSection>

      <LegalSection id="vins" title="3. Les vins">
        <p>
          Chaque fiche présente la cuvée : couleur, appellation, cépages,
          millésime, degré, format et notes de dégustation. Les illustrations de
          bouteilles ne sont pas contractuelles.
        </p>
        <p>
          Le millésime et le format livrés sont ceux choisis à la commande. Si
          un vin devient indisponible après votre commande, le domaine vous
          prévient et vous rembourse la partie concernée sous 14 jours au plus.
        </p>
      </LegalSection>

      <LegalSection id="prix" title="4. Prix">
        <p>
          Les prix sont indiqués en euros, toutes taxes comprises, droits sur
          les alcools inclus. Les frais de livraison s&apos;ajoutent au prix des
          vins ; leur montant est affiché avant la validation de la commande. Le
          prix facturé est celui affiché au moment de la commande.
        </p>
      </LegalSection>

      <LegalSection id="commande" title="5. Commande">
        <p>Pour commander :</p>
        <ul>
          <li>vous choisissez vos vins et les ajoutez au panier ;</li>
          <li>
            vous indiquez vos coordonnées et choisissez la livraison ou le
            retrait au domaine ;
          </li>
          <li>
            vous vérifiez le récapitulatif (vins, quantités, prix, frais),
            pouvez le corriger, puis validez la commande, qui vous oblige à
            payer ;
          </li>
          <li>vous payez en ligne.</li>
        </ul>
        <p>
          La vente est conclue au paiement. Le domaine vous envoie aussitôt une
          confirmation de commande par e-mail. Il peut refuser une commande en
          cas de litige antérieur non réglé, de doute sur l&apos;âge de
          l&apos;acheteur ou de commande anormale.
        </p>
      </LegalSection>

      <LegalSection id="paiement" title="6. Paiement">
        <p>
          Le paiement se fait par carte bancaire, au moment de la commande, par
          l&apos;intermédiaire de Stripe, prestataire de paiement sécurisé. Le
          domaine n&apos;a jamais accès à vos données bancaires et ne les
          conserve pas.
        </p>
      </LegalSection>

      <LegalSection id="livraison" title="7. Livraison et retrait">
        <p>
          Les vins sont livrés en France métropolitaine par un transporteur
          spécialisé dans le vin, dans des emballages adaptés aux bouteilles.
          Les tarifs, les délais et les zones desservies sont détaillés sur la
          page <SiteLink href="/livraison">Livraison</SiteLink> et rappelés
          avant le paiement.
        </p>
        <p>
          Sauf date ou délai indiqué lors de la commande, les vins sont livrés
          au plus tard 30 jours après la commande. Si ce délai n&apos;est pas
          tenu, vous pouvez annuler la commande dans les conditions des articles
          L. 216-2 et L. 216-3 du Code de la consommation, et êtes alors
          remboursé.
        </p>
        <p>
          Vous pouvez aussi choisir le retrait au domaine. Le domaine vous
          prévient quand la commande est prête.
        </p>
      </LegalSection>

      <LegalSection id="reception" title="8. Réception du colis">
        <p>
          Les vins voyagent aux risques du domaine jusqu&apos;à leur remise. À
          la réception, vérifiez l&apos;état du colis devant le livreur. En cas
          de casse ou de bouteille manquante, notez des réserves précises sur le
          bon de livraison et prévenez le domaine au plus vite, avec des photos,
          à {email}. Le domaine vous renvoie les bouteilles concernées ou vous
          les rembourse.
        </p>
      </LegalSection>

      <LegalSection id="retractation" title="9. Droit de rétractation">
        <p>
          Vous disposez de <strong>14 jours</strong> à compter de la réception
          des vins pour vous rétracter, sans avoir à vous justifier (article L.
          221-18 du Code de la consommation). Pour une commande livrée en
          plusieurs fois, le délai court à partir de la réception du dernier
          colis.
        </p>
        <p>
          Pour l&apos;exercer, envoyez avant la fin du délai une déclaration
          claire, par e-mail à {email} ou par courrier au {address}. Vous pouvez
          utiliser le formulaire ci-dessous, sans obligation.
        </p>
        <p>
          Renvoyez ensuite les bouteilles, dans leur emballage, au plus tard 14
          jours après votre déclaration. Les frais de retour sont à votre
          charge. Les bouteilles doivent être intactes : une bouteille ouverte
          ou abîmée peut réduire le remboursement à hauteur de la perte de
          valeur.
        </p>
        <p>
          Le domaine vous rembourse la totalité des sommes payées, frais de
          livraison standard compris, au plus tard 14 jours après avoir reçu
          votre déclaration, par le moyen de paiement utilisé pour la commande.
          Il peut attendre d&apos;avoir reçu les bouteilles, ou la preuve de
          leur envoi, pour rembourser.
        </p>
      </LegalSection>

      <LegalSection id="garanties" title="10. Garanties légales">
        <p>
          Les vins bénéficient de la garantie légale de conformité (articles L.
          217-3 et suivants du Code de la consommation) et de la garantie des
          vices cachés (articles 1641 et suivants du Code civil). Si une
          bouteille présente un défaut, par exemple un goût de bouchon,
          contactez le domaine à {email}.
        </p>
      </LegalSection>

      <LegalSection id="donnees" title="11. Données personnelles">
        <p>
          Les données nécessaires à la commande sont traitées comme décrit dans
          la{" "}
          <SiteLink href="/confidentialite">
            politique de confidentialité
          </SiteLink>
          .
        </p>
      </LegalSection>

      <LegalSection id="reclamations" title="12. Réclamations et médiation">
        <p>
          Pour toute réclamation, écrivez au domaine à {email} ou au {address}.
        </p>
        <p>
          Si le désaccord persiste, vous pouvez recourir gratuitement à un
          médiateur de la consommation (article L. 612-1 du Code de la
          consommation) :{" "}
          <ToComplete>
            nom, adresse et site du médiateur choisi par le domaine
          </ToComplete>
          .
        </p>
      </LegalSection>

      <LegalSection id="droit" title="13. Droit applicable">
        <p>
          Ces conditions sont soumises au droit français. En cas de litige, vous
          pouvez saisir la juridiction de votre domicile ou celle du lieu de
          livraison.
        </p>
      </LegalSection>

      <LegalSection id="formulaire" title="Formulaire de rétractation">
        <p>
          À remplir et renvoyer uniquement si vous souhaitez vous rétracter.
        </p>
        <div className="border border-pierre bg-calcaire/60 px-6 py-5 text-[14.5px]">
          <p>
            À l&apos;attention de l&apos;{DOMAIN_COMPANY}, {DOMAIN_CONTACT.name}
            , {address}, {DOMAIN_CONTACT.email} :
          </p>
          <p className="mt-3">
            Je/Nous (*) vous notifie/notifions (*) par la présente ma/notre (*)
            rétractation du contrat portant sur la vente du bien (*) ci-dessous
            :
          </p>
          <ul className="mt-3 !list-none !pl-0">
            <li>Commandé le (*) / reçu le (*) :</li>
            <li>Nom du (des) consommateur(s) :</li>
            <li>Adresse du (des) consommateur(s) :</li>
            <li>
              Signature du (des) consommateur(s) (uniquement en cas de
              notification du présent formulaire sur papier) :
            </li>
            <li>Date :</li>
          </ul>
          <p className="mt-3">(*) Rayez la mention inutile.</p>
        </div>
      </LegalSection>
    </LegalPage>
  )
}
