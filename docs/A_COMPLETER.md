# À compléter par le domaine

Informations manquantes, affichées telles quelles sur le site dans un encadré « À compléter » tant qu'elles ne sont pas fournies. À rassembler avant la mise en ligne.

## Comptes et accès (pour la mise en ligne)

Détail et marche à suivre : [MISE_EN_LIGNE.md](MISE_EN_LIGNE.md).

- Serveur (VPS en France), nom de domaine et ses deux adresses (boutique, admin).
- Compte Stripe du domaine, activé (clés live et secret du webhook).
- Service d'envoi d'e-mails (accès SMTP) et adresse d'expédition sur le nom de domaine.
- Adresse e-mail et mot de passe du compte admin du domaine.
- Validation des choix listés dans [DECISIONS_A_VALIDER.md](DECISIONS_A_VALIDER.md).

## Mentions légales (`/mentions-legales`)

- Capital social et numéro RCS de l'EARL Bastide.
- Numéro de TVA intracommunautaire.
- Nom du directeur ou de la directrice de la publication.
- Hébergeur du site et de la boutique : nom, adresse, téléphone.
- Crédits des photos du domaine, quand elles remplaceront la photo provisoire.

## Conditions générales de vente (`/cgv`)

- Médiateur de la consommation choisi par le domaine : nom, adresse, site (obligatoire, article L. 612-1 du Code de la consommation).
- Relecture des CGV par le domaine, idéalement par un juriste : le texte a été rédigé par le développement, ce n'est pas un avis juridique.

## Confidentialité (`/confidentialite`)

- Transporteur retenu.
- Hébergeur (nom et pays).
- Prestataire d'envoi des e-mails de commande (nom et pays).

## Livraison (`/livraison`)

- Transporteur retenu.
- **Tarifs provisoires à confirmer** (TTC) : carton de 1 = 9 €, 3 = 12 €, 6 = 15 €, 12 = 19 €, offerte dès 12 bouteilles. Ils sont dans `apps/backend/src/modules/wine-carrier/rates.ts` (le calcul réel) et `apps/storefront/src/lib/util/shipping.ts` (la page et le panier) : changer les deux.
- Corse non livrée (choix provisoire, à confirmer avec le transporteur).
- **Délais provisoires à confirmer** : préparation sous 2 jours ouvrés, transport 2 à 4 jours ouvrés, soit « 3 à 6 jours ouvrés » affiché sur la fiche, le panier, le paiement et `/livraison` ; retrait prêt sous 2 jours ouvrés. Ils sont dans `DELIVERY_DAYS` (`apps/storefront/src/lib/util/shipping.ts`). Le type de livraison de l'admin (texte interne, pas affiché aux clients) est à aligner à la main sur la base de travail.
- Horaires de retrait au domaine (retrait gratuit).

## Le domaine (`/domaine`)

- Prénoms et rôles des membres de l'équipe.
- Certification HVE niveau 3 : année d'obtention (et confirmation qu'elle est toujours valide), pratiques concrètes à citer (enherbement, haies…).
- Facultatif : exposition de chaque versant et cépages plantés, pour enrichir la coupe de la colline.

## Visites (`/visites`)

- Pour chaque formule : durée et tarif. Dégustation : avec ou sans rendez-vous. Pass Vigneron : nombre de personnes. Groupes : autres prestations.
- À savoir : langues parlées, accessibilité aux personnes à mobilité réduite, accueil des enfants, des chiens, des camping-cars.

## E-mails

- Service d'envoi (identifiants SMTP) et adresse d'expédition sur le nom de domaine du site : une adresse Gmail comme expéditeur finirait en indésirables. Aucun e-mail ne part pour de vrai d'ici là.
- Adresse qui reçoit les alertes de commande et de visite (aujourd'hui longpech81@gmail.com).
- Relecture des textes des e-mails, en particulier le rappel du droit de rétractation.

## Ailleurs sur le site

- Horaires du caveau (section « Venir au domaine »).
- Année de la reprise du domaine par Marius (section famille).
- Photos des bouteilles.

## Prix des vins

Les 13 cuvées ont des **prix provisoires** (TTC, à la bouteille), posés par `apps/backend/src/scripts/set-provisional-prices.ts`. Remises carton : −5 % dès 3 bouteilles, −10 % dès 6, −15 % dès 12, par vin (même cuvée, millésime et format). À remplacer par les vrais prix du domaine, dans l'admin (prix de la variante et ses paliers de quantité) ou en corrigeant le script puis en le relançant.

| Cuvée | Prix provisoire |
| --- | --- |
| Jean-Gabriel | 22 € |
| Michaël (vendange tardive) | 19 € |
| Mon Occimore 1997 (50 cl) | 35 € |
| Raphaël | 16 € |
| La Boussole | 11,50 € |
| Mathieu | 9,50 € |
| Fraîcheur Perlé | 8,50 € |
| Douceurs des Brumes | 10 € |
| Méthode Ancestrale Brut | 12,50 € |
| Miss Pink | 9,50 € |
| L'Envol des Hirondelles Sauvignon | 7,50 € |
| L'Envol des Hirondelles Colombard | 7 € |
| L'Envol des Hirondelles Rosé | 7 € |

## Stock

- **Stock réel de chaque vin** (cuvée, millésime, format) à saisir dans l'admin, page **Cave** (« C'est le total »). En attendant : **60 bouteilles par vin, provisoire** (`setup-inventory.ts`, qui ne remplace jamais un stock déjà saisi).
- Qui, au domaine, retire du stock les bouteilles vendues au caveau et par téléphone.
