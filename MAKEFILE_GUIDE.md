# Guide d'Utilisation du Makefile

Guide complet pour utiliser le Makefile du monorepo SignatureApp.

## 📖 Aide Rapide

```bash
make help
# ou simplement
make
```

Affiche toutes les commandes disponibles avec leur description.

---

## 🚀 Commandes de Développement

### Lancer les Applications

```bash
# Lancer toutes les apps en parallèle
make dev

# Lancer une app spécifique
make mobile    # App mobile (Expo Metro :8081)
make webapp    # App web (:4480)
make landing   # Landing page (:4481)

# Alias courts
make m    # mobile
make w    # webapp
make l    # landing
```

### Quick Start (Nouveau Projet)

```bash
# Installation + Lancement en une commande
make quick
```

---

## 🏗️ Commandes de Build

### Build Production

```bash
# Build toutes les apps
make build

# Build une app spécifique
make build-mobile
make build-webapp
make build-landing

# Build mobile natif (EAS)
make build-android
make build-ios
```

### Exemples

```bash
# Build webapp pour déploiement
make build-webapp
# → Génère dist/ dans apps/webapp

# Build landing pour Netlify
make build-landing
# → Génère dist/ dans apps/landing
```

---

## ✅ Commandes de Qualité

### Linting

```bash
# Linter tout le monorepo
make lint

# Linter et corriger automatiquement
make lint-fix
```

### Type-checking

```bash
# Vérifier les types TypeScript
make type-check
```

### Tests

```bash
# Lancer les tests
make test
```

### Formatage

```bash
# Formater le code (Prettier)
make format

# Vérifier le formatage
make format-check
```

### Vérification Complète

```bash
# Lint + Type-check en une commande
make quality
# ou
make check
```

---

## 🛠️ Commandes de Maintenance

### Installation

```bash
# Installer toutes les dépendances du monorepo
make install

# Installer les deps d'une app spécifique
make install-mobile
make install-webapp
make install-landing
```

### Nettoyage

```bash
# Nettoyer les builds
make clean

# Nettoyer une app spécifique
make clean-mobile
make clean-webapp
make clean-landing

# Nettoyer les caches (Turbo, Metro, Vite)
make clean-cache

# NETTOYAGE COMPLET (builds + caches + node_modules)
make clean-all
```

### Reset Complet

```bash
# Nettoyer tout + réinstaller
make reset
# Équivalent à: make clean-all + make install
```

### Refresh (Problèmes de Cache)

```bash
# Nettoyer cache et relancer dev
make refresh
# Utile quand le HMR ne fonctionne plus
```

---

## 📊 Commandes Utilitaires

### Status & Info

```bash
# Afficher le statut du monorepo
make status

# Afficher l'arborescence
make tree

# Vérifier les dépendances obsolètes
make deps-check

# Mettre à jour les dépendances
make deps-update

# Informations de debug
make debug-info
```

### Logs

```bash
# Voir les logs Metro bundler
make logs-mobile
```

### Shells

```bash
# Ouvrir un shell dans une app
make shell-mobile
make shell-webapp
make shell-landing
```

### Graphe de Dépendances

```bash
# Afficher le graphe Turborepo
make graph
```

---

## 🤖 Commandes CI/CD

```bash
# Installation CI (frozen lockfile)
make ci-install

# Build CI
make ci-build

# Tests CI (lint + type-check + test)
make ci-test

# Pipeline CI complète
make ci
```

### Exemple GitHub Actions

```yaml
- name: Install
  run: make ci-install

- name: Build
  run: make ci-build

- name: Test
  run: make ci-test
```

---

## 🐛 Debug

```bash
# Lancer mobile en mode debug
make debug-mobile

# Afficher les informations de debug
make debug-info
```

---

## 💡 Cas d'Usage Communs

### Premier Lancement (Nouveau Clone)

```bash
# Option 1 : Installation + Dev
make quick

# Option 2 : Étape par étape
make install
make dev
```

### Développement Quotidien

```bash
# Matin : lancer l'app
make mobile

# Avant commit : vérifier la qualité
make quality

# Corriger les problèmes automatiquement
make lint-fix
```

### Problèmes de Cache

```bash
# HMR ne fonctionne plus ?
make refresh

# Problèmes persistants ?
make reset
```

### Déploiement

