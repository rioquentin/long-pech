# CLAUDE.md — Boutique du Domaine de Long-Pech

Boutique e-commerce du Domaine de Long-Pech (Lisle-sur-Tarn, AOP Gaillac). Le domaine ne vend aujourd'hui que par téléphone. Cible : **France uniquement**.

Les conventions Medusa (où placer quoi, commandes détaillées, zones interdites) sont dans [AGENTS.md](./AGENTS.md), généré par Medusa : le lire aussi. En cas de conflit, ce fichier-ci l'emporte.

## Règles de travail

- **Faire ce qui est demandé, rien de plus.** Pas de fonctionnalité bonus, pas de refacto non demandé. Une amélioration utile se propose en une ligne à la fin, sans la coder.
- **Demande floue ou vrai choix** (archi, UX, modèle de données) : poser la question ou proposer 2-3 options courtes avant de coder. Si c'est clair, foncer.
- **Architecture propre, patterns Medusa v2** : modules, workflows, routes API, subscribers, links. Pas de hacks. La logique métier va dans les workflows, pas dans les routes.
- **TypeScript strict, pas de `any`.** `strict: true` dans les deux apps.
- **Après chaque feature** : vérifier que ça build et que ça tourne, résumé court (ce qui est fait + fichiers touchés), puis un commit dédié avec un message clair.
- **Mettre à jour ce fichier** à chaque décision importante (archi, modèle de données, conventions). Voir « Décisions ».
- Réponses en **français** ; code, commentaires et commits en **anglais**.
- Formater (Prettier) uniquement les fichiers qu'on a modifiés, jamais un dossier entier : le starter n'est pas formaté de la même façon et ses fichiers se retrouveraient dans le diff.
- Commandes longues ou susceptibles de bloquer (Docker, migrations, installs, builds) : toujours avec `timeout` ou en arrière-plan.

## Stack

| Couche | Choix |
| --- | --- |
| Backend + admin | Medusa v2 (2.23.1), TypeScript, `apps/backend` |
| Storefront | Starter Next.js officiel de Medusa (Next 16, App Router, Tailwind), `apps/storefront` |
| Base de données | PostgreSQL 17 (Docker Compose) |
| Redis | Redis 7 (Docker Compose) : event bus, workflow engine, locking |
| Paiement | Stripe (mode test), provider `pp_stripe_stripe`, chargé seulement si `STRIPE_API_KEY` est défini |
| Monorepo | pnpm 11 workspaces + Turborepo |

Node ≥ 22.23 requis (testé avec Node 24).

## Structure

```text
.
├── docker-compose.yml        # Postgres (5432) + Redis (6379)
├── package.json              # scripts racine (turbo)
├── pnpm-workspace.yaml       # workspaces, overrides, builds autorisés
├── apps/
│   ├── backend/              # Medusa (@dtc/backend)
│   │   ├── medusa-config.ts  # DB, Redis, modules, Stripe
│   │   ├── .env              # local, non versionné (modèle : .env.template)
│   │   └── src/              # api/, workflows/, modules/, subscribers/, links/, jobs/, admin/, scripts/
│   └── storefront/           # Next.js (@dtc/storefront)
│       ├── .env.local        # local, non versionné
│       └── src/              # app/, lib/data/ (appels Medusa), modules/ (UI par feature)
└── CLAUDE.md / AGENTS.md
```

## Commandes

Depuis la racine du repo.

```bash
pnpm install                 # dépendances
pnpm db:up                   # démarre Postgres + Redis (Docker Desktop doit tourner)
pnpm backend:dev             # backend sur http://localhost:9000, admin sur http://localhost:9000/app
pnpm storefront:dev          # storefront sur http://localhost:8000 (le backend doit tourner)
pnpm dev                     # les deux à la fois
pnpm build                   # build des deux apps
pnpm lint                    # lint des deux apps
pnpm db:down                 # arrête Postgres + Redis (les données restent dans les volumes)
```

Base de données (depuis `apps/backend`) :

```bash
pnpm exec medusa db:migrate                 # migrations + scripts de données initiales
pnpm exec medusa db:generate <module>       # migration d'un module custom
pnpm exec medusa user -e <email> -p <mdp>   # créer un admin
pnpm exec tsc --noEmit                      # typecheck strict
```

Installation sur une nouvelle machine : `pnpm install`, `pnpm db:up`, copier `apps/backend/.env.template` en `.env`, `pnpm exec medusa db:migrate` dans `apps/backend`, créer un admin, copier `apps/storefront/.env.template` en `.env.local` et y mettre la clé publishable (table `api_key`, ou admin > Settings > Publishable API Keys) dans `NEXT_PUBLIC_MEDUSA_PUBLISHABLE_KEY`.

