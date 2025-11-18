# SignatureApp Monorepo

Application de signatures personnalisées pour wallpapers - Architecture monorepo avec pnpm + Turborepo.

## 🏗️ Architecture

Ce monorepo contient **3 applications** et **4 packages partagés** :

### Applications

| App | Tech | Port | Description |
|-----|------|------|-------------|
| **mobile** | React Native + Expo | 8081 | App mobile iOS/Android |
| **webapp** | React + Vite | 4480 | Application web complète |
| **landing** | React + Vite | 4481 | Landing page marketing |

### Packages Partagés

| Package | Description | Utilisé par |
|---------|-------------|-------------|
| **@signature/shared** | Types, API clients, utils | mobile, webapp |
| **@signature/ui** | Design system, theme | mobile, webapp, landing |
| **@signature/typescript-config** | Configs TypeScript | Tous |
| **@signature/eslint-config** | Configs ESLint | Tous |

---

## 🚀 Quick Start

> **💡 Tip** : Ce monorepo inclut un **Makefile** pour simplifier toutes les commandes !
> Voir le [Guide Makefile](./MAKEFILE_GUIDE.md) pour plus de détails.

### Option 1 : Avec Make (Recommandé)

```bash
# Voir toutes les commandes disponibles
make help

# Installation rapide + dev
make quick

# Lancer une app spécifique
make mobile    # ou: make m
make webapp    # ou: make w
make landing   # ou: make l

# Lancer toutes les apps
make dev
```

### Option 2 : Avec pnpm

```bash
# Installer toutes les dépendances
pnpm install

# Lancer toutes les apps en parallèle
pnpm dev

# Ou individuellement
pnpm dev:mobile     # Mobile app (Expo)
pnpm dev:webapp     # Web app (:4480)
pnpm dev:landing    # Landing page (:4481)
```

### Build

**Avec Make :**
```bash
# Build toutes les apps
make build

# Build spécifique
make build-mobile
make build-webapp
make build-landing
```

**Avec pnpm :**
```bash
# Build toutes les apps
pnpm build

# Build individuellement
pnpm build:mobile
pnpm build:webapp
pnpm build:landing
```

### Qualité

**Avec Make :**
```bash
# Vérifier tout (lint + type-check)
make quality

# Ou individuellement
make lint
make type-check
make test

# Corrections automatiques
make lint-fix
```

**Avec pnpm :**
```bash
# Type-check tout le monorepo
pnpm type-check

# Linter tout
pnpm lint

# Fix automatique
pnpm lint:fix
```

### Maintenance

**Avec Make :**
```bash
# Nettoyer les caches
make clean-cache

# Nettoyer tout + réinstaller
make reset

# Rafraîchir (cache + dev)
make refresh
```

---

## 📁 Structure du Projet

```
signature-app/
├── apps/
│   ├── mobile/                 # React Native + Expo
│   │   ├── src/               # Code source
│   │   ├── assets/            # Assets mobiles
│   │   ├── app.json           # Config Expo
│   │   └── package.json       # Dependencies
│   │
│   ├── webapp/                 # React + Vite (Web App)
│   │   ├── src/
│   │   │   ├── pages/        # Pages React Router
│   │   │   ├── components/   # Composants
│   │   │   └── App.tsx       # Root component
│   │   ├── vite.config.ts    # Config Vite
│   │   └── package.json
│   │
│   └── landing/                # React + Vite (Landing)
│       ├── src/
│       │   ├── components/   # Hero, Features, CTA, Footer
│       │   └── App.tsx       # Landing page
│       └── package.json
│
├── packages/
│   ├── shared/                 # Code métier partagé
│   │   ├── src/
│   │   │   ├── types/        # TypeScript types
│   │   │   ├── api/          # API clients
│   │   │   ├── utils/        # Utilities
│   │   │   └── constants/    # Constants
│   │   └── package.json
│   │
│   ├── ui/                     # Design system
│   │   ├── src/
│   │   │   ├── theme/        # Design tokens
│   │   │   └── components/   # UI components
│   │   └── package.json
│   │
│   ├── typescript-config/      # Configs TypeScript
│   │   ├── base.json
│   │   ├── react.json
│   │   ├── react-native.json
│   │   └── nextjs.json
│   │
│   └── eslint-config/          # Configs ESLint
│       ├── base.js
│       ├── react.js
│       └── react-native.js
│
├── docs/                       # Documentation
├── package.json                # Root workspace
├── pnpm-workspace.yaml         # Workspaces config
├── turbo.json                  # Turborepo pipeline
└── README.md                   # Ce fichier
```

---

## 📦 Packages Détaillés

### @signature/shared

**Contenu** :
- 9 types TypeScript (auth, api, backend, etc.)
- 14 API clients (auth, signatures, wallpapers, etc.)
- 9 utilitaires (storage, validation, device, etc.)

**Usage** :
```typescript
import { authApi, signaturesApi } from '@signature/shared/api';
import { SignatureType, UserType } from '@signature/shared/types';
import { validateEmail } from '@signature/shared/utils';
```

### @signature/ui

**Contenu** :
- Design tokens (colors, typography, spacing, elevation, motion)
- Theme Provider pour light/dark mode
- Composants UI réutilisables (à venir)

**Usage** :
```typescript
import { ThemeProvider, colors, typography, spacing } from '@signature/ui';

<div style={{
  padding: spacing.md,
  backgroundColor: colors.brand.primary,
  fontSize: typography.headingL.fontSize
}}>
  Hello SignatureApp
</div>
```

