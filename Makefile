# SignatureApp Monorepo Makefile
# Commandes pour gérer les applications et la maintenance du monorepo

# ============================================================================
# CONFIGURATION
# ============================================================================

.PHONY: help install clean build dev lint test type-check
.PHONY: mobile webapp landing
.PHONY: build-mobile build-webapp build-landing
.PHONY: clean-mobile clean-webapp clean-landing clean-cache clean-all
.PHONY: reset install-mobile install-webapp install-landing
.PHONY: logs status deps-check
.DEFAULT_GOAL := help

# Couleurs pour l'output
RESET := \033[0m
BOLD := \033[1m
GREEN := \033[32m
BLUE := \033[34m
YELLOW := \033[33m
RED := \033[31m
CYAN := \033[36m

# Variables
PNPM := pnpm
TURBO := $(PNPM) turbo

# ============================================================================
# HELP - Documentation
# ============================================================================

help: ## 📖 Afficher l'aide
	@echo ""
	@echo "$(BOLD)$(CYAN)SignatureApp Monorepo - Commandes disponibles$(RESET)"
	@echo ""
	@echo "$(BOLD)🚀 Développement$(RESET)"
	@grep -E '^[a-zA-Z_-]+:.*?## .*$$' $(MAKEFILE_LIST) | awk 'BEGIN {FS = ":.*?## "}; /^[a-zA-Z_-]+:.*?## 🚀/ {printf "  $(GREEN)%-20s$(RESET) %s\n", $$1, $$2}'
	@echo ""
	@echo "$(BOLD)🏗️  Build$(RESET)"
	@grep -E '^[a-zA-Z_-]+:.*?## .*$$' $(MAKEFILE_LIST) | awk 'BEGIN {FS = ":.*?## "}; /^[a-zA-Z_-]+:.*?## 🏗️/ {printf "  $(BLUE)%-20s$(RESET) %s\n", $$1, $$2}'
	@echo ""
	@echo "$(BOLD)✅ Qualité$(RESET)"
	@grep -E '^[a-zA-Z_-]+:.*?## .*$$' $(MAKEFILE_LIST) | awk 'BEGIN {FS = ":.*?## "}; /^[a-zA-Z_-]+:.*?## ✅/ {printf "  $(YELLOW)%-20s$(RESET) %s\n", $$1, $$2}'
	@echo ""
	@echo "$(BOLD)🛠️  Maintenance$(RESET)"
	@grep -E '^[a-zA-Z_-]+:.*?## .*$$' $(MAKEFILE_LIST) | awk 'BEGIN {FS = ":.*?## "}; /^[a-zA-Z_-]+:.*?## 🛠️/ {printf "  $(RED)%-20s$(RESET) %s\n", $$1, $$2}'
	@echo ""
	@echo "$(BOLD)📊 Utilitaires$(RESET)"
	@grep -E '^[a-zA-Z_-]+:.*?## .*$$' $(MAKEFILE_LIST) | awk 'BEGIN {FS = ":.*?## "}; /^[a-zA-Z_-]+:.*?## 📊/ {printf "  $(CYAN)%-20s$(RESET) %s\n", $$1, $$2}'
	@echo ""

# ============================================================================
# DÉVELOPPEMENT - Applications
# ============================================================================

dev: ## 🚀 Lancer toutes les apps en parallèle
	@echo "$(BOLD)$(GREEN)🚀 Lancement de toutes les applications...$(RESET)"
	@$(TURBO) run dev

mobile: ## 🚀 Lancer l'app mobile (Expo)
	@echo "$(BOLD)$(GREEN)📱 Lancement de l'application mobile...$(RESET)"
	@cd apps/mobile && $(PNPM) dev

webapp: ## 🚀 Lancer l'app web (port 4480)
	@echo "$(BOLD)$(GREEN)🌐 Lancement de l'application web...$(RESET)"
	@cd apps/webapp && $(PNPM) dev

landing: ## 🚀 Lancer la landing page (port 4481)
	@echo "$(BOLD)$(GREEN)🌟 Lancement de la landing page...$(RESET)"
	@cd apps/landing && $(PNPM) dev

# Alias
m: mobile ## 🚀 Alias pour 'mobile'
w: webapp ## 🚀 Alias pour 'webapp'
l: landing ## 🚀 Alias pour 'landing'

# ============================================================================
# BUILD - Compilation
# ============================================================================

build: ## 🏗️  Build toutes les apps
	@echo "$(BOLD)$(BLUE)🏗️  Build de toutes les applications...$(RESET)"
	@$(TURBO) run build

build-mobile: ## 🏗️  Build l'app mobile
	@echo "$(BOLD)$(BLUE)📱 Build de l'application mobile...$(RESET)"
	@cd apps/mobile && $(PNPM) build

build-webapp: ## 🏗️  Build l'app web
	@echo "$(BOLD)$(BLUE)🌐 Build de l'application web...$(RESET)"
	@cd apps/webapp && $(PNPM) build

build-landing: ## 🏗️  Build la landing page
	@echo "$(BOLD)$(BLUE)🌟 Build de la landing page...$(RESET)"
	@cd apps/landing && $(PNPM) build

build-android: ## 🏗️  Build Android (EAS)
	@echo "$(BOLD)$(BLUE)🤖 Build Android via EAS...$(RESET)"
	@cd apps/mobile && $(PNPM) build:android

build-ios: ## 🏗️  Build iOS (EAS)
	@echo "$(BOLD)$(BLUE)🍎 Build iOS via EAS...$(RESET)"
	@cd apps/mobile && $(PNPM) build:ios

# ============================================================================
# QUALITÉ - Linting & Tests
# ============================================================================

lint: ## ✅ Linter tout le monorepo
	@echo "$(BOLD)$(YELLOW)✅ Linting du monorepo...$(RESET)"
	@$(TURBO) run lint

lint-fix: ## ✅ Linter et corriger automatiquement
	@echo "$(BOLD)$(YELLOW)✅ Linting avec correction automatique...$(RESET)"
	@$(TURBO) run lint:fix

type-check: ## ✅ Vérifier les types TypeScript
	@echo "$(BOLD)$(YELLOW)✅ Vérification des types TypeScript...$(RESET)"
	@$(TURBO) run type-check

test: ## ✅ Lancer les tests
	@echo "$(BOLD)$(YELLOW)✅ Exécution des tests...$(RESET)"
	@$(TURBO) run test

format: ## ✅ Formater le code avec Prettier
	@echo "$(BOLD)$(YELLOW)✅ Formatage du code...$(RESET)"
	@$(PNPM) format

format-check: ## ✅ Vérifier le formatage
	@echo "$(BOLD)$(YELLOW)✅ Vérification du formatage...$(RESET)"
	@$(PNPM) format:check

quality: lint type-check ## ✅ Vérifier qualité (lint + type-check)
	@echo "$(BOLD)$(GREEN)✅ Vérification de la qualité terminée !$(RESET)"

# ============================================================================
# MAINTENANCE - Installation & Nettoyage
# ============================================================================

install: ## 🛠️  Installer toutes les dépendances
	@echo "$(BOLD)$(RED)📦 Installation des dépendances...$(RESET)"
	@$(PNPM) install

install-mobile: ## 🛠️  Installer deps mobile uniquement
	@echo "$(BOLD)$(RED)📱 Installation des dépendances mobile...$(RESET)"
	@cd apps/mobile && $(PNPM) install

install-webapp: ## 🛠️  Installer deps webapp uniquement
	@echo "$(BOLD)$(RED)🌐 Installation des dépendances webapp...$(RESET)"
	@cd apps/webapp && $(PNPM) install

install-landing: ## 🛠️  Installer deps landing uniquement
	@echo "$(BOLD)$(RED)🌟 Installation des dépendances landing...$(RESET)"
	@cd apps/landing && $(PNPM) install

clean: ## 🛠️  Nettoyer les builds
	@echo "$(BOLD)$(RED)🧹 Nettoyage des builds...$(RESET)"
	@$(TURBO) run clean

clean-mobile: ## 🛠️  Nettoyer le build mobile
	@echo "$(BOLD)$(RED)📱 Nettoyage du build mobile...$(RESET)"
	@cd apps/mobile && rm -rf .expo dist
	@echo "$(GREEN)✓ Mobile nettoyé$(RESET)"

clean-webapp: ## 🛠️  Nettoyer le build webapp
	@echo "$(BOLD)$(RED)🌐 Nettoyage du build webapp...$(RESET)"
	@cd apps/webapp && rm -rf dist node_modules/.vite
	@echo "$(GREEN)✓ Webapp nettoyé$(RESET)"

clean-landing: ## 🛠️  Nettoyer le build landing
	@echo "$(BOLD)$(RED)🌟 Nettoyage du build landing...$(RESET)"
	@cd apps/landing && rm -rf dist node_modules/.vite
	@echo "$(GREEN)✓ Landing nettoyé$(RESET)"

clean-cache: ## 🛠️  Nettoyer les caches (Turbo, Metro, etc.)
	@echo "$(BOLD)$(RED)🧹 Nettoyage des caches...$(RESET)"
	@rm -rf .turbo
	@rm -rf apps/mobile/.expo
	@rm -rf apps/mobile/node_modules/.cache
	@rm -rf apps/webapp/node_modules/.vite
	@rm -rf apps/landing/node_modules/.vite
	@echo "$(GREEN)✓ Caches nettoyés$(RESET)"

clean-all: clean-cache ## 🛠️  Nettoyer tout (builds + caches + node_modules)
	@echo "$(BOLD)$(RED)🗑️  Nettoyage complet du monorepo...$(RESET)"
	@rm -rf node_modules
	@rm -rf apps/mobile/node_modules
	@rm -rf apps/webapp/node_modules
	@rm -rf apps/landing/node_modules
	@rm -rf packages/*/node_modules
	@rm -rf pnpm-lock.yaml
	@echo "$(GREEN)✓ Nettoyage complet terminé$(RESET)"

reset: clean-all install ## 🛠️  Reset complet (clean-all + install)
	@echo "$(BOLD)$(GREEN)✓ Reset du monorepo terminé !$(RESET)"

# ============================================================================
# UTILITAIRES - Status & Info
# ============================================================================

status: ## 📊 Afficher le statut du monorepo
	@echo "$(BOLD)$(CYAN)📊 Statut du monorepo SignatureApp$(RESET)"
	@echo ""
	@echo "$(BOLD)Applications :$(RESET)"
	@echo "  📱 Mobile      $(CYAN)apps/mobile$(RESET)"
	@echo "  🌐 Webapp      $(CYAN)apps/webapp$(RESET)"
	@echo "  🌟 Landing     $(CYAN)apps/landing$(RESET)"
	@echo ""
	@echo "$(BOLD)Packages :$(RESET)"
	@echo "  📦 Shared      $(CYAN)packages/shared$(RESET)"
	@echo "  🎨 UI          $(CYAN)packages/ui$(RESET)"
	@echo "  ⚙️  TS Config   $(CYAN)packages/typescript-config$(RESET)"
	@echo "  ✅ ESLint      $(CYAN)packages/eslint-config$(RESET)"
	@echo ""
	@echo "$(BOLD)Outils :$(RESET)"
	@$(PNPM) --version | awk '{print "  pnpm       " $$1}'
	@node --version | awk '{print "  node       " $$1}'
	@echo ""

deps-check: ## 📊 Vérifier les dépendances obsolètes
	@echo "$(BOLD)$(CYAN)📊 Vérification des dépendances...$(RESET)"
	@$(PNPM) outdated

deps-update: ## 📊 Mettre à jour les dépendances
	@echo "$(BOLD)$(CYAN)📦 Mise à jour des dépendances...$(RESET)"
	@$(PNPM) update --recursive

tree: ## 📊 Afficher l'arborescence du monorepo
	@echo "$(BOLD)$(CYAN)📂 Structure du monorepo :$(RESET)"
	@tree -L 3 -I 'node_modules|dist|build|.expo|.next|.turbo' -C

logs-mobile: ## 📊 Voir les logs Metro (mobile)
	@echo "$(BOLD)$(CYAN)📱 Logs Metro bundler...$(RESET)"
	@cd apps/mobile && $(PNPM) start --clear

# ============================================================================
# RACCOURCIS PRATIQUES
# ============================================================================

quick: install dev ## 🚀 Installation rapide + dev (new project)

check: quality ## ✅ Alias pour 'quality'

refresh: clean-cache dev ## 🚀 Nettoyer cache et relancer dev

# ============================================================================
# CI/CD HELPERS
# ============================================================================

ci-install: ## 🤖 Installation pour CI (frozen lockfile)
	@echo "$(BOLD)$(BLUE)🤖 Installation CI...$(RESET)"
	@$(PNPM) install --frozen-lockfile

ci-build: ## 🤖 Build pour CI
	@echo "$(BOLD)$(BLUE)🤖 Build CI...$(RESET)"
	@$(TURBO) run build

ci-test: ## 🤖 Tests pour CI
	@echo "$(BOLD)$(BLUE)🤖 Tests CI...$(RESET)"
	@$(TURBO) run lint
	@$(TURBO) run type-check
	@$(TURBO) run test

ci: ci-install ci-build ci-test ## 🤖 Pipeline CI complète
	@echo "$(BOLD)$(GREEN)✓ Pipeline CI réussie !$(RESET)"

# ============================================================================
# DÉVELOPPEMENT AVANCÉ
# ============================================================================

shell-mobile: ## 🐚 Ouvrir un shell dans apps/mobile
	@cd apps/mobile && $(SHELL)

shell-webapp: ## 🐚 Ouvrir un shell dans apps/webapp
	@cd apps/webapp && $(SHELL)

shell-landing: ## 🐚 Ouvrir un shell dans apps/landing
	@cd apps/landing && $(SHELL)

graph: ## 📊 Afficher le graphe de dépendances Turborepo
	@echo "$(BOLD)$(CYAN)📊 Génération du graphe Turborepo...$(RESET)"
	@$(TURBO) run build --graph

# ============================================================================
# DEBUG
# ============================================================================

debug-mobile: ## 🐛 Lancer mobile en mode debug
	@echo "$(BOLD)$(YELLOW)🐛 Mode debug mobile...$(RESET)"
	@cd apps/mobile && $(PNPM) start --clear --dev-client

debug-info: ## 🐛 Afficher les informations de debug
	@echo "$(BOLD)$(CYAN)🐛 Informations de debug$(RESET)"
	@echo ""
	@echo "$(BOLD)Node version:$(RESET)"
	@node --version
	@echo ""
	@echo "$(BOLD)pnpm version:$(RESET)"
	@$(PNPM) --version
	@echo ""
	@echo "$(BOLD)Workspaces:$(RESET)"
	@$(PNPM) list --depth=0 --recursive
	@echo ""
