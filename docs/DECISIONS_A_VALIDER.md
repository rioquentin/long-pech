# Décisions à valider avec le domaine

Choix faits pendant le développement en se mettant à la place du domaine, faute de réponse. Tous sont en place et fonctionnent ; chacun se change facilement si le domaine préfère autre chose (la ligne « Pour changer » dit où).

Les informations simplement **manquantes** (raison sociale, médiateur, horaires, prix…) ne sont pas ici : elles sont dans [A_COMPLETER.md](A_COMPLETER.md).

## Vente

**1. La carte est débitée au moment de la commande.**
Medusa ne fait par défaut qu'autoriser le paiement, à encaisser ensuite à la main depuis l'admin ; une autorisation de carte expire au bout de 7 jours environ, et une commande préparée en retard ne serait alors plus payée. Un remboursement (rupture, annulation) se fait depuis la commande dans l'admin.
Pour changer : `STRIPE_AUTOMATIC_CAPTURE=false` (voir `MISE_EN_LIGNE.md`).

**2. Le stock de chaque vin est suivi** (depuis le 2026-12-16, demande de Quentin). Chaque vin (cuvée × millésime × format) a un nombre de bouteilles au domaine. Le site ne vend jamais plus que ce nombre : quantités limitées sur la fiche, « Plus que n bouteilles » sous 12, « Épuisé » sur la fiche et dans la carte des vins, refus en français dans le panier. Une commande réserve les bouteilles ; elles sortent du stock à l'expédition ou au retrait, et reviennent si la commande est annulée.
**À savoir :** les ventes au caveau et par téléphone ne passent pas par le site. Le domaine doit retirer ces bouteilles du stock dans l'admin, page **Cave** (boutons −1, −6, ou un nombre ; guide `docs/guide-domaine/guide-du-domaine.pdf`), sinon le site vend des bouteilles qui n'existent plus. À l'inverse, un stock oublié à 0 bloque les ventes. Stock de départ **provisoire : 60 bouteilles par vin** (`docs/A_COMPLETER.md`).
Pour revenir en arrière : décocher « Gérer le stock » sur une variante dans l'admin (elle reste alors toujours en vente).

**3. Remises par carton : −5 % dès 3 bouteilles, −10 % dès 6, −15 % dès 12, par vin.**
Comptées sur une même cuvée, un même millésime et un même format (pas sur un carton panaché). Les pourcentages sont provisoires, comme les prix.
Pour changer : paliers de prix de chaque variante dans l'admin, ou `set-provisional-prices.ts`.

**4. Livraison facturée au carton, offerte dès 12 bouteilles ; retrait au domaine gratuit.** Seuil abaissé de 24 à 12 le 2026-12-16 (choix de Quentin) : 24 bouteilles était un frein au panier. Tarifs des cartons toujours provisoires.

**5. Pas de livraison en Corse** (le retrait au domaine reste proposé). Les transporteurs de vin y appliquent souvent des surcoûts ; à confirmer avec le transporteur retenu.

**6. Commande possible sans créer de compte.** Le compte est proposé (suivi des commandes, adresses enregistrées), jamais exigé : c'est ce qui convertit le mieux pour un achat occasionnel.

**7. Pas de facture PDF automatique.** L'e-mail de confirmation récapitule la commande (vins, prix TTC, TVA, livraison) et le droit de rétractation. Une facture reste à faire à la demande du client, avec l'outil comptable du domaine. Point à vérifier avec le comptable : l'obligation de transmission des ventes aux particuliers (« e-reporting ») de la réforme de la facturation électronique, qui doit concerner les petites entreprises à partir de septembre 2027 selon le calendrier actuel.

## Âge et légal

**8. Majorité : déclaration de l'acheteur, pas de contrôle d'identité.**
Case « Je certifie avoir 18 ans ou plus » obligatoire à la commande, horodatée et conservée sur la commande (et vérifiée par le serveur, pas seulement par le navigateur), et « La vente d'alcool est interdite aux mineurs » affiché sur tout le site. **Pas d'écran d'âge à l'entrée** (retiré le 2026-12-16, choix de Quentin) : aucun texte ne l'impose, la loi vise la vente (vente à distance = vente à emporter, art. L3331-4 du Code de la santé publique), et un clic « J'ai 18 ans » à l'entrée ne prouve rien de plus que la case au paiement. Le guide de l'UGVC (2021) recommande pourtant un filtre à l'entrée de la boutique : à confirmer par un juriste ou la fédération si le domaine veut être couvert au maximum ; le remettre est simple (commit qui l'a retiré, dans l'historique git). Un contrôle à la livraison peut être demandé au transporteur (option « remise contre signature / vérification d'âge » chez certains).