### @signature/typescript-config

**Configs disponibles** :
- `base.json` : Configuration de base
- `react.json` : Pour apps React web
- `react-native.json` : Pour apps React Native
- `nextjs.json` : Pour apps Next.js

**Usage** :
```json
{
  "extends": "@signature/typescript-config/react.json",
  "compilerOptions": {
    // Your overrides
  }
}
```

### @signature/eslint-config

**Configs disponibles** :
- `base.js` : Rules ESLint de base
- `react.js` : Rules pour React
- `react-native.js` : Rules pour React Native

**Usage** :
```javascript
module.exports = {
  extends: ['@signature/eslint-config/react.js']
};
```

---

## 🎨 Design System

Le design system est défini dans `@signature/ui/theme` :

### Couleurs

```typescript
colors.brand.primary      // #8A9A5B (Sage Green)
colors.brand.secondary    // #D4C5B1 (Warm Beige)
colors.brand.accent       // #A8C3BC (Water Green)

colors.surface.background
colors.text.primary
colors.feedback.success
```

### Typographie

```typescript
typography.displayL       // 32px, 700
typography.headingL       // 24px, 600
typography.body           // 15px, 400
typography.caption        // 13px, 500
```

### Spacing

```typescript
spacing.micro    // 4px
spacing.xs       // 8px
spacing.sm       // 16px
spacing.md       // 24px
spacing.lg       // 32px
spacing.xl       // 48px
spacing.xxl      // 64px
```

---

## 🔧 Configuration

### pnpm Workspaces

```yaml
# pnpm-workspace.yaml
packages:
  - 'apps/*'
  - 'packages/*'
```

### Turborepo Pipeline

```json
// turbo.json
{
  "pipeline": {
    "build": {
      "dependsOn": ["^build"],
      "outputs": ["dist/**", ".next/**", "build/**"]
    },
    "dev": {
      "cache": false,
      "persistent": true
    },
    "lint": {
      "dependsOn": ["^lint"]
    }
  }
}
```

---

## 🧪 Tests

```bash
# À implémenter
pnpm test
```

---

## 🌐 Déploiement

### Mobile

```bash
# Build Android
cd apps/mobile
pnpm build:android

# Build iOS
pnpm build:ios
```

### Webapp

```bash
cd apps/webapp
pnpm build
# Deploy dist/ to Netlify, Vercel, etc.
```

### Landing

```bash
cd apps/landing
pnpm build
# Deploy dist/ to Netlify, Vercel, etc.
```

---

## 📚 Documentation

- [Plan de Migration](./MONOREPO_MIGRATION_PLAN.md) - Plan complet de migration
- [Étape A Complétée](./MIGRATION_STATUS.md) - packages/shared et packages/ui
- [Étape C Complétée](./ETAPE_C_COMPLETE.md) - apps/mobile
- [Étape D Complétée](./ETAPE_D_COMPLETE.md) - apps/webapp et apps/landing
- [Design System](./packages/ui/README.md) - Guide du design system
- [API Documentation](./LARAVEL_API_DOCUMENTATION.md) - Documentation API Laravel

### Documentation par App

- [Mobile App](./apps/mobile/README.md)
- [Web App](./apps/webapp/README.md)
- [Landing Page](./apps/landing/README.md)

### Documentation par Package

- [Shared Package](./packages/shared/README.md)
- [UI Package](./packages/ui/README.md)

---

## 🛠️ Outils

| Outil | Version | Usage |
|-------|---------|-------|
| pnpm | 10.14.0 | Package manager |
| Turborepo | 2.3.3 | Build system |
| TypeScript | 5.9.2 | Type safety |
| React | 18.3.1 / 19.1.0 | UI Framework |
| React Native | 0.81.5 | Mobile framework |
| Expo | 54.0.0 | React Native tooling |
| Vite | 5.4.1 | Web build tool |

---

## 🤝 Contributing

### Ajouter une Nouvelle Feature

1. Créer les types dans `packages/shared/src/types/`
2. Ajouter l'API client dans `packages/shared/src/api/`
3. Implémenter dans `apps/mobile/` et/ou `apps/webapp/`

### Ajouter un Composant UI

1. Créer le composant dans `packages/ui/src/components/`
2. L'exporter depuis `packages/ui/src/components/index.ts`
3. L'utiliser dans les apps avec `import { Component } from '@signature/ui'`

### Modifier le Design System

1. Éditer `packages/ui/src/theme/`
2. Les changements sont automatiquement propagés à toutes les apps

---

## 📊 Statistiques du Monorepo

- **3 applications** (mobile, webapp, landing)
- **4 packages partagés**
- **~200 fichiers TypeScript**
- **~15,000 lignes de code**
- **Build caching** avec Turborepo
- **Type-safe** à 100%

---

## 🎯 Prochaines Étapes

- [ ] Implémenter les tests (Jest, React Testing Library)
- [ ] CI/CD avec GitHub Actions
- [ ] Documentation Storybook pour @signature/ui
- [ ] E2E tests avec Playwright/Cypress
- [ ] Monitoring avec Sentry
- [ ] Analytics avec PostHog

---

## 📝 License

Private - SignatureApp © 2025

---

**Built with ❤️ using pnpm workspaces + Turborepo**