Compte admin local : `admin@long-pech.test`, mot de passe dans `apps/backend/.env` (`ADMIN_DEV_PASSWORD`).

## Contexte métier (à garder en tête, pas encore implémenté)

- **Produits** : une cuvée = un produit ; variantes = millésime × format (75 cl, magnum…). Infos à prévoir : appellation, cépages, degré, accords mets-vins, température de service, notes de dégustation.
- **Vente par carton** : unité, 3, 6 ou 12, avec d'éventuels prix dégressifs.
- **Expédition** : transporteur spécialisé vin, facturé au format de carton et au poids ; calcul de la combinaison de cartons optimale par panier. Retrait au domaine possible.
- **Légal (France)** : vente interdite aux mineurs (vérification d'âge à l'entrée + confirmation au checkout), loi Evin (pas d'association du vin à la fête ou à la réussite sociale), mention « L'abus d'alcool est dangereux pour la santé, à consommer avec modération », mentions légales, CGV, droit de rétractation, RGPD.
- **Admin simple pour le domaine** : notification mail à chaque commande, vue claire de ce qu'il faut préparer.
- **Design** : ultra clean avec un effet « waouh », travaillé feature par feature.

## Décisions

- **2026-11-28 — Repartir de zéro.** L'ancien site vitrine (Next.js 16, contenu JSON, direction visuelle « L'Envol ») est archivé sur la branche `archive/vitrine-v1` et le tag `vitrine-v1`. On peut y puiser (textes, `TODO_CLIENT.md`, `docs/CONFORMITE.md`, `DESIGN.md`) mais rien n'en est repris d'office. Son `docs/ECOMMERCE_V2.md` recommandait Shopify : décision remplacée par Medusa.
- **2026-11-28 — Layout monorepo officiel Medusa** (`apps/backend` + `apps/storefront`, pnpm + Turborepo), placé à la racine du repo.
- **2026-11-28 — Redis pour l'infra Medusa** : event bus, workflow engine et locking passent par Redis (comme en production), pas par les modules in-memory.
- **2026-11-28 — Postgres `max_connections=300`** : Medusa ouvre un pool par module, la limite par défaut (100) fait échouer les migrations.
- **2026-11-28 — Région par défaut du storefront : `fr`.**
- **2026-11-29 — Marché unique : la France, en euros, prix TTC.** Script idempotent `pnpm exec medusa exec ./src/scripts/setup-france-region.ts` (depuis `apps/backend`) : la région du starter devient « France » (seul pays : France), la boutique n'a plus que l'euro, les prix sont **saisis et affichés TTC** (préférence de prix sur l'euro et sur la région), TVA française à 20 % (taux du vin) sur la région fiscale `fr`. À relancer sur une base neuve, après les scripts du catalogue. Les régions fiscales des autres pays du starter et la zone de livraison « Europe » restent en place, sans effet ; la zone sera revue avec la livraison.
  - Totaux affichés en conséquence (`common/components/cart-totals`, récapitulatif de commande, aperçu du panier) : vins (TTC, avant remise), remise, livraison, « Total TTC », puis « dont TVA ».
- **2026-11-28 — Direction artistique.** Base éditoriale (grande serif, espace, photos plein cadre, mise en page asymétrique) + terroir comme signature (courbes de niveau, parcelles, données de la vigne) + touche de matière (grain papier, détails d'étiquette) dosée comme une épice. Le « waouh » vient d'animations maîtrisées (scroll narratif, transitions), pas de gadgets. Visuels compatibles loi Evin : vigne, mains, cave, sol ; jamais la fête.
- **2026-11-28 — Navbar desktop « bandeau éditorial + ligne de crête »** (`src/modules/layout/components/desktop-nav`, à partir de `lg`). Liens à gauche en petites capitales, nom du domaine au centre en serif avec la ligne *Lisle-sur-Tarn · AOP Gaillac · 43°53′ N 1°45′ E*, Rechercher / Compte / Panier (n) à droite. La bordure basse est le **vrai profil de la crête du Long Pech** (`ridge-line/`), avec un repère brique qui glisse vers l'élément survolé ou focalisé et repose sous le nom (position du domaine). Au scroll : masquée en descendant (la crête se « dé-dessine », puis la barre glisse), réapparaît entière en remontant (liens, nom et coordonnées, recherche, compte, panier) sur un fond crème translucide, opaque en haut de page. Respecte `prefers-reduced-motion`. Sur mobile, la nav du starter reste en place en attendant la nav mobile.
  - Le profil vient de l'API altimétrie IGN (RGE ALTI) le long de l'axe sud-ouest → nord-est de la crête : `node scripts/build-ridge-profile.mjs` (depuis `apps/storefront`) régénère `ridge-line/ridge-profile.ts`. Coordonnées du domaine : 1.752598, 43.894592 (géocodeur IGN).
  - Les liens « Le domaine » (`/domaine`) et « Visites » (`/visites`) pointent vers des pages qui n'existent pas encore (404).
- **2026-11-28 — Hero de l'accueil « la fenêtre sur le coteau »** (`src/modules/home/components/hero`). Desktop : titre éditorial à gauche ; à droite, la photo est un **tirage déchiré à la main, posé légèrement de travers sur la page** (âme blanche du papier visible de façon irrégulière autour de l'image, ombre portée sur le crème ; géométrie procédurale et déterministe dans `torn-edge.ts` : longues courbes cassées en facettes, fibres fines seulement sur le bord extérieur, coins arrondis irréguliers, pas de micro-dents). Au scroll (section de 240vh, scène collante), le tirage se redresse et grandit jusqu'à sortir de l'écran, le texte s'efface et une phrase de clôture apparaît sur la photo. En fin de hero, la section suivante remonte sur la photo comme un **horizon** dont le bord suit la crête du Long Pech, lissée (`window-clip.ts`). Le hero remonte sous la navbar (`lg:-mt-[76px]`, crème sur crème). Desktop avec `prefers-reduced-motion` : tirage fixe, sans ouverture. Mobile : photo rectangulaire puis texte, sans déchirure pour l'instant. Textes provisoires dans `hero/index.tsx` (le titre est la signature de l'ancien site).
  - **Volée d'hirondelles** (`hero/swallow-flock.tsx`) : 9 silhouettes noires (l'hirondelle en vol de Nicolas Robert, Vélins du Muséum, passée en `brightness(0)`) qui montent dans la marge gauche à hauteur du titre, petites en bas et plus grandes en haut, directions variées, espacements irréguliers. Parallaxe au scroll (chacune monte à sa vitesse) et fondu avec le texte. Affichée seulement à partir de 1680 px de large (sinon la marge est trop étroite). Aucune hirondelle sur la photo. Crédit obligatoire (CC BY-SA de la numérisation) : `public/images/hero/CREDITS.md`.
  - **Cachet « AOP Gaillac »** (`hero/aop-stamp.tsx`) : tampon rond à l'encre brique (double anneau, « Appellation d'origine protégée · Gaillac » en cercle, « AOP » au centre, encre légèrement irrégulière par filtre SVG), posé de travers à cheval sur le coin bas-droit du tirage (toujours dans l'écran), en `mix-blend-multiply`. Il s'imprime avec une petite pression au chargement et s'efface au scroll avec le texte. Desktop seulement.
  - **Règle : une seule crête visible à l'écran à la fois.** C'est une signature, pas un motif répété. Ne pas découper une forme droite avec la crête sur un seul côté. À grande taille, lisser le profil (sinon ses petites bosses font des vaguelettes).
  - **Mouvements réduits** : toujours `useReducedMotion` de `@lib/hooks/use-reduced-motion`, jamais celui de `motion/react` (il lit la préférence dès le premier rendu client et provoque une erreur d'hydratation quand elle est active). Le premier rendu suppose les animations actives, puis la préférence s'applique : un composant ne doit donc pas « retirer » un style animé (`style={undefined}`) mais passer la valeur finale (`pathLength: 1`, `opacity: 1`).
  - Convention d'animation : les effets **liés au scroll** simples passent par Motion (`useScroll` + `useTransform`, mises à jour directes du style via ref pour les `clip-path`) ; GSAP reste pour les timelines complexes (SplitText, Flip, pin multi-étapes).
  - Photos provisoires (Unsplash) dans `public/images/hero`, crédits dans `CREDITS.md`, en WebP (l'optimisation d'images Next est désactivée dans le starter : `images.unoptimized`). Planche de candidates : `docs/references/planche-vignes.jpg`.
- **2026-11-28 — Modèle produit vin (option A, deux niveaux)** : module Medusa `wine` (`apps/backend/src/modules/wine`).
  - Natif Medusa, non dupliqué : **produit = cuvée** (nom, description, photos, statut) ; **options `Millésime` et `Format`**, **variante = millésime × format** (prix, stock, SKU, poids natifs). Titres d'options et formats dans `modules/wine/constants.ts` (`WINE_OPTION_TITLES`, `BOTTLE_FORMATS` : 37,5 cl, 75 cl, Magnum 150 cl, avec volume et équivalent bouteille pour les cartons).
  - `Cuvee` (lien 1-1 avec le produit, supprimée avec lui) : `color` (red, rose, white_dry, white_sweet, sparkling), `appellation`, `mention`, `serving_temperature_min/max`, `food_pairings[]`, `grapes` (`CuveeGrape` : `variety`, `percentage`, `rank`).
  - `Vintage` (appartient à la cuvée, année unique par cuvée) : `year`, `abv`, `tasting_eye/nose/palate`, `cellaring_until`. Lien variante → millésime (un millésime partagé par tous les formats).
  - Workflows (`src/workflows/wine`) : `upsertProductCuveeWorkflow` (le mélange de cépages est remplacé en entier), `create/update/deleteProductVintageWorkflow`, `setVariantVintageWorkflow`. Chaque étape a sa compensation ; les contrôles d'appartenance (millésime ou variante d'un autre produit) sont dans `validateProductWineStep`, jamais dans un `transform()` (règle lint Medusa).
  - API admin (zod, messages en français) : `GET/POST /admin/products/:id/cuvee`, `POST /admin/products/:id/cuvee/vintages`, `POST/DELETE /admin/products/:id/cuvee/vintages/:vintage_id`, `POST /admin/products/:id/variants/:variant_id/vintage` (`{ vintage_id | null }`). Toutes renvoient `AdminProductWineResponse` (`modules/wine/types/http.ts`).
  - API boutique : `GET /store/products(/:id)?fields=*cuvee,*cuvee.grapes,*cuvee.vintages,*variants.vintage`. Ces routes valident `fields` avant les middlewares de l'application : `addRequestedWineFields` (`src/api/middlewares.ts`) rajoute ensuite les seules relations vin demandées.
  - Admin : widget « Fiche vin » sur la fiche produit (`src/admin/widgets/product-wine.tsx`) pour saisir la cuvée, les millésimes et le millésime de chaque variante.
  - Données de test : `pnpm exec medusa exec ./src/scripts/seed-test-wine.ts` (depuis `apps/backend`) crée « Cuvée de test » (handle `cuvee-de-test`), données fictives à supprimer avant la mise en ligne.
  - Pour plus tard, hors de ce chantier : cartons et port, prix dégressifs (natifs Medusa : prix par quantité minimum), distinctions.
- **2026-11-28 — Catalogue : les 13 vraies cuvées importées** depuis l'ancien site (`apps/backend/src/scripts/data/archive-cuvees.json`, extrait de `content/fr/wines.json` du tag `vitrine-v1`). Une **collection Medusa par gamme** (Les Cuvées, L'Envol des Hirondelles, Les Signatures, Les Bulles ; accroche, texte et ordre dans `metadata`). Un produit par cuvée, une variante (millésime × format), EAN de l'archive. **Pas de prix** (absents de l'archive) ni de photos de bouteilles. Médailles, vinification, élevage, âge des vignes et sucres résiduels de l'archive ne sont pas encore dans le modèle. Le catalogue de démo du starter et la cuvée de test sont supprimés.
  - Scripts (depuis `apps/backend`) : `pnpm exec medusa exec ./src/scripts/remove-demo-catalog.ts` puis `pnpm exec medusa exec ./src/scripts/import-archive-cuvees.ts` (idempotent). Sur une base neuve, `db:migrate` recrée le catalogue de démo du starter : relancer ces deux scripts.
  - Appellation facultative (Miss Pink n'en a pas dans l'archive) ; format 50 cl ajouté (Mon Occimore). Pour les effervescents, la sucrosité (brut, demi-sec) est dans `mention`.