```bash
# Build webapp
make build-webapp
# → Deploy dist/ vers Netlify/Vercel

# Build landing
make build-landing
# → Deploy dist/ vers production

# Build mobile Android
make build-android
# → Génère APK/AAB via EAS
```

### Maintenance Hebdomadaire

```bash
# Vérifier les deps obsolètes
make deps-check

# Mettre à jour
make deps-update

# Vérifier que tout fonctionne
make quality
make build
```

---

## 🎯 Workflows Recommandés

### Workflow Développement Mobile

```bash
# Terminal 1 : Lancer Metro
make mobile

# Terminal 2 : Pendant le dev
make quality    # Vérifier qualité
make lint-fix   # Corriger lint
```

### Workflow Développement Web

```bash
# Terminal 1 : Webapp
make webapp

# Terminal 2 : Landing
make landing

# Vérifier avant commit
make quality
```

### Workflow Before Commit

```bash
# 1. Corriger le code
make lint-fix

# 2. Vérifier la qualité
make quality

# 3. Tester
make test

# 4. Commit si tout est vert ✅
git commit -m "feat: nouvelle feature"
```

### Workflow Déploiement

```bash
# 1. Vérifier la qualité
make quality

# 2. Build production
make build

# 3. Tester les builds
make build-webapp
cd apps/webapp && pnpm preview

# 4. Deploy
# → Upload dist/ vers hosting
```

---

## 🔧 Personnalisation

### Ajouter une Nouvelle Commande

Éditez le `Makefile` et ajoutez :

```makefile
ma-commande: ## 🚀 Description de ma commande
	@echo "$(BOLD)$(GREEN)🚀 Ma commande...$(RESET)"
	# Votre code ici
```

### Changer les Ports

Les ports sont définis dans les `vite.config.ts` :
- `apps/webapp/vite.config.ts` : port 4480
- `apps/landing/vite.config.ts` : port 4481

---

## ⚡ Tips & Astuces

### Raccourcis Clavier

Créez des alias dans votre `.bashrc` ou `.zshrc` :

```bash
alias mkdev='make dev'
alias mkm='make mobile'
alias mkw='make webapp'
alias mkl='make landing'
alias mkq='make quality'
alias mkc='make clean-cache'
```

### Parallel Execution

```bash
# Lancer plusieurs apps en parallèle manuellement
make mobile & make webapp & make landing
```

### Watch Mode

```bash
# Type-check en mode watch (pas dans Makefile)
cd apps/webapp && pnpm tsc --watch
```

---

## 📋 Cheatsheet

| Commande | Usage |
|----------|-------|
| `make` | Afficher l'aide |
| `make dev` | Tout lancer |
| `make mobile` | App mobile |
| `make webapp` | App web |
| `make landing` | Landing page |
| `make build` | Build tout |
| `make quality` | Lint + Type-check |
| `make install` | Installer deps |
| `make clean-cache` | Nettoyer caches |
| `make reset` | Reset complet |
| `make status` | Statut monorepo |

---

## ❓ Dépannage

### Erreur "make: command not found"

```bash
# macOS
xcode-select --install

# Linux
sudo apt-get install build-essential
```

### Erreur "pnpm: command not found"

```bash
npm install -g pnpm@10.14.0
```

### Build échoue

```bash
# 1. Nettoyer
make clean-cache

# 2. Réinstaller
make install

# 3. Retry
make build
```

### Metro bundler bloqué

```bash
# Nettoyer cache Metro
make clean-mobile

# Ou refresh complet
make refresh
```

---

## 📚 Ressources

- [Makefile Manual](https://www.gnu.org/software/make/manual/)
- [pnpm Documentation](https://pnpm.io/)
- [Turborepo Documentation](https://turbo.build/)
- [Monorepo README](./README_MONOREPO.md)

---

## 🎉 Exemple Complet

```bash
# Jour 1 : Clone du repo
git clone <repo>
cd signature-app
make quick          # Install + Dev

# Jour 2 : Développement
make mobile         # Lancer app mobile
# ... développement ...
make quality        # Vérifier avant commit
git commit

# Jour 3 : Problème de cache
make refresh        # Nettoyer cache et relancer

# Jour 4 : Déploiement
make quality        # Vérifier qualité
make build-webapp   # Build webapp
# Deploy dist/

# Maintenance
make deps-check     # Vérifier deps
make deps-update    # Mettre à jour
make quality        # Re-vérifier
```

---

**Le Makefile simplifie la gestion du monorepo ! 🚀**
