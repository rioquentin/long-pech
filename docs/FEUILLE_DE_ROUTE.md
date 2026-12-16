# Feuille de route vers la mise en ligne

Établie le 2026-12-16 après un audit complet du site et de l'admin. Chaque ligne cochée a été codée, testée et commitée.

Les décisions prises en se mettant à la place du domaine, et à faire valider, sont dans [DECISIONS_A_VALIDER.md](DECISIONS_A_VALIDER.md). Ce qui reste à brancher est dans [MISE_EN_LIGNE.md](MISE_EN_LIGNE.md).

## Constats de l'audit

- La page « Toute la cave » (`/store`) et les pages des gammes (`/collections/…`) sont encore celles du starter, en anglais (« Sort by », « Latest Arrivals »), titre « Store ».
- La page `/contact` est celle du starter, en anglais.
- Les pages 404 et l'écran d'erreur sont en anglais (« Page not found »). `/checkout` sans panier renvoie une 404.
- Les pages « Rattacher une commande » (`/order/…/transfer/…`) sont en anglais, et aucun e-mail ne part quand un client demande à rattacher une commande : la fonction ne marche pas.
- Titre de l'accueil « Medusa Next.js Starter Template », image de partage et favicon du starter.
- **Les confirmations d'âge et des CGV ne sont vérifiées que dans le navigateur** : un appel direct à l'API de Medusa peut passer commande sans elles.
- Aucun e-mail quand le domaine annule une commande.
- Quatre catégories de démo du starter restent en base.
- Une base neuve demande de lancer six scripts dans le bon ordre, à la main.
- Rien n'est prêt pour l'hébergement : pas d'image Docker, secrets par défaut (`supersecret`) acceptés en production, paiement de test toujours proposé.
- Pas de suite de tests rejouable : les parcours ont été testés par des scripts jetables.

## Lots

1. [ ] Confirmations d'âge et de CGV exigées par le backend à la validation du panier.
2. [ ] La cave (`/store`) et les pages de gamme, en carte des vins avec filtre par couleur.
3. [ ] Page Contact.
4. [ ] 404, erreur, checkout sans panier, rattachement de commande (pages + e-mail).
5. [ ] Titres, descriptions, image de partage, favicon, sitemap.
6. [ ] E-mail d'annulation de commande.
7. [ ] Installation d'une base neuve en une commande, vérifiée sur une base vide.
8. [ ] Production : refus des secrets par défaut, paiement de test retiré, webhook Stripe, CORS.
9. [ ] Hébergement : images Docker, `docker-compose` de production avec HTTPS, guide `MISE_EN_LIGNE.md`.
10. [ ] Suite de tests de bout en bout rejouable (`pnpm test:e2e`) : achat livré, achat retiré, compte, mot de passe, visites, limites, admin.
11. [ ] Relecture mobile (375 px) des pages touchées.
12. [ ] Documents : décisions à valider, mise en ligne, À compléter, CLAUDE.md.

## Hors de portée sans le domaine ou sans comptes

- Vraies clés Stripe (test puis live), service d'envoi d'e-mails, hébergeur, nom de domaine : à créer par Quentin ou le domaine, puis à brancher (voir `MISE_EN_LIGNE.md`).
- Contenus « À compléter » (mentions légales, médiateur, tarifs, horaires…) : `A_COMPLETER.md`.
- Photos des bouteilles et du domaine.
