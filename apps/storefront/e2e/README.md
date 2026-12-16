# Tests de bout en bout

Parcours testés : accueil sans écran d'âge, cave et filtres, prix par carton, 404, commande livrée et commande retirée (avec e-mails), Corse refusée, checkout vide, refus d'une commande sans confirmations par l'API, compte (inscription, mot de passe oublié, lien à usage unique, connexion), demande de visite, préparation et expédition depuis l'admin (avec e-mail). Le parcours d'achat est aussi joué sur téléphone (projet `mobile`).

## Lancer

Toute la boutique doit tourner : `pnpm db:up` puis `pnpm dev` à la racine. Les e-mails sont lus dans Mailpit (http://localhost:8025). Puis, depuis `apps/storefront` :

```bash
pnpm test:e2e          # tous les tests
pnpm test:e2e --ui     # en mode visuel
```

Le paiement utilisé est le **paiement test** de Medusa (sans débit), actif en développement. Le paiement Stripe se teste à la main (voir `docs/MISE_EN_LIGNE.md`).

## Données

Chaque test crée ses clients et commandes avec une adresse en `@long-pech.test`. Pour les effacer (depuis `apps/backend`) : `pnpm test:clean`.

## Ailleurs qu'en local

Variables : `E2E_STORE_URL`, `E2E_API_URL`, `E2E_MAILPIT_URL`, `E2E_PUBLISHABLE_KEY`, `E2E_ADMIN_EMAIL`, `E2E_ADMIN_PASSWORD`, `E2E_DOMAIN_EMAIL`, `E2E_IGNORE_HTTPS_ERRORS=true` (certificat local). **Jamais sur la boutique en ligne** : les tests passent de vraies commandes.
