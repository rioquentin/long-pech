# Mise en ligne de la boutique

Tout ce qu'il faut pour passer de ce dépôt à la boutique en ligne. Testé de bout en bout le 2026-12-16 sur une répétition générale (la pile de production complète en local, HTTPS compris, clés Stripe de test) : installation, réglage de la boutique, commandes, e-mails, admin, sauvegarde et restauration ; puis mise à jour sans coupure, page de maintenance, alertes, copie hors site et statistiques.

## 1. Ce qu'il faut créer (comptes)

| Quoi | Pourquoi | Suggestion |
| --- | --- | --- |
| **Un serveur** (VPS Linux) | Héberge la boutique, la base et l'admin | Hébergeur en France (données des clients en UE) : OVHcloud, Scaleway, o2switch Cloud… **2 vCPU, 4 Go de RAM, 40 Go**, Ubuntu 24.04 LTS. Le build du site demande de la mémoire : 2 Go ne suffisent pas. |
| **Un nom de domaine** | Adresse de la boutique | Deux adresses : la boutique (`SHOP_DOMAIN`, ex. `boutique.domaine-long-pech.fr` ou le domaine nu) et l'API + admin (`API_DOMAIN`, ex. `api.domaine-long-pech.fr`). |
| **Stripe** (compte du domaine, au nom de l'EARL) | Paiement par carte | Activer le compte (pièces d'identité, IBAN). Clés « live » à la fin. |
| **Un service d'envoi d'e-mails** (SMTP) | Confirmations, alertes, mots de passe | Brevo (français), Mailjet, Postmark… Il faut l'accès SMTP et pouvoir envoyer depuis une adresse **sur le nom de domaine** du site (pas Gmail : indésirables). |
| **Une surveillance externe** (gratuite) | Prévient si le serveur entier tombe (le chien de garde de l'étape 7 tourne sur le serveur : il ne peut pas le dire) | UptimeRobot ou Better Stack, offre gratuite : surveiller `https://SHOP_DOMAIN/fr` et `https://API_DOMAIN/health` toutes les 5 minutes, alerte par e-mail ou SMS. |
| **Un stockage hors du serveur** | Copie des sauvegardes si le serveur est perdu | Stockage objet S3 chez un autre fournisseur ou une autre région (Scaleway Object Storage, OVHcloud Object Storage, Backblaze B2…), quelques centimes par mois. |

Les noms de l'hébergeur, du service d'e-mails et du transporteur vont ensuite dans les pages légales (`docs/A_COMPLETER.md`).

## 2. Préparer le serveur

1. DNS : un enregistrement `A` (et `AAAA` si IPv6) pour `SHOP_DOMAIN` **et** pour `API_DOMAIN`, vers l'IP du serveur. Attendre qu'ils répondent (`ping`).
2. Sur le serveur : installer Docker (https://docs.docker.com/engine/install/ubuntu/), ouvrir les ports 80 et 443 (et 22 pour SSH), rien d'autre.
3. Récupérer le code : `git clone <dépôt> /opt/long-pech && cd /opt/long-pech`.

## 3. Configurer

```bash
cp deploy/.env.example deploy/.env
nano deploy/.env
```

Chaque ligne est expliquée dans le fichier. Résumé :

| Variable | Valeur |
| --- | --- |
| `SHOP_DOMAIN`, `API_DOMAIN` | Les deux adresses, sans `https://` |
| `POSTGRES_PASSWORD`, `JWT_SECRET`, `COOKIE_SECRET`, `STOREFRONT_SECRET` | Une valeur aléatoire **différente** pour chacun : `openssl rand -hex 32` |
| `PUBLISHABLE_KEY` | Laisser vide pour l'instant (étape 4) |
| `STRIPE_API_KEY` | Clé secrète Stripe (`sk_live_…`) |
| `STRIPE_PUBLISHABLE_KEY` | Clé publique Stripe (`pk_live_…`) |
| `STRIPE_WEBHOOK_SECRET` | Secret du webhook (étape 5), `whsec_…` |
| `STRIPE_AUTOMATIC_CAPTURE` | Facultatif. Par défaut, la carte est débitée à la commande. `false` : seulement autorisée, à encaisser depuis l'admin **sous 7 jours** |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASSWORD` | Accès SMTP du service d'e-mails |
| `EMAIL_FROM` | `Domaine de Long-Pech <boutique@nom-de-domaine.fr>` (adresse vérifiée chez le service) |
| `DOMAIN_EMAIL` | Reçoit les alertes de commande et de visite |
| `ALLOW_TEST_PAYMENT` | `false` (seulement `true` pour une répétition avec des clés de test) |
| `ALERT_EMAIL` | Facultatif : reçoit les alertes techniques (sinon `DOMAIN_EMAIL`). Idéalement la personne qui s'occupe du serveur |
| `BACKUP_REMOTE` | Copie hors site des sauvegardes (étape 8) ; vide : pas de copie |
| `COMPOSE_PROFILES`, `STATS_*` | Statistiques de visite (étape 9) ; vides : pas de statistiques |

Le backend **refuse de démarrer** s'il manque une variable, si un secret est trop court ou vaut `supersecret`, ou si la clé Stripe est une clé de test : le message dit quoi corriger (`docker compose … logs backend`).

E-mails : chez le service d'envoi, déclarer le nom de domaine et ajouter les enregistrements **SPF, DKIM et DMARC** qu'il donne. Sans eux, les e-mails arrivent en indésirables.

## 4. Démarrer et installer la boutique

Toutes les commandes depuis `/opt/long-pech`. Pour raccourcir :

```bash
alias shop='docker compose -f deploy/docker-compose.yml --env-file deploy/.env'
```

1. Base, Redis et backend (le backend applique les migrations à chaque démarrage) :

   ```bash
   shop up -d --build postgres redis backend
   shop logs -f backend     # attendre « Server is ready on port: 9000 », puis Ctrl+C
   ```

2. Installer la boutique (catalogue, prix, France, livraison, Stripe), **sans le paiement de test** :

   ```bash
   shop exec backend npx medusa exec ./src/scripts/setup-shop.js without-test-payment
   ```

   La dernière ligne affiche la **clé publishable** (`pk_…`) : la copier dans `PUBLISHABLE_KEY` de `deploy/.env`.

3. Créer le compte admin du domaine (choisir un vrai mot de passe) :

   ```bash
   shop exec backend npx medusa user -e <adresse-du-domaine> -p '<mot de passe>'
   ```

4. Le site et HTTPS (Caddy obtient les certificats Let's Encrypt tout seul) :

   ```bash
   shop up -d --build storefront caddy
   shop logs -f storefront  # le premier démarrage construit le site (1 à 3 minutes) : attendre « Ready »
   ```

5. Vérifier : `https://SHOP_DOMAIN/fr` (la boutique), `https://API_DOMAIN/app` (l'admin).

## 5. Webhook Stripe

Dans le tableau de bord Stripe (mode live) : Développeurs → Webhooks → Ajouter un endpoint.

- URL : `https://API_DOMAIN/hooks/payment/stripe_stripe`
- Événements : `payment_intent.succeeded`, `payment_intent.amount_capturable_updated`, `payment_intent.payment_failed`, `payment_intent.canceled`, `payment_intent.processing`, `payment_intent.requires_action`, `payment_intent.partially_funded`.
- Copier le « Signing secret » (`whsec_…`) dans `STRIPE_WEBHOOK_SECRET`, puis `shop up -d backend`.

Sans webhook, une carte qui demande une validation 3D Secure peut laisser la commande en attente.

**Apple Pay et Google Pay** (rien à coder : le formulaire de paiement les affiche de lui-même quand ils sont actifs) :

- Paramètres → Moyens de paiement : activer Apple Pay et Google Pay.
- Paramètres → Moyens de paiement → **Domaines des moyens de paiement** : ajouter `SHOP_DOMAIN` (obligatoire pour Apple Pay, Stripe vérifie le domaine en ligne).
- Vérifier sur un iPhone (Safari) et un Android (Chrome) avec une carte enregistrée : le bouton apparaît en haut de l'étape Paiement.

## 6. Avant d'ouvrir

- [ ] Tout `docs/A_COMPLETER.md` est fourni et reporté (plus aucun encadré « À compléter » sur le site : chercher sur `/mentions-legales`, `/cgv`, `/confidentialite`, `/livraison`, `/visites`, `/domaine`, `/contact`).
- [ ] Les **vrais prix** sont dans l'admin (les prix actuels sont provisoires).
- [ ] Les tarifs de livraison sont confirmés (`wine-carrier/rates.ts` et `storefront/src/lib/util/shipping.ts`, puis `shop up -d --build backend storefront`).
- [ ] Une **vraie commande** avec une vraie carte, petite somme : e-mail de confirmation reçu par le client, alerte reçue par le domaine, commande visible dans « À préparer », paiement « Payée » ; puis remboursement depuis la commande dans l'admin.
- [ ] Mot de passe oublié testé (e-mail reçu).
- [ ] Une demande de visite testée (alerte reçue).
- [ ] Sauvegarde automatique en place, avec sa copie hors du serveur (étape 8), et une restauration essayée.
- [ ] Chien de garde en place et surveillance externe créée (étape 7) ; une alerte de test reçue.
- [ ] Les données de test sont supprimées (aucune s'il n'y a eu que la commande réelle remboursée).

## 7. Surveillance et alertes

- **Chien de garde** (`deploy/watchdog.sh`), toutes les 5 minutes : services arrêtés ou en mauvaise santé, boutique ou API qui ne répondent pas, disque rempli à plus de 85 %, aucune sauvegarde depuis 26 heures, erreurs en série dans le backend. Il envoie **un e-mail quand un problème apparaît, puis quand tout est rentré dans l'ordre**, pas à chaque passage (`ALERT_EMAIL`, sinon `DOMAIN_EMAIL`, par le même SMTP).

  ```bash
  crontab -e
  # ajouter :
  */5 * * * * cd /opt/long-pech && sh deploy/watchdog.sh >> deploy/watchdog.log 2>&1
  ```

  Pour tester : `shop stop storefront`, lancer `sh deploy/watchdog.sh` (e-mail « Problème détecté »), `shop start storefront`, relancer (e-mail « Tout est rentré dans l'ordre »).
- **Surveillance externe** (étape 1) : elle seule voit une panne du serveur entier.
- **Page de maintenance** : si le site ou l'API ne répondent pas (redémarrage, panne), Caddy affiche « La boutique revient dans un instant. » avec les téléphones du domaine (`deploy/maintenance/index.html`), au lieu d'une page d'erreur.
- Les journaux de chaque service sont plafonnés (5 fichiers de 10 Mo) : ils ne remplissent pas le disque.

## 8. Sauvegardes

`deploy/backup.sh` sauvegarde la base et les images envoyées dans `deploy/backups/` et garde 30 jours. Toutes les nuits :

```bash
crontab -e
# ajouter :
30 3 * * * cd /opt/long-pech && sh deploy/backup.sh >> deploy/backups/backup.log 2>&1
```

**Copie hors du serveur** (indispensable : une sauvegarde sur le serveur disparaît avec lui). `backup.sh` l'envoie avec rclone (lancé par Docker, rien à installer) et y garde 90 jours :

1. Chez le fournisseur de stockage (étape 1) : créer un bucket et une clé d'accès.
2. Créer `deploy/rclone.conf` (jamais versionné), par exemple pour un stockage S3 :

   ```ini
   [offsite]
   type = s3
   provider = Scaleway
   access_key_id = …
   secret_access_key = …
   region = fr-par
   endpoint = s3.fr-par.scw.cloud
   ```

   (Autres fournisseurs : https://rclone.org/s3/ ; `provider = Other` convient à la plupart.)
3. Dans `deploy/.env` : `BACKUP_REMOTE=offsite:nom-du-bucket/long-pech`.
4. Lancer `sh deploy/backup.sh` une fois et vérifier que les deux fichiers sont arrivés dans le bucket.

Restaurer une base (boutique arrêtée) :

```bash
shop stop backend storefront
shop exec -T postgres dropdb -U medusa medusa
shop exec -T postgres createdb -U medusa medusa
shop exec -T postgres pg_restore -U medusa -d medusa < deploy/backups/medusa_AAAA-MM-JJ_HHMM.dump
shop up -d backend storefront
```

## 9. Statistiques de visite (facultatif)

Umami, hébergé sur le serveur : pages vues, provenance, appareils, **sans cookie ni donnée personnelle** (dispense de consentement de la CNIL, pas de bandeau). La page Confidentialité le mentionne d'elle-même dès que c'est activé.

1. DNS : une troisième adresse, `STATS_DOMAIN` (ex. `stats.domaine-long-pech.fr`), vers le serveur.
2. Dans `deploy/.env` : `COMPOSE_PROFILES=stats`, `STATS_DOMAIN`, `STATS_ADMIN_PASSWORD` (12 caractères ou plus).
3. `sh deploy/stats-setup.sh` : crée la base, démarre Umami, remplace son mot de passe par défaut et enregistre la boutique. Il affiche `STATS_WEBSITE_ID=…` : le copier dans `deploy/.env`.
4. Reconstruire le site (étape 10) : le suivi n'est actif qu'ensuite.
5. Les chiffres : `https://STATS_DOMAIN`, utilisateur `admin`.

## 10. Mettre à jour

```bash
cd /opt/long-pech && git pull
shop build backend storefront
shop run --rm storefront prebuild   # construit le site pendant que l'ancien tourne (1 à 3 minutes)
shop up -d backend storefront       # bascule : quelques secondes
```

Les migrations passent au démarrage du backend (quelques secondes de page de maintenance côté boutique si l'API redémarre). Le site n'est reconstruit que si son code ou ses réglages publics (`SHOP_DOMAIN`, `API_DOMAIN`, clés publiques, statistiques) ont changé ; un simple redémarrage repart en quelques secondes. Les deux dernières versions construites sont gardées.

Après un changement de catalogue dans l'admin, rien à faire : le site se met à jour seul en une minute.

## 11. Au quotidien, pour le domaine

À remettre au domaine, imprimé recto verso : **`docs/guide-domaine/guide-du-domaine.pdf`** (deux pages, avec captures), avec l'adresse de l'admin (`https://API_DOMAIN/app`) à mettre en favori et un compte admin à son nom.

- Les commandes arrivent par e-mail (`DOMAIN_EMAIL`) et dans l'admin, page **À préparer** : vins, cartons à utiliser, adresse. « Expédiée » (avec le numéro de suivi) envoie l'e-mail au client ; pour un retrait, « Prête au retrait » puis « Retirée par le client ».
- Rembourser ou annuler : depuis la fiche de la commande dans l'admin (l'annulation envoie un e-mail au client).
- Demandes de visite : page **Demandes de visite** de l'admin.
- Stock, prix, mise en vente : page **Cave** de l'admin (ventes au caveau et par téléphone à y retirer). Un changement apparaît sur le site en une minute.
- Descriptions, photos des bouteilles, nouveau millésime : fiche produit dans l'admin (bloc « Fiche vin » pour la cuvée et les millésimes).

## 12. En cas de problème

- `shop ps` : quels services tournent ; `shop logs --tail 200 backend` (ou `storefront`, `caddy`).
- La page « La boutique revient dans un instant » reste affichée : le storefront se construit encore ou s'est arrêté (`shop logs storefront`), ou le backend (`shop logs backend`).
- Pas d'e-mails : vérifier `SMTP_*`, l'adresse `EMAIL_FROM` validée chez le service, puis les journaux du backend (chaque échec y est écrit, et l'envoi est retenté 10 fois).
- Paiements bloqués « en attente » : webhook Stripe (étape 5), onglet « Webhooks » de Stripe pour voir les erreurs.

## Répétition générale (avant d'avoir les vrais comptes)

Possible sur n'importe quelle machine avec Docker, avec `SHOP_DOMAIN=shop.localhost`, `API_DOMAIN=api.localhost` (Caddy fait alors un certificat local), les clés Stripe de **test**, `ALLOW_TEST_PAYMENT=true` et le serveur SMTP de test Mailpit (`SMTP_HOST=host.docker.internal`, `SMTP_PORT=1025`, avec `pnpm db:up` lancé). Installer avec `setup-shop.js` **sans** `without-test-payment`. La suite de tests peut tourner dessus (`apps/storefront/e2e/README.md`). Ne jamais laisser `ALLOW_TEST_PAYMENT=true` sur la vraie boutique : le paiement de test accepte une commande sans la faire payer.
