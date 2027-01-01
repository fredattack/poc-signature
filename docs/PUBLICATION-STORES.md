# Publication sur les stores

| Moment | Ce qui se passe | Ton geste |
|---|---|---|
| Un changement de l'app arrive sur `master` | Tests, compilation, puis envoi en test interne Google Play et sur TestFlight | Aucun |
| Tu veux sortir un build en public | Le build déjà essayé part en production Google Play, ou en examen chez Apple, qui le publie une fois accepté | Créer un tag, puis approuver |

Les compilations tournent sur les machines de GitHub, gratuites pour un dépôt public. Elles ne consomment pas le quota de compilations d'Expo. Expo garde seulement les clés de signature et les numéros de build.

## Travailler sur l'app

1. Partir de `master` avec une branche courte.
2. Ouvrir une PR vers `master` : les tests tournent.
3. Fusionner : les testeurs reçoivent le build si l'app ou `packages/` a changé. Un changement de la landing seule n'envoie rien.

## Sortir un build en public

Le numéro du build est dans le résumé de la compilation, dans Google Play et dans TestFlight.

```bash
git fetch origin
git tag android-15 origin/master   # ou ios-15
git push origin android-15
```

GitHub demande ensuite ton accord : onglet Actions, « Mobile, public release », « Review deployments ». Le tag choisit le build, rien n'est recompilé.

Pour Apple, le tag doit être posé sur un commit qui a le même `version` dans `app.json` que le build.

## Donner un APK à télécharger

Pour un testeur qui ne peut pas passer par Google Play. Dans GitHub, Actions, « Mobile, APK to
download », « Run workflow » sur `master`, avec le numéro d'un build déjà envoyé aux testeurs. Le
lien Expo est dans le résumé, après quelques minutes. Chaque lancement donne un nouveau lien.

C'est le fichier signé par Google : Google Play peut ensuite le mettre à jour sans désinstaller.

## Mise en route

### 1. Environnements GitHub

Dans Settings, Environments, à créer **avant** les secrets :

| Environnement | Protection |
|---|---|
| `stores-testers` | Deployment branches : `master` seulement |
| `stores-public` | Required reviewers : toi. Deployment tags : `android-*` et `ios-*` seulement |

Le dépôt est public : les secrets vont dans ces environnements, jamais dans un fichier.

### 2. Secrets

| Secret | Environnement | Où le trouver |
|---|---|---|
| `EXPO_TOKEN` | `stores-testers` | expo.dev, Account settings, Access tokens |
| `GOOGLE_PLAY_KEY` | les deux | Contenu du fichier JSON du compte de service (étape 3) |
| `APPLE_KEY`, `APPLE_KEY_ID`, `APPLE_ISSUER_ID` | les deux | App Store Connect, Users and Access, Integrations : clé d'équipe, rôle Admin. `APPLE_KEY` est le contenu du fichier `.p8` |
| `APPLE_TEAM_ID` | `stores-testers` | developer.apple.com, Membership details |

### 3. Google Play

1. Dans Google Cloud, projet `signidol` : activer « Google Play Android Developer API », créer un compte de service, puis une clé JSON.
2. Dans Google Play Console, Utilisateurs et autorisations : inviter l'adresse de ce compte sur signIdol seulement, avec le droit de publier en test et en production.
3. Créer la variable de dépôt `PUBLISH_ANDROID` avec la valeur `1` (Settings, Secrets and variables, Actions, Variables).

Tant que Google n'a pas accepté l'app une première fois, il peut n'accepter que des brouillons. Le build arrive alors en brouillon dans les tests internes, et il reste à le confirmer dans la console. Le résumé de la compilation le dit.

### 4. Apple, quand le compte est ouvert

1. Créer l'app signIdol (`be.hddev.signidol`) dans App Store Connect.
2. Une seule fois, sur le Mac, dans `apps/mobile` : `eas credentials --platform ios`, profil `stores`, pour créer le certificat de distribution.
3. Créer la variable `PUBLISH_IOS` avec la valeur `1`.

## Ce qui reste à la main

- Les textes, les images et les déclarations des fiches.
- La version visible par le public (`version` dans `app.json`), à augmenter après chaque sortie sur l'App Store.
- L'API et la landing, qui se déploient à part. Si l'app a besoin d'un changement de l'API, l'API part en premier.

## Garde-fou

Le profil `stores` de `eas.json` coupe les réglages d'essai (`EXPO_PUBLIC_SHOW_ALL`, `EXPO_PUBLIC_PLUS_CODE`). Un test échoue, et rien ne part, si quelqu'un y ajoute un réglage.