**9. Textes légaux (CGV, mentions légales, confidentialité, livraison)** rédigés par le développement à partir de l'ancien site et du Code de la consommation. À faire relire par le domaine, idéalement par un juriste.

## Site

**10. Page Contact sans formulaire.** Téléphones, e-mail, adresse et itinéraire, plus les cas fréquents (commande, visite, retrait). Le domaine vend déjà par téléphone ; un formulaire ajouterait une boîte de plus à surveiller. Les demandes de visite ont, elles, leur formulaire (page Visites), qui arrive par e-mail et dans l'admin.

**11. Filtre par couleur dans la cave** (rouges, rosés, blancs secs, blancs doux, bulles), en plus de la navigation par gamme. Pas de tri par prix ni de filtre par cépage : avec 13 cuvées, la carte se lit d'un coup d'œil.

**12. « Rattacher une commande » est gardé.** Un client qui crée son compte après une commande passée sans compte peut la retrouver dans son espace : un e-mail avec un lien de confirmation part à l'adresse de la commande.

**13. E-mails envoyés au client** : confirmation de commande, commande expédiée (avec le numéro de suivi), prête au retrait, commande annulée, mot de passe oublié, rattachement de commande. Le domaine reçoit une alerte par commande et par demande de visite. Pas d'e-mail automatique de réponse aux visites (le domaine rappelle ou répond lui-même). Textes à relire par le domaine (`apps/backend/src/emails`).

**14. Achat par des assistants IA (« UCP ») laissé en place.** Le starter de Medusa expose le catalogue aux agents d'achat (ChatGPT, etc.) ; le paiement repasse toujours par le checkout du site, avec les confirmations d'âge et de CGV. Aucun coût, aucun risque identifié ; peut être retiré si le domaine ne veut pas en entendre parler.

**15. Admin : l'interface native de Medusa** (commandes, produits, clients), à mettre en français dans le profil de chaque utilisateur (Paramètres → Profil → Langue). Les pages ajoutées pour le domaine (« À préparer », « Demandes de visite », bloc « Fiche vin ») sont en français.

## Hébergement

**16. Un serveur privé (VPS) en France, avec Docker**, plutôt qu'un hébergement « plateforme » (Vercel, Railway…) : un seul abonnement mensuel modeste, données des clients en France, et tout (site, admin, base, sauvegardes) au même endroit. Compter un VPS de 2 vCPU et 4 Go de RAM. Il faut quelqu'un pour les mises à jour (une commande, voir `MISE_EN_LIGNE.md`).

**17. Deux adresses** : la boutique (ex. `domaine-long-pech.fr`) et l'admin + API sur un sous-domaine (ex. `api.domaine-long-pech.fr`). L'adresse de l'admin pour le domaine est donc `https://api.…/app`.

**18. Statistiques de visite : Umami, sur le même serveur, désactivé par défaut.** Sans cookie ni donnée personnelle, donc sans bandeau de consentement (exemption de la CNIL pour la mesure d'audience). Plutôt que Google Analytics, qui exigerait un bandeau et enverrait les données hors de l'UE. À activer si le domaine veut savoir d'où viennent ses visiteurs (une troisième adresse, `stats.…`). Alternative sans serveur : Plausible (payant, ~9 €/mois, hébergé en UE).

**19. Alertes techniques par e-mail, à une personne qui sait intervenir** (`ALERT_EMAIL`), et une surveillance externe gratuite (UptimeRobot ou Better Stack) à créer. Sans cela, une panne la nuit n'est vue qu'au premier client qui appelle.

**20. Un seul e-mail de rappel par panier abandonné**, 3 heures après la dernière action, avec le lien du panier ; jamais s'il a été payé entre-temps ou si la même adresse a commandé. Annoncé sous le champ e-mail du paiement et dans la politique de confidentialité (intérêt légitime, aucune publicité). Texte à relire par le domaine (`apps/backend/src/emails/carts.ts`).
