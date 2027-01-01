# @signature/landing

signIdol Landing Page - React + Vite

## 🌟 Landing Page

Page d'atterrissage marketing pour signIdol, construite avec React + Vite.

## 🚀 Développement

### Depuis la racine du monorepo

```bash
# Lancer la landing page
pnpm dev:landing

# Ou directement
cd apps/landing
pnpm dev
```

L'application sera disponible sur **http://localhost:4481**

### Commandes disponibles

```bash
# Développement
pnpm dev          # Démarrer le dev server Vite

# Build
pnpm build        # Build de production
pnpm preview      # Prévisualiser le build

# Qualité
pnpm lint         # Linter le code
pnpm lint:fix     # Linter et corriger
pnpm type-check   # Vérifier les types TypeScript

# Nettoyage
pnpm clean        # Nettoyer dist et cache
```

## 📦 Dépendances

### Packages Monorepo

```typescript
import { colors, typography, spacing } from '@signature/ui/theme/web';
```

**Note** : La landing page utilise uniquement `@signature/ui` pour le design system. Elle n'a pas besoin de `@signature/shared` (pas de logique métier).

### Stack Technique

- **React 18**: Framework UI
- **Vite 5**: Build tool ultra-rapide
- **TypeScript**: Type safety
- **Design System**: @signature/ui

## 📁 Structure

```
apps/landing/
├── src/
│   ├── assets/          # Écrans de l'app (WebP)
│   ├── components/      # Une section par fichier, plus Phone et Polaroid
│   ├── pages/           # Vitrine des composants (/components-showcase)
│   ├── brand.ts         # Nom affiché
│   ├── landing.css      # Mise en page et animations
│   ├── stars.ts         # Stars inventées, leurs selfies et signatures
│   ├── styles.ts        # Fonds à rayons, titres détourés
│   ├── waitlist.ts      # Inscription à la liste d'attente
│   └── App.tsx
├── index.html
└── vite.config.ts       # Contient le nom de l'app
```

## 🎯 Sections de la Landing Page

1. **Hero** : titre, gros bouton « Selfie ! » et essai du geste (3, 2, 1, « Clic ! », photo dessinée, signature au doigt). Pas de caméra, rien n'est envoyé.
2. **Steps** : les trois gestes, avec les écrans de l'app.
3. **StarWall** : le mur de stars. Stars inventées uniquement.
4. **Wallpaper** : photo, signature ou les deux, sur cinq fonds.
5. **Plans** : gratuit et signIdol+. Prix provisoires, à relire avant l'ouverture au public.
6. **Faq** : six questions.
7. **Waitlist** : inscription à la liste d'attente si `VITE_API_URL` est définie (adresse de l'API, sans `/api/v1`). Sans elle, la page affiche seulement « Bientôt ! » et ne demande aucun e-mail.
8. **Footer**

## 🌍 Déploiement

### Build de Production

```bash
pnpm build
```

Le build statique est généré dans `dist/`.

### DigitalOcean

`.do/landing.yaml` décrit le site statique (App Platform). Variables à définir au moment du build :

- `VITE_ROBOTS` : la page est en `noindex, nofollow` par défaut. Mettre `index, follow` au lancement.
- `VITE_SITE_URL` : adresse publique du site, pour les liens entre langues. Par défaut, l'adresse de test.
- `VITE_API_URL` : ouvre la liste d'attente. À laisser vide tant que la page de confidentialité n'existe pas.
- `VITE_INVITATIONS_API_URL` : même adresse, pour la liste cachée des codes d'invitation (cinq appuis sur le logo du bas de page). Le mot de passe et les codes restent dans l'API (`INVITATIONS_PASSWORD`). Sans cette variable, le logo ne cache rien.

### Optimisations

- Code splitting automatique par Vite
- Minification et tree-shaking
- Assets optimisés (images, fonts)
- Source maps pour debugging

## 💡 Personnalisation

### Couleurs

Modifiez `packages/ui/src/theme/foundations.ts` pour changer les couleurs brand.

### Nom de l'app

Changez `VITE_APP_NAME` dans `vite.config.ts` (ou dans l'environnement au moment du build). Le titre de l'onglet et les textes suivent. Le logo et l'icône sont des dessins à remplacer à part : `logo.svg`, `logo-sur-couleur.svg` et `icone.svg` dans `packages/ui/src/assets`.

### Textes et langues

Tous les textes sont dans `src/i18n`, un fichier par langue : `fr`, `en`, `nl`, `it`, `de`, `es`. TypeScript refuse un texte manquant.

- Chaque langue a son adresse (`/fr/`, `/en/`...). Le build écrit un fichier HTML par langue, avec son titre, sa description et les liens `hreflang` (`pages.ts`).
- `/` choisit la langue du visiteur : son dernier choix, sinon celle du navigateur, sinon l'anglais.
- Ajouter une langue : un fichier de textes, trois écrans dans `src/assets/screens`, une ligne dans `src/i18n/locales.ts` et dans `src/screens.ts`.
- Les traductions sont à relire par une personne de langue maternelle avant l'ouverture au public, surtout `faq.publish`, `waitlist.privacy`, `plans.perYear` et `plans.forLife`.

### Confidentialité et conditions

Les deux pages (`/fr/privacy/`, `/fr/terms/`, et de même dans chaque langue) sont éteintes par défaut : ni page, ni lien. Leurs textes ne sont pas dans ce dépôt. Pour les voir en local :

```bash
VITE_LEGAL_DIR=/chemin/des/textes pnpm dev
```

- `VITE_LEGAL_DIR` : dossier des textes, avec `<langue>/confidentialite.md` et `<langue>/conditions.md`.
- `VITE_LEGAL_DATE` (comme `2027-01-31`), `VITE_EMAIL_SERVICE` et `VITE_AD_PROVIDER` : remplissent les blancs. `{{AD_RETENTION}}` s'écrit dans chaque texte, car la durée se traduit. Avec `VITE_ROBOTS=index, follow`, le build échoue s'il en manque un.
- `VITE_LEGAL_PARTS` : parties facultatives à montrer, `plus` et `code`. Aucune par défaut.

### Ajouter des Sections

Créez de nouveaux composants dans `src/components/` et importez-les dans `App.tsx`.

## 📚 Ressources

- [Vite Documentation](https://vitejs.dev/)
- [React Documentation](https://react.dev/)
- [Design System](../../packages/ui/README.md)

## 🔗 Liens

- Application Web: `../webapp/`
- Application Mobile: `../mobile/`
- Design System: `../../packages/ui/`
- Monorepo Guide: `../../MONOREPO_MIGRATION_PLAN.md`
