# @signature/landing

SignatureApp Landing Page - React + Vite

## 🌟 Landing Page

Page d'atterrissage marketing pour SignatureApp, construite avec React + Vite.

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
│   ├── components/       # Composants de la landing
│   │   ├── Hero.tsx     # Hero section
│   │   ├── Features.tsx # Features section
│   │   ├── CTA.tsx      # Call-to-action
│   │   └── Footer.tsx   # Footer
│   ├── lib/             # Utilitaires (si nécessaire)
│   ├── App.tsx          # Composant racine
│   └── main.tsx         # Entry point
├── public/              # Assets statiques
├── index.html           # HTML template
├── vite.config.ts       # Configuration Vite
├── tsconfig.json        # Configuration TypeScript
└── package.json
```

## 🎨 Design

Utilise le design system de `@signature/ui` :

```typescript
import { colors, typography, spacing } from '@signature/ui/theme/web';

<section style={{
  padding: `${spacing.xxl * 2}px ${spacing.lg}px`,
  backgroundColor: colors.brand.primary,
  color: colors.text.inverse
}}>
  <h1 style={typography.displayL}>
    SignatureApp
  </h1>
</section>
```

## 🎯 Sections de la Landing Page

### 1. Hero
- Titre principal
- Description
- Bouton « Découvrir l'app »
- Rayons sauge et selfie signé

### 2. Features
- 3 fonctionnalités principales
- Cartes au contour épais
- Icônes Phosphor et descriptions

### 3. CTA
- Annonce de la sortie (« Bientôt ! »), à remplacer par le bouton de téléchargement une fois l'app publiée
- Mascotte sur fond sauge clair
- Inscription à la liste d'attente si `VITE_API_URL` est définie (adresse de l'API, sans `/api/v1`). Sans elle, la page affiche seulement « Bientôt ! » et ne demande aucun e-mail

### 4. Footer
- Liens de navigation
- Copyright
- Mentions légales

## 🌍 Déploiement

### Build de Production

```bash
pnpm build
```

Le build statique est généré dans `dist/` et prêt pour:
- **Netlify**
- **Vercel**
- **GitHub Pages**
- **Cloudflare Pages**
- N'importe quel hébergement statique

### Optimisations

- Code splitting automatique par Vite
- Minification et tree-shaking
- Assets optimisés (images, fonts)
- Source maps pour debugging

## 💡 Personnalisation

### Couleurs

Modifiez `packages/ui/src/theme/foundations.ts` pour changer les couleurs brand.

### Contenu

Éditez les composants dans `src/components/` :
- `Hero.tsx` : Titre et description principale
- `Features.tsx` : Liste des features
- `CTA.tsx` : Appel à l'action
- `Footer.tsx` : Liens et mentions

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
