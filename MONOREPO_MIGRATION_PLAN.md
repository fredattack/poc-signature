# Monorepo Migration Plan - SignatureApp

## 🎯 Objectifs

Transformer l'application React Native actuelle en monorepo contenant :
- **apps/mobile** : Application mobile React Native + Expo (code actuel)
- **apps/webapp** : Application web React + Vite
- **apps/landing** : Landing page Next.js
- **packages/shared** : Code partagé (types, API client, utils)
- **packages/ui** : Composants UI réutilisables
- **packages/typescript-config** : Configuration TypeScript partagée
- **packages/eslint-config** : Configuration ESLint partagée

## 📁 Structure Cible

```
signature-app/                     # Root monorepo
├── apps/
│   ├── mobile/                    # React Native + Expo
│   │   ├── src/
│   │   │   ├── app/              # Expo Router screens
│   │   │   ├── components/       # Composants spécifiques mobile
│   │   │   ├── hooks/
│   │   │   ├── stores/
│   │   │   └── theme/
│   │   ├── assets/
│   │   ├── app.json
│   │   ├── package.json
│   │   └── tsconfig.json
│   │
│   ├── webapp/                    # React + Vite
│   │   ├── src/
│   │   │   ├── pages/
│   │   │   ├── components/
│   │   │   ├── hooks/
│   │   │   └── main.tsx
│   │   ├── public/
│   │   ├── index.html
│   │   ├── package.json
│   │   ├── tsconfig.json
│   │   └── vite.config.ts
│   │
│   └── landing/                   # Next.js
│       ├── src/
│       │   ├── app/              # App Router
│       │   ├── components/
│       │   └── lib/
│       ├── public/
│       ├── package.json
│       ├── tsconfig.json
│       └── next.config.js
│
├── packages/
│   ├── shared/                    # Code partagé cross-platform
│   │   ├── src/
│   │   │   ├── types/            # Types TypeScript
│   │   │   │   ├── api.types.ts
│   │   │   │   ├── auth.types.ts
│   │   │   │   ├── signature.types.ts
│   │   │   │   └── ...
│   │   │   ├── api/              # API clients
│   │   │   │   ├── httpClient.ts
│   │   │   │   ├── auth.ts
│   │   │   │   ├── signatures.ts
│   │   │   │   └── ...
│   │   │   ├── utils/            # Utilitaires
│   │   │   │   ├── validation.ts
│   │   │   │   ├── date.ts
│   │   │   │   └── ...
│   │   │   └── constants/
│   │   ├── package.json
│   │   └── tsconfig.json
│   │
│   ├── ui/                        # Composants UI partagés
│   │   ├── src/
│   │   │   ├── Button/
│   │   │   ├── Input/
│   │   │   ├── Card/
│   │   │   ├── theme/            # Design tokens
│   │   │   └── index.ts
│   │   ├── package.json
│   │   └── tsconfig.json
│   │
│   ├── typescript-config/         # Configs TypeScript
│   │   ├── base.json
│   │   ├── react.json
│   │   ├── react-native.json
│   │   └── package.json
│   │
│   └── eslint-config/             # Configs ESLint
│       ├── base.js
│       ├── react.js
│       ├── react-native.js
│       └── package.json
│
├── .github/
│   └── workflows/
│       └── ci.yml
│
├── docs/                          # Documentation existante
│
├── scripts/                       # Scripts partagés
│
├── package.json                   # Root workspace
├── pnpm-workspace.yaml           # Workspaces config
├── turbo.json                    # Turborepo config
├── tsconfig.json                 # Base TypeScript config
├── .gitignore
├── .prettierrc.js
└── README.md
```

## 🔧 Stack Technique

### Outils de Monorepo
- **pnpm** v10.14.0 : Package manager avec workspaces
- **Turborepo** v2.3.3 : Build system avec caching

### Applications
- **Mobile** : React Native 0.81.5 + Expo SDK 54.0.0
- **Webapp** : React 18 + Vite 5.4.1 + TypeScript
- **Landing** : Next.js 15 + React 18 + TypeScript

### Shared
- **TypeScript** 5.9.2
- **ESLint** 8.57.1 (Airbnb preset)
- **Prettier** 3.6.2

## 📦 Configuration des Workspaces

### Root package.json
```json
{
  "name": "signature-app-monorepo",
  "version": "0.1.0",
  "private": true,
  "workspaces": [
    "apps/*",
    "packages/*"
  ],
  "scripts": {
    "dev": "turbo run dev",
    "dev:mobile": "turbo run dev --filter=@signature/mobile",
    "dev:webapp": "turbo run dev --filter=@signature/webapp",
    "dev:landing": "turbo run dev --filter=@signature/landing",
    "build": "turbo run build",
    "lint": "turbo run lint",
    "type-check": "turbo run type-check",
    "test": "turbo run test",
    "clean": "turbo run clean && rm -rf node_modules"
  },
  "devDependencies": {
    "turbo": "^2.3.3",
    "typescript": "~5.9.2",
    "prettier": "^3.6.2"
  },
  "packageManager": "pnpm@10.14.0",
  "engines": {
    "node": ">=18.0.0",
    "pnpm": ">=10.0.0"
  }
}
```

### pnpm-workspace.yaml
```yaml
packages:
  - 'apps/*'
  - 'packages/*'
```