- **2026-11-28 — Section « Les cuvées » de l'accueil : la carte des vins** (`src/modules/home/components/cuvees`, données `src/lib/data/cuvees.ts`), après le terroir, fond `craie` + grain. Les gammes en chapitres (titre, accroche en italique brique, texte, filet épais), chaque cuvée en ligne de carte : pastille de couleur (toujours doublée de son libellé), nom en serif, points de conduite, millésime, prix ou « Prix à venir », puis couleur · cépages · appellation en petites capitales. Au survol ou au focus, la ligne s'ouvre sur la note de dégustation (nez) et le degré. Une cuvée nommée d'après sa gamme n'affiche que ce qui la distingue (« Sauvignon » sous « L'Envol des Hirondelles »). Bouton « Toute la cave » et mention sanitaire en bas. Remplace le rail de produits du starter sur l'accueil.
- **2026-11-29 — Compte client aux couleurs du site, en français** (`src/modules/account`, détail de commande dans `src/modules/order`).
  - Visiteur : « Bienvenue. », « Se connecter » et « Créer un compte » côte à côte (empilés sur mobile, identifiants de champs distincts). L'inscription rappelle les 18 ans, les CGV et la confidentialité. Erreurs de Medusa traduites (`lib/util/account-errors.ts`).
  - Connecté : menu à gauche (« Bonjour … », Vue d'ensemble, Profil, Adresses, Commandes, Se déconnecter), en-tête commun (`account/components/page-header`). Vue d'ensemble : profil complété, adresses, dernières commandes. Profil : lignes « Modifier » (`account-info`). Adresses : carte « Nouvelle adresse » et fenêtre d'ajout. Commandes : liste, « Rattacher une commande ». Détail de commande et statuts en français. Bloc « Une question ? » avec les coordonnées du domaine en bas de chaque page.
  - Briques communes restylées, **partagées avec le checkout** : champ (`common/components/input` : libellé en petites capitales au-dessus, champ carré), liste déroulante (`native-select`), fenêtre (`modal`), bouton du site (`common/components/site-button`), bouton d'envoi et message d'erreur (`checkout/components/submit-button`, `error-message`).
- **2026-11-29 — Recherche aux couleurs du site.** Panneau de la navbar (`layout/components/search`) : volet à droite fond `craie`, « Rechercher » / « Fermer », grand champ en serif souligné, résultats affichés comme les lignes de la carte des vins (`WineLine`, données des cuvées chargées une fois à l'ouverture), messages en italique. Page `/search` : même champ, « n cuvées », résultats en lignes de carte, lien vers la cave si rien ne correspond. L'index de recherche couvre le titre, la description et les options (millésime, format), pas les cépages ni la couleur.
- **2026-11-29 — Panier aux couleurs du site** (`src/modules/cart`, aperçu dans `layout/components/cart-dropdown`). Page `/cart` : « n bouteilles », lignes de vins (`cart/components/wine-line` : pastille de couleur de la cuvée, nom, millésime · format · prix à la bouteille, quantité − n +, total, « Retirer »), « Continuer vos achats », récapitulatif collant (`common/components/cart-totals`, en français, partagé avec le checkout et la confirmation de commande), code promo discret (`cart/components/promo-code`), « Passer commande », mention sanitaire. Panier vide : « Votre panier est vide. » + « Découvrir les vins ». Aperçu de la navbar : même style (nom, millésime · format · × quantité, prix, « Retirer », sous-total, « Voir le panier »).
  - **Cache du storefront** : les données produit sont lues en `force-cache` ; un prix changé dans l'admin n'apparaît pas tant que le serveur de dev n'est pas redémarré et `apps/storefront/.next/dev/cache/fetch-cache` vidé. À traiter avec la feature des prix (revalidation).
- **2026-11-29 — Page « Visites » et demandes de visite.**
  - Storefront (`/visites`, `src/modules/visits`) : les trois formules (Dégustation au caveau, Pass Vigneron, Visite de groupe) en cartes, chacune avec « Demander une date » (descend au formulaire, formule présélectionnée), « Appeler » (`tel:`) et « Écrire » (`mailto:` prérempli). Formulaire : formule, nom, e-mail, téléphone et date (facultatifs), nombre de personnes, message ; validation en français côté client, champ piège anti-robots `website`. Envoi par l'action serveur `sendVisitRequest` (`src/lib/data/visits.ts`). Puis « À savoir » et « Venir au domaine ».
  - Backend : module `visit` (`VisitRequest` : `formula` tasting | pass_vigneron | group, `name`, `email`, `phone`, `preferred_date` AAAA-MM-JJ, `party_size`, `message`, `status` new | confirmed | declined). Workflows `createVisitRequestWorkflow` (émet `visit_request.created`) et `updateVisitRequestStatusWorkflow`. Routes `POST /store/visit-requests` (zod, messages en français, groupe de 6 à 20, date à venir ; un champ piège rempli renvoie 201 sans rien enregistrer), `GET /admin/visit-requests`, `POST /admin/visit-requests/:id` (`{ status }`).
  - Notifications : module Notification configuré avec le fournisseur local sur les canaux `feed` et `email`. Chaque demande crée une notification dans la cloche de l'admin et un e-mail vers `VISIT_REQUESTS_EMAIL` (`.env`), **seulement journalisé** tant qu'aucun service d'envoi n'est choisi (à remplacer par un vrai fournisseur sur le canal `email`).
  - Admin : page « Demandes de visite » (`src/admin/routes/visites/page.tsx`) avec la liste, le compteur « à traiter » et les boutons Confirmée / Refusée / Remettre à traiter.
  - Formatage du backend : `prettier --no-semi` sur les fichiers touchés (le code backend existant n'a pas de points-virgules).
- **2026-11-29 — Page « Le domaine »** (`/domaine`, `src/app/[countryCode]/(main)/domaine`, textes dans `src/modules/domain/content.ts`). Titre « La longue colline. », puis un récit en cinq chapitres numérotés (I à V), avec un sommaire collant à gauche qui marque le chapitre lu (`domain/components/chapter-nav.tsx`) : I La colline, avec la **coupe de la colline** (`domain/components/hill-section`) ; II La famille (la frise de l'accueil, extraite dans `home/components/family/family-register.tsx`, plus Sandra et l'équipe) ; III À la vigne et au chai (liens vers Jean-Gabriel et Mon Occimore) ; IV Au fil des saisons ; V L'engagement (HVE niveau 3). Fin de page : « La colline se visite. » vers `/#venir` (ancre posée sur la section « Venir au domaine ») et la cave.
  - Coupe : vrai profil IGN RGE ALTI du Tarn (103 m) jusqu'au chai sur la crête (234 m) et un peu au-delà, 8,5 km, hauteurs exagérées 12 fois ; vignes dessinées sur les coteaux, chai en brique sur la crête, sol argile et calcaire schématique. Le trait du relief se dessine à l'entrée dans l'écran. Sur mobile, la coupe garde 720 px de large et défile de côté. Données : `node scripts/build-hill-section.mjs` (depuis `apps/storefront`) régénère `hill-section/section-data.ts`.
  - L'équipe et la certification HVE sont à confirmer par le domaine (`docs/A_COMPLETER.md`).
- **2026-11-29 — Pages légales en français** : `/mentions-legales`, `/cgv` (13 articles + formulaire type de rétractation), `/confidentialite` (données, durées, destinataires, table des cookies réels de la boutique), `/livraison`. Gabarit commun `src/modules/legal/components/legal-page.tsx` (titre, version, sommaire collant, sections, mention sanitaire). Les adresses anglaises du starter (`/terms`, `/privacy`, `/shipping`, `/returns`) sont supprimées et redirigées en 308 (`next.config.js`) ; sitemap, `llms.txt`, UCP, export Markdown des fiches et liens de l'inscription pointent vers les nouvelles.
  - Les informations manquantes s'affichent dans un encadré « À compléter : … » (`<ToComplete>`) et sont listées dans `docs/A_COMPLETER.md` : à fournir par le domaine avant la mise en ligne.
  - Textes rédigés par le développement à partir de l'ancien site et du Code de la consommation : à faire relire par le domaine, idéalement par un juriste. Pas de lien vers la plateforme européenne de règlement en ligne des litiges (fermée en juillet 2025).
- **2026-11-29 — Pied de page du domaine** (`src/modules/layout/templates/footer`), remplace celui du starter. Fond `encre`, texte `craie`. À gauche : hirondelle claire, nom du domaine, signature (« Une vigneronne, une longue colline, tous les gaillacs. »), adresse, téléphones, e-mail. À droite, trois colonnes : Les vins (Toute la cave + les gammes, triées par `metadata.rank`), Le domaine (`/domaine`, `/visites`, `/contact`), Informations (`/livraison`, `/cgv#retractation`, `/cgv`, `/confidentialite`, `/mentions-legales`). En bas : mention sanitaire, « La vente d'alcool est interdite aux mineurs », © EARL Bastide.
  - Coordonnées, signature et raison sociale partagées dans `src/lib/domain.ts` (accueil et pied de page).
- **2026-11-29 — Section « Venir au domaine » de l'accueil** (`src/modules/home/components/visit`), dernière section avant le pied de page, fond `calcaire` + grain. À gauche : « Entre Albi, Montauban et Toulouse. », les distances par la route (Albi 39 km · 40 min, Montauban 41 km · 48 min, Toulouse 58 km · 58 min), l'adresse, les deux téléphones et l'e-mail (liens `tel:` et `mailto:`), boutons « Itinéraire » (Google Maps vers les coordonnées du domaine, nouvel onglet) et « Appeler ». À droite : **carte d'accès dessinée** avec le vrai tracé du Tarn et de la Garonne, les trois villes reliées au domaine en pointillés (droits, chiffres par la route), Gaillac et Lisle-sur-Tarn. En bas : « Dégustation au caveau » et « Retrait au domaine ».
  - Données : `node scripts/build-visit-map.mjs` (depuis `apps/storefront`) régénère `visit/map-data.ts` à partir du cache `scripts/data/visit-map.json` (`--refresh` pour redemander à l'IGN : rivières BD TOPO en WFS, trajets par le service d'itinéraire, le plus rapide en voiture).
  - L'ancien site disait « à 40 km environ de Toulouse » : faux (58 km par la route), d'où le nouveau titre.
  - Coordonnées dans `visit/content.ts` (reprises de l'ancien site). Horaires du caveau à fournir : la section dit d'appeler avant de venir. Le retrait au domaine est annoncé « proposé au moment de la commande » : à brancher avec la feature livraison.
- **2026-11-29 — Section « Une colline, quatre générations » de l'accueil** (`src/modules/home/components/family`), après les cépages, fond `craie` + grain. À gauche : titre, intro, puis « Sous le signe des hirondelles » (le chai, ancienne bergerie, avec une petite hirondelle noire, la même que dans la volée du hero). À droite : la frise de la famille comme un registre (1930 Victor Maurel, Marius, 1989 Colette et Christian, 2005 Mathieu, 2008 La Boussole, aujourd'hui Sandra), dont le trait vertical s'encre au scroll (plein d'emblée avec mouvements réduits) ; liens « La cuvée → » vers Mathieu et La Boussole. En bas, « Les prénoms sur les étiquettes » : Mathieu, Michaël, Raphaël, Jean-Gabriel en petites étiquettes (double filet, comme l'étiquette de la bouteille dessinée) qui mènent à leur cuvée.
  - Textes repris de l'ancien site (`family/content.ts`), à faire relire par Sandra. L'année de la reprise par Marius manque : affichée « Ensuite ». Les liens ne s'affichent que pour les cuvées présentes au catalogue.
- **2026-11-29 — Section « Les cépages d'ici » de l'accueil** (`src/modules/home/components/grapes`), après la carte des vins, fond `calcaire` + grain. Titre « Braucol, duras, mauzac, loin-de-l'œil. Des noms d'ici. », puis les cépages autochtones comme des spécimens d'herbier : la **grappe détourée d'une vraie planche** de l'*Ampélographie* de Viala et Vermorel (lithographies de Jules Troncy, domaine public, `public/images/grapes`, crédits dans `CREDITS.md`, détourage par `scripts/cutout-grapes.py`), qui monte en fondu à l'entrée dans l'écran (statique avec `prefers-reduced-motion`), puis une étiquette : couleur, nom, autre nom en italique brique, description, « Dans nos cuvées » avec les liens. Le prunelard (pas de planche) et « Et aussi » (les autres cépages du catalogue : syrah, merlot, sauvignon, colombard, gamay) sur une seconde ligne.
  - Textes des cépages repris de l'ancien site, en contenu statique (`grapes/content.ts`) : ce n'est pas une donnée Medusa. Les cuvées de chaque cépage sont **calculées depuis les assemblages du catalogue** (nom exact du cépage dans `CuveeGrape.variety`), pas listées à la main.
- **2026-11-28 — Fiche produit « fiche de dégustation »** (`src/modules/products/templates/wine-product`, données `getWineProduct` dans `src/lib/data/cuvees.ts`). Utilisée pour tout produit lié à une cuvée ; sinon le template du starter reste. Desktop : à gauche la bouteille sur fond `calcaire` (collante), à droite fil d'Ariane, nom, accroche de la gamme, couleur · appellation, histoire (description produit), bloc d'achat, puis sections Dégustation (œil, nez, bouche, degré, garde : elles suivent le millésime choisi dans le bloc d'achat, via `selection.tsx`), Cépages (barre de proportions quand tous les pourcentages d'un assemblage sont connus), Au service (température, accords). En bas, « Dans la même gamme » en lignes de carte des vins.
  - **Bouteille dessinée** (`bottle.tsx`, SVG, forme bourguignonne) en attendant les photos : verre et capsule selon la couleur (verre foncé pour rouges et bulles, clair pour rosés et blancs), étiquette crème avec le nom (sur deux lignes s'il est long), le millésime choisi dans le bloc d'achat (`selected-bottle.tsx`) et l'appellation.
  - **Bloc d'achat** (`purchase.tsx`) : millésime et format en boutons, prix à la bouteille (« Prix à venir » sans prix, bouton « Bientôt en vente » désactivé), quantité en bouteilles (1 à 60), ajout au panier ; marche aussi sans JavaScript (formulaire vers `/cart/add`). Les cartons viendront avec leur propre feature. Mention sanitaire et « Vente interdite aux mineurs » sous le bloc.
  - Helpers vin partagés (couleurs, degré, nom dans la gamme, température) : `src/lib/util/wine.ts`.
- **2026-11-28 — Captures pleine résolution** : `node scripts/capture.mjs <dossier> [chemin] [sélecteur] [largeur] [hauteur]` (Playwright, Chromium installé, mouvements réduits). Sous Git Bash, préfixer par `MSYS_NO_PATHCONV=1` pour que `/fr` ne soit pas converti en chemin Windows.
- **2026-11-28 — Section « Le terroir » de l'accueil** (`src/modules/home/components/terroir`), juste après le hero, fond `calcaire` + grain (l'horizon du hero est de la même couleur, raccord sans couture). Texte à gauche (titre, accroche, trois repères chiffrés), à droite la **carte en courbes de niveau du coteau** (vraies données IGN RGE ALTI, une courbe tous les 5 m, courbes maîtresses tous les 25 m), qui se dessine au scroll de la vallée vers la crête, puis le repère « Le domaine · 241 m » apparaît. Bords de la carte fondus, hauteur limitée à 80 % de l'écran. Statique avec `prefers-reduced-motion`.
  - Données : `node scripts/build-terroir-contours.mjs` (depuis `apps/storefront`) régénère `terroir/contours.ts` à partir de la grille en cache `scripts/data/terroir-grid.json` (`--refresh` pour la redemander à l'IGN). Lissage, suréchantillonnage, segments de bord retirés, simplification Douglas-Peucker (≈ 33 Ko).
  - Seuls des faits mesurés sont affichés (altitude du domaine, dénivelé jusqu'au point le plus bas, côté Tarn). Sols, cépages, surface : à fournir par le domaine.
- **2026-11-28 — Grain de papier sur le crème** : utilitaire `bg-grain` (`src/styles/globals.css`), un bruit SVG en tuile de 220 px, fines fibres couleur encre. Dosé pour ne pas changer la teinte (écart moyen < 1 niveau sur `craie`). S'utilise avec une couleur de fond : `bg-craie bg-grain`. Appliqué à la scène du hero (le calque collant, pour que le grain ne glisse pas sous le contenu épinglé) et à la navbar desktop.
- **2026-11-28 — Tokens provisoires** dans `src/styles/globals.css` (`@theme inline`) : couleurs `calcaire`, `craie`, `encre`, `encre-2`, `brique`, `pierre` et polices `font-display` (Source Serif 4) / `font-text` (Manrope), repris de « L'Envol » (tag `vitrine-v1`). Polices auto-hébergées dans `src/fonts` via `src/lib/fonts.ts`. À confirmer ou remplacer par le `DESIGN.md`. Ils ne s'appliquent qu'aux composants qui les utilisent (le reste du starter garde le preset Medusa).
- **2026-11-28 — Boîte à outils installée dans le storefront.**
  - Tailwind 4 via `@tailwindcss/postcss` ; le preset Medusa reste chargé par `@config '../../tailwind.config.js'` dans `src/styles/globals.css` jusqu'à ce que nos tokens le remplacent (puis supprimer `tailwind.config.js`, `@medusajs/ui-preset` et `tailwindcss-radix`).
  - shadcn/ui initialisé sur Base UI (`components.json`, style `base-nova`, couleur `neutral` à remplacer par nos tokens). Composants dans `src/components/ui` (`pnpm dlx shadcn@latest add <nom>` depuis `apps/storefront`), alias `@/*` → `src/*`. `cn()` dans `src/lib/utils.ts` (clsx + tailwind-merge).
  - Pas de police Google : la police Geist proposée par shadcn a été retirée ; nos polices viendront de `next/font/local`.
  - `better-sqlite3` (tiré par mapshaper pour GeoPackage) est explicitement non compilé dans `pnpm-workspace.yaml`.
  - Navigateur Playwright (Chromium) installé ; sur une autre machine : `pnpm exec playwright install chromium` dans `apps/storefront`.
- **2026-11-28 — Boîte à outils front validée** :
  - Tailwind 4 (tokens via `@theme`) ; Medusa UI (`@medusajs/ui-preset`, Tailwind 3) remplacé progressivement par nos composants. La logique du starter (`src/lib/data/`, panier, checkout) est conservée.
  - Composants : shadcn/ui sur **Base UI** (code copié dans le repo, entièrement restylé), Embla Carousel, Lucide, Sonner. Polices via `next/font/local`, classes via `clsx` + `tailwind-merge`.
  - Animations : **Motion** pour l'UI (panier, variantes, layout) ; **GSAP** (ScrollTrigger, SplitText, Flip, tous gratuits) pour les moments narratifs ; **Lenis** pour le scroll ; View Transitions de Next en bonus seulement (encore expérimental). Toujours respecter `prefers-reduced-motion`.
  - Matière : grain en filtre SVG/CSS, détails d'étiquette en CSS. Pas de WebGL par défaut (OGL si un effet le justifie).
  - Terroir : `d3-contour` + `d3-geo`, données IGN (RGE ALTI) et délimitation parcellaire INAO (data.gouv, Shapefile ; couverture de Gaillac à vérifier), conversion au build avec mapshaper. MapLibre seulement si carte interactive.
  - Qualité : Playwright (captures mobile/desktop), axe, Lighthouse.
  - Écartés : kits d'effets type Aceternity / Magic UI (look template IA), Locomotive Scroll, Swiper, 3D de bouteille (Three.js / R3F).
- **2026-11-28 — Stripe branché mais non activé sur une région.** Le provider se charge dès que `STRIPE_API_KEY` (clé `sk_test_…`) est renseignée ; l'activer sur la région France et configurer le webhook (`/hooks/payment/stripe_stripe`) reste à faire.
