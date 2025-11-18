# @signature/webapp

SignatureApp Web Application - React + Vite

## 🌐 Application Web

Application web React construite avec Vite pour une expérience rapide et moderne.

## 🚀 Développement

### Depuis la racine du monorepo

```bash
# Lancer l'app web
pnpm dev:webapp

# Ou directement
cd apps/webapp
pnpm dev
```

L'application sera disponible sur **http://localhost:4480**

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
import { authApi, signaturesApi } from '@signature/shared/api';
import { SignatureType, UserType } from '@signature/shared/types';
import { validateEmail } from '@signature/shared/utils';
import { colors, typography, spacing } from '@signature/ui/theme';
```

### Stack Technique

- **React 18**: Framework UI
- **Vite 5**: Build tool ultra-rapide
- **TypeScript**: Type safety
- **React Router 6**: Routing
- **TanStack Query 5**: Data fetching
- **Zustand 5**: State management

## 📁 Structure

```
apps/webapp/
├── src/
│   ├── pages/            # Pages React Router
│   │   ├── HomePage.tsx
│   │   ├── SignaturesPage.tsx
│   │   └── NotFoundPage.tsx
│   ├── components/       # Composants réutilisables
│   ├── hooks/           # Custom hooks
│   ├── lib/             # Utilitaires
│   ├── App.tsx          # Composant racine
│   ├── main.tsx         # Entry point
│   └── index.css        # Styles globaux
├── public/              # Assets statiques
├── index.html           # HTML template
├── vite.config.ts       # Configuration Vite
├── tsconfig.json        # Configuration TypeScript
└── package.json
```

## 🎨 Theming

L'application utilise le design system de `@signature/ui` :

```typescript
import { colors, typography, spacing } from '@signature/ui/theme';

<div style={{
  padding: spacing.md,
  backgroundColor: colors.surface.card,
  borderRadius: '12px'
}}>
  <h1 style={{
    color: colors.text.primary,
    fontSize: typography.headingL.fontSize,
    fontWeight: typography.headingL.fontWeight
  }}>
    Hello SignatureApp
  </h1>
</div>
```

## 🔧 Configuration

### Path Aliases

```typescript
// Packages monorepo
import { ... } from '@signature/shared';
import { ... } from '@signature/ui';

// Modules locaux
import { ... } from '@/pages';
import { ... } from '@/components';
import { ... } from '@/hooks';
```

### Vite

Configuration optimisée pour le monorepo :
- Port 4480
- Alias pour `@signature/*` packages
- Source maps en développement
- Build optimisé pour production

## 🌍 Déploiement

### Build de Production

```bash
pnpm build
```

Le build est généré dans `dist/` et prêt pour déploiement statique.

### Plateformes Supportées

- **Netlify**: Drag & drop du dossier `dist/`
- **Vercel**: Connexion au repo Git
- **GitHub Pages**: Via GitHub Actions
- **Any static host**: Servir le contenu de `dist/`

### Variables d'Environnement

Créer un fichier `.env.local` :

```env
VITE_API_URL=https://api.signatureapp.com
VITE_APP_ENV=production
```

Accès dans le code :
```typescript
const apiUrl = import.meta.env.VITE_API_URL;
```

## 🧪 Tests

```bash
# À implémenter
pnpm test
```

## 📚 Ressources

- [Vite Documentation](https://vitejs.dev/)
- [React Documentation](https://react.dev/)
- [React Router](https://reactrouter.com/)
- [TanStack Query](https://tanstack.com/query/latest)

## 🔗 Liens

- Design System: `packages/ui/`
- Shared Code: `packages/shared/`
- Monorepo Guide: `../../MONOREPO_MIGRATION_PLAN.md`