### turbo.json
```json
{
  "$schema": "https://turbo.build/schema.json",
  "globalDependencies": ["**/.env.*local"],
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
    },
    "type-check": {
      "dependsOn": ["^type-check"]
    },
    "test": {
      "dependsOn": ["^build"],
      "outputs": ["coverage/**"]
    },
    "clean": {
      "cache": false
    }
  }
}
```

## 🔄 Migration Steps

### Phase 1 : Préparation (Pas de modification du code)
1. ✅ Créer la structure de dossiers
2. ✅ Installer pnpm globalement si nécessaire
3. ✅ Créer les configurations root (package.json, pnpm-workspace.yaml, turbo.json)

### Phase 2 : Packages de Configuration
1. ✅ Créer `packages/typescript-config/`
2. ✅ Créer `packages/eslint-config/`

### Phase 3 : Package Shared
1. ✅ Créer `packages/shared/`
2. ✅ Déplacer les types depuis `src/types/` → `packages/shared/src/types/`
3. ✅ Déplacer les API clients depuis `src/services/api/` → `packages/shared/src/api/`
4. ✅ Déplacer les utils depuis `src/utils/` → `packages/shared/src/utils/`

### Phase 4 : Package UI
1. ✅ Créer `packages/ui/`
2. ✅ Déplacer `src/theme/` → `packages/ui/src/theme/`
3. ✅ Identifier et déplacer les composants réutilisables

### Phase 5 : Application Mobile
1. ✅ Créer `apps/mobile/`
2. ✅ Déplacer tout le code actuel vers `apps/mobile/`
3. ✅ Mettre à jour les imports pour utiliser `@signature/shared` et `@signature/ui`
4. ✅ Mettre à jour package.json pour utiliser `workspace:*`

### Phase 6 : Application Webapp
1. ✅ Créer `apps/webapp/`
2. ✅ Initialiser avec Vite + React
3. ✅ Configurer pour utiliser `@signature/shared` et `@signature/ui`
4. ✅ Créer les pages de base

### Phase 7 : Application Landing
1. ✅ Créer `apps/landing/`
2. ✅ Initialiser avec Next.js
3. ✅ Configurer pour utiliser `@signature/shared` et `@signature/ui`
4. ✅ Créer la landing page

### Phase 8 : Finalisation
1. ✅ Mettre à jour la documentation
2. ✅ Configurer CI/CD
3. ✅ Tester tous les workspaces
4. ✅ Nettoyer les fichiers inutiles à la racine

## 🎨 Naming Conventions

### Packages
- Scope : `@signature/`
- Exemples : `@signature/mobile`, `@signature/webapp`, `@signature/shared`, `@signature/ui`

### Imports
```typescript
// Dans apps/mobile ou apps/webapp
import { apiClient, AuthAPI } from '@signature/shared/api';
import { SignatureType, UserType } from '@signature/shared/types';
import { Button, Card } from '@signature/ui';
import { colors, spacing } from '@signature/ui/theme';
```

### Ports de Développement
- Mobile : 8081 (Metro bundler)
- Webapp : 4480
- Landing : 4481

## 🚀 Commandes de Développement

```bash
# Installer toutes les dépendances
pnpm install

# Développement
pnpm dev                    # Tous les projets
pnpm dev:mobile             # Mobile uniquement
pnpm dev:webapp             # Webapp uniquement
pnpm dev:landing            # Landing uniquement

# Build
pnpm build                  # Tous les projets
pnpm build --filter=@signature/webapp  # Webapp uniquement

# Qualité
pnpm lint                   # Lint tous les projets
pnpm type-check            # TypeScript check
pnpm test                  # Tests tous les projets

# Nettoyage
pnpm clean                 # Nettoyer tous les builds
```

## ⚠️ Points d'Attention

### Dépendances Partagées
- React/React Native : versions différentes entre mobile et web
- Les packages `shared` et `ui` doivent être agnostiques de la plateforme
- Utiliser `react-native-web` pour les composants cross-platform si nécessaire

### Imports Absolus
- Utiliser les path aliases dans chaque app
- Mobile : `@/components`, `@/hooks`, `@/stores`
- Webapp : `@/pages`, `@/components`, `@/hooks`
- Shared : `@signature/shared/*`

### Build Order
1. `packages/typescript-config`
2. `packages/eslint-config`
3. `packages/shared`
4. `packages/ui`
5. `apps/*` (peuvent être built en parallèle)

### Git
- Ajouter `.turbo/` au `.gitignore`
- Garder les node_modules de chaque workspace dans `.gitignore`

## 📊 Bénéfices Attendus

1. **Réutilisation du code** : Types, API, utils, composants partagés
2. **Développement parallèle** : 3 apps peuvent être développées simultanément
3. **Type safety** : Types partagés garantissent la cohérence
4. **Build optimisé** : Turborepo cache et parallélise
5. **Maintenance facilitée** : Changements dans shared propagés partout
6. **Monorepo moderne** : Stack éprouvée (pnpm + Turborepo)

## 🔗 Références

- [GastonApp Architecture](./GASTON_ANALYSIS.md)
- [Turborepo Documentation](https://turbo.build/repo/docs)
- [pnpm Workspaces](https://pnpm.io/workspaces)
- [Expo Monorepo](https://docs.expo.dev/guides/monorepos/)

---

**Prêt à démarrer la migration ?** 🚀
