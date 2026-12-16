# Mise en ligne de la boutique

Tout ce qu'il faut pour passer de ce dépôt à la boutique en ligne. Testé de bout en bout le 2026-12-16 sur une répétition générale (la pile de production complète en local, HTTPS compris, clés Stripe de test) : installation, réglage de la boutique, commandes, e-mails, admin, sauvegarde et restauration.

## 1. Ce qu'il faut créer (comptes)

| Quoi | Pourquoi | Suggestion |
| --- | --- | --- |
| **Un serveur** (VPS Linux) | Héberge la boutique, la base et l'admin | Hébergeur en France (données des clients en UE) : OVHcloud, Scaleway, o2switch Cloud… **2 vCPU, 4 Go de RAM, 40 Go**, Ubuntu 24.04 LTS. Le build du site demande de la mémoire : 2 Go ne suffisent pas. |
| **Un nom de domaine** | Adresse de la boutique | Deux adresses : la boutique (`SHOP_DOMAIN`, ex. `boutique.domaine-long-pech.fr` ou le domaine nu) et l'API + admin (`API_DOMAIN`, ex. `api.domaine-long-pech.fr`). |
| **Stripe** (compte du domaine, au nom de l'EARL) | Paiement par carte | Activer le compte (pièces d'identité, IBAN). Clés « live » à la fin. |
| **Un service d'envoi d'e-mails** (SMTP) | Confirmations, alertes, mots de passe | Brevo (français), Mailjet, Postmark… Il faut l'accès SMTP et pouvoir envoyer depuis une adresse **sur le nom de domaine** du site (pas Gmail : indésirables). |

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
   shop logs -f storefront  # le site se construit au démarrage (1 à 3 minutes) : attendre « Ready »
   ```

5. Vérifier : `https://SHOP_DOMAIN/fr` (la boutique), `https://API_DOMAIN/app` (l'admin).

## 5. Webhook Stripe

Dans le tableau de bord Stripe (mode live) : Développeurs → Webhooks → Ajouter un endpoint.

- URL : `https://API_DOMAIN/hooks/payment/stripe_stripe`
- Événements : `payment_intent.succeeded`, `payment_intent.amount_capturable_updated`, `payment_intent.payment_failed`, `payment_intent.canceled`, `payment_intent.processing`, `payment_intent.requires_action`, `payment_intent.partially_funded`.
- Copier le « Signing secret » (`whsec_…`) dans `STRIPE_WEBHOOK_SECRET`, puis `shop up -d backend`.

Sans webhook, une carte qui demande une validation 3D Secure peut laisser la commande en attente.

## 6. Avant d'ouvrir

- [ ] Tout `docs/A_COMPLETER.md` est fourni et reporté (plus aucun encadré « À compléter » sur le site : chercher sur `/mentions-legales`, `/cgv`, `/confidentialite`, `/livraison`, `/visites`, `/domaine`, `/contact`).
- [ ] Les **vrais prix** sont dans l'admin (les prix actuels sont provisoires).
- [ ] Les tarifs de livraison sont confirmés (`wine-carrier/rates.ts` et `storefront/src/lib/util/shipping.ts`, puis `shop up -d --build backend storefront`).
- [ ] Une **vraie commande** avec une vraie carte, petite somme : e-mail de confirmation reçu par le client, alerte reçue par le domaine, commande visible dans « À préparer », paiement « Payée » ; puis remboursement depuis la commande dans l'admin.
- [ ] Mot de passe oublié testé (e-mail reçu).
- [ ] Une demande de visite testée (alerte reçue).
- [ ] Sauvegarde automatique en place (étape 7), et une copie hors du serveur.
- [ ] Les données de test sont supprimées (aucune s'il n'y a eu que la commande réelle remboursée).

## 7. Sauvegardes

`deploy/backup.sh` sauvegarde la base et les images envoyées dans `deploy/backups/` et garde 30 jours. Toutes les nuits :

```bash
crontab -e
# ajouter :
30 3 * * * cd /opt/long-pech && sh deploy/backup.sh >> deploy/backups/backup.log 2>&1
```

Copier aussi `deploy/backups/` **hors du serveur** (stockage objet de l'hébergeur, `rclone`, ou la sauvegarde automatique du VPS proposée par l'hébergeur).

Restaurer une base (boutique arrêtée) :

```bash
shop stop backend storefront
shop exec -T postgres dropdb -U medusa medusa
shop exec -T postgres createdb -U medusa medusa
shop exec -T postgres pg_restore -U medusa -d medusa < deploy/backups/medusa_AAAA-MM-JJ_HHMM.dump
shop up -d backend storefront
```

## 8. Mettre à jour

```bash
cd /opt/long-pech && git pull
shop up -d --build backend storefront
```

Les migrations passent au démarrage du backend ; le site se reconstruit au démarrage du storefront (1 à 3 minutes pendant lesquelles Caddy répond une erreur 502 : faire les mises à jour hors des heures de vente).

## 9. Au quotidien, pour le domaine

- Les commandes arrivent par e-mail (`DOMAIN_EMAIL`) et dans l'admin, page **À préparer** : vins, cartons à utiliser, adresse. « Expédiée » (avec le numéro de suivi) envoie l'e-mail au client ; pour un retrait, « Prête au retrait » puis « Retirée par le client ».
- Rembourser ou annuler : depuis la fiche de la commande dans l'admin (l'annulation envoie un e-mail au client).
- Demandes de visite : page **Demandes de visite** de l'admin.
- Prix, stock, descriptions, photos des bouteilles : fiche produit dans l'admin (bloc « Fiche vin » pour la cuvée et les millésimes). Un prix changé apparaît sur le site en une minute.

## 10. En cas de problème

- `shop ps` : quels services tournent ; `shop logs --tail 200 backend` (ou `storefront`, `caddy`).
- Le site affiche 502 : le storefront se construit encore, ou s'est arrêté (`shop logs storefront`).
- Pas d'e-mails : vérifier `SMTP_*`, l'adresse `EMAIL_FROM` validée chez le service, puis les journaux du backend (chaque échec y est écrit, et l'envoi est retenté 10 fois).
- Paiements bloqués « en attente » : webhook Stripe (étape 5), onglet « Webhooks » de Stripe pour voir les erreurs.

## Répétition générale (avant d'avoir les vrais comptes)

Possible sur n'importe quelle machine avec Docker, avec `SHOP_DOMAIN=shop.localhost`, `API_DOMAIN=api.localhost` (Caddy fait alors un certificat local), les clés Stripe de **test**, `ALLOW_TEST_PAYMENT=true` et le serveur SMTP de test Mailpit (`SMTP_HOST=host.docker.internal`, `SMTP_PORT=1025`, avec `pnpm db:up` lancé). Installer avec `setup-shop.js` **sans** `without-test-payment`. La suite de tests peut tourner dessus (`apps/storefront/e2e/README.md`). Ne jamais laisser `ALLOW_TEST_PAYMENT=true` sur la vraie boutique : le paiement de test accepte une commande sans la faire payer.
