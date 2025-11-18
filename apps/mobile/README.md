# @signature/mobile

SignatureApp Mobile - React Native + Expo application

## 📱 Application Mobile

Application mobile React Native avec Expo Router pour iOS et Android.

## 🚀 Développement

### Depuis la racine du monorepo

```bash
# Lancer l'app mobile
pnpm dev:mobile

# Ou directement
cd apps/mobile
pnpm dev
```

### Commandes disponibles

```bash
# Développement
pnpm dev          # Démarrer Metro bundler
pnpm android      # Ouvrir sur Android
pnpm ios          # Ouvrir sur iOS
pnpm web          # Ouvrir dans le navigateur

# Qualité
pnpm lint         # Linter le code
pnpm lint:fix     # Linter et corriger
pnpm type-check   # Vérifier les types TypeScript

# Build
pnpm build:android  # Build Android via EAS
pnpm build:ios      # Build iOS via EAS

# Nettoyage
pnpm clean        # Nettoyer .expo et node_modules
```

## 📦 Dépendances

### Packages Monorepo

```typescript
import { authApi, signaturesApi } from '@signature/shared/api';
import { SignatureType, UserType } from '@signature/shared/types';
import { validateEmail } from '@signature/shared/utils';
import { ThemeProvider, colors, typography } from '@signature/ui';
```

### Dépendances Principales

- **Expo SDK 54**: Framework React Native
- **Expo Router 6**: Navigation basée sur le système de fichiers
- **React Native Skia**: Canvas et dessin
- **TanStack Query 5**: Gestion des requêtes API
- **Zustand 5**: State management
- **React Native Reanimated 4**: Animations

## 📁 Structure

```
apps/mobile/
├── src/
│   ├── app/              # Routes Expo Router
│   │   ├── (tabs)/      # Navigation par onglets
│   │   ├── _layout.tsx  # Layout racine
│   │   └── index.tsx    # Page d'accueil
│   ├── components/       # Composants React
│   │   ├── ui/          # Composants UI de base
│   │   ├── signature/   # Composants signatures
│   │   └── shared/      # Composants partagés
│   ├── hooks/           # Custom hooks
│   ├── store/           # Stores Zustand
│   └── constants/       # Constantes locales
├── assets/              # Images, fonts, etc.
├── app.json            # Configuration Expo
├── babel.config.js     # Configuration Babel
├── metro.config.js     # Configuration Metro (monorepo)
├── tsconfig.json       # Configuration TypeScript
└── package.json
```

## 🎨 Theming

L'app utilise le design system de `@signature/ui` :

```typescript
import { colors, typography, spacing } from '@signature/ui/theme';

<View style={{ padding: spacing.md }}>
  <Text style={{
    color: colors.text.primary,
    ...typography.headingL
  }}>
    Hello SignatureApp
  </Text>
</View>
```

## 🔧 Configuration

### Path Aliases

```typescript
// Packages monorepo
import { ... } from '@signature/shared';
import { ... } from '@signature/ui';

// Modules locaux
import { ... } from '@/components';
import { ... } from '@/hooks';
import { ... } from '@/store';
import { ... } from '@/constants';
```

### Metro Bundler

Le fichier `metro.config.js` est configuré pour supporter le monorepo avec pnpm workspaces :
- Watch tous les fichiers du monorepo
- Résout les packages depuis node_modules root et local
- Gère les symlinks pnpm correctement

## 📱 Expo

### Expo Go

Pour tester sur un appareil physique :

```bash
pnpm dev
# Scanner le QR code avec Expo Go
```

### EAS Build

Pour créer des builds de production :

```bash
# Android
pnpm build:android

# iOS
pnpm build:ios
```

## 🧪 Tests

```bash
pnpm test        # Lancer les tests
pnpm test:watch  # Mode watch
```

## 🐛 Debugging

### React Native Debugger

1. Installer React Native Debugger
2. Lancer l'app avec `pnpm dev`
3. Ouvrir le menu dev (Cmd+D sur iOS, Cmd+M sur Android)
4. Sélectionner "Debug"

### Metro Bundler

Si le bundler a des problèmes :

```bash
# Nettoyer le cache Metro
pnpm dev --clear

# Ou
rm -rf .expo node_modules/.cache
pnpm dev
```

## 📚 Ressources

- [Expo Documentation](https://docs.expo.dev/)
- [Expo Router](https://expo.github.io/router/docs/)
- [React Native](https://reactnative.dev/)
- [Monorepo Setup](../../MONOREPO_MIGRATION_PLAN.md)

## 🔗 Liens

- Design System: `packages/ui/`
- Shared Code: `packages/shared/`
- Documentation: `../../docs/`
