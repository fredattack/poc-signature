# Design system SignatureApp

SignatureApp transforme une rencontre avec une star en souvenir : un selfie pris tout seul après un compte 1, 2, 3, puis signé par la star directement sur la photo. Le style est celui d’un autocollant : des aplats vifs, un contour noir épais, et tout est posé un peu de travers.

## Principes

1. **Une idée par écran.** Un objet central, une phrase courte, un fond franc.
2. **Le contour fait la marque.** Toute forme illustrée porte un contour `ink` (`contour-epais` ou `contour-fin`).
3. **Le selfie signé est le héros.** Montre d’abord la photo et la signature, ensuite le reste de l’app.
4. **Fun, jamais trompeur.** Les stars montrées sont inventées et toute projection chiffrée est signalée.

## Ton et mots

- Tutoie. Phrases courtes, rythme oral : « Un, deux, trois… clic ! », « Tes potes sont jaloux. Normal ! »
- Signature de marque : « Ton selfie. Sa signature. Votre histoire. »
- Dis « ta star », « selfie », « signature », « collection ». Évite « célébrité », « contenu », « utilisateur » face au public.
- Le nom s’écrit **SignatureApp**, en un mot, avec un S et un A majuscules.
- Un point d’exclamation par phrase au maximum.

## Couleurs

- **Marque :** `sauge-500`, `sauge-600`, `sauge-800`. **Énergie :** `rose`, `jaune`, `indigo`. **Calme :** `creme`, `sauge-100`, `beige`, `eau`. **Spectacle :** `violet` au centre vers `nuit` au bord.
- Un seul fond dominant par écran, et deux accents au plus, en plus du `jaune` de la mascotte.
- `rose` est la couleur de l’action. Ne l’utilise pas pour un bouton secondaire.
- Le dégradé `indigo`, `rose`, `ambre` est réservé à l’écran de marque.

### Lisibilité

- Texte courant : `ink` ou `sauge-800` sur fond clair ; `blanc` sur `sauge-600`, `sauge-800`, `violet` ou `nuit`.
- `blanc` sur `rose`, `indigo` ou `sauge-500` : seulement en gras à partir de 19px.
- Jamais de `blanc` sur `ambre`, `jaune`, `beige` ou `eau`, sauf dans un sous-titre avec contour `ink`.

## Typographie

- **Inter Display Black** pour les titres, sous-titres et étiquettes, serré (`-0.045em`) et incliné de `inclinaison-douce`.
- **Inter** pour l’interface, toujours droite.
- **Polices de signature** pour les maquettes et vidéos seulement. Dans l’app, la signature est le vrai tracé de la star.
- En vidéo 1080 × 1920, multiplie tailles, contours et rayons par 3.

## Illustration

- La mascotte étoile à lunettes joue toutes les stars. Les fans sont des personnages simples, souriants, aux carnations et coiffures variées.
- Traits ronds, couleurs plates, petits reflets blancs. Pas de photo réaliste ni de visage de personne réelle.
- Les emojis servent de réactions autour du téléphone (« 😮 🤯 😍 »), jamais d’icônes d’interface. L’app garde ses icônes Phosphor.

## Mise en page

- Marges et grille sur les pas `espace-1` à `espace-6`.
- Vidéo verticale : garde l’essentiel entre 15 % et 85 % de la hauteur, avec les sous-titres vers 78 %.
- Objets inclinés de 2 à 8 degrés ; l’interface réelle de l’app reste droite.

## Mouvement

- Entrée en rebond d’environ 0,4 seconde, avec un léger dépassement. Un élément à la fois, calé sur la voix.
- La signature s’écrit de gauche à droite en 1,5 seconde environ.
- Pas plus d’un flash par scène. Si l’utilisateur réduit les animations, affiche l’état final.

## Logo

L’icône actuelle est une **proposition** : un S signé, blanc sur sauge ou rose sur blanc. Laisse autour une marge égale au quart de sa largeur et n’ajoute pas de contour.

## Pour aller plus loin

- [Typographie](./02-typography.md)
- [Icônes](./03-iconography.md)
- [Composants d’interface](./04-components.md)
- [Mise en page](./05-layouts.md)
- [Éléments de marque](./composants)

## Dans le code

- `packages/ui/src/theme/foundations.ts` est la seule source des couleurs, espacements, rayons et contours, pour le mobile et le web. `tokens.ts` (mobile) et `tokens.web.ts` (web) y ajoutent polices, tailles de texte et ombres. `tokens.json` est la référence d’origine : modifie-la en même temps.
- Dans un composant mobile, lis les valeurs avec `useThemeTokens()`. Sur le web, importe-les de `@signature/ui/theme/web`. N’écris pas de couleur en dur.
- Sur mobile, choisis une police avec `fontFamily` (`fonts.bold`, `fonts.displayBlack`), jamais avec `fontWeight`.
- `<Button variant="action">` est le bouton `rose` : un seul par écran.
- Sur `eau`, `ambre` et `jaune`, le texte est `colors.text.onLight`. Sur `rose` et les fonds d’erreur, `colors.text.onDark`.
- L’écran `/theme-sandbox` montre les tokens et les composants dans l’app. Sur le web, c’est la page `/components-showcase` de la landing.
- `tokens.css`, `composants.css` et `composants/` servent aux maquettes. Les polices de signature ne sont pas dans l’app.

### Écarts assumés avec `tokens.json`

- **Erreur :** le design system ne définit pas de couleur d’erreur. L’app garde le brique `#A95C3F` de l’ancienne charte.
- **Mode sombre :** il n’est pas défini non plus. L’app le dérive de la même palette (`ink`, `sauge-800`, `sauge-500`).
- **Grands titres :** interlignes plus larges et espacement de `-3 %`, car React Native coupe les accents et ne gère pas l’espacement des mots.
- **Couleurs des signatures et des fonds d’écran :** ce sont des contenus de l’utilisateur. Leurs valeurs n’ont pas changé.
