# Mise en page

Un écran, une idée : un objet central, une phrase courte, un fond franc.

## Espacements

| Token du code | `tokens.json` | Valeur | Usage |
| --- | --- | --- | --- |
| `micro` | `espace-1` | 4 | entre un titre et sa légende |
| `xs` | `espace-2` | 8 | entre une icône et son texte |
| `sm` | `espace-3` | 16 | marge d’écran sur mobile, entre deux éléments |
| `md` | `espace-4` | 24 | intérieur d’une carte, entre deux cartes, marge d’écran sur le web |
| `lg` | `espace-5` | 32 | entre deux groupes |
| `xl` | `espace-6` | 48 | haut et bas de page |
| `xxl` | propre au code | 64 | entre deux grandes sections |

## Repères

| | Valeur | Token |
| --- | --- | --- |
| Zone tactile | 44 | `layout.touchTarget` |
| Bouton et champ | 56 | `layout.buttonHeight`, `layout.inputHeight` |
| Barre d’onglets | 68 | `layout.tabBarHeight` |
| Tablette | 768 et plus | `breakpoints.tablet` |
| Ordinateur | 1024 et plus | `breakpoints.desktop` |

## Fonds

- Fond courant : `creme`. Cartes : `blanc`. Sélection : `sauge-100`.
- Un seul fond dominant par écran, deux accents au plus, en plus du `jaune` de la mascotte.
- Les rayons de soleil sont réservés aux moments forts, avec un élément central.
- Deux grandes sections de couleurs différentes sont séparées par un trait `ink` de 4px.

## Mobile

- Respecte les zones sûres avec `react-native-safe-area-context`, en haut comme en bas.
- La galerie est une grille de deux colonnes, avec `FlashList`.
- L’action principale reste à portée de pouce, en bas de l’écran.
- Laisse défiler un écran qui contient un formulaire : le clavier ne doit rien cacher.

## Web

- Contenu centré, 1120px de large au maximum.
- Grilles fluides : `repeat(auto-fit, minmax(280px, 1fr))`. Elles passent seules à une colonne sur téléphone.
- Les grands titres se réduisent tout seuls sur petit écran (`displayXL` et `displayL`).
- Vérifie chaque page à 375px : rien ne doit dépasser en largeur.

### Landing

La page reprend les fonds des écrans de l’app, un seul par section.

1. Barre flottante blanche, contour de 4px, bouton `ink`.
2. Haut de page : rayons jaunes, titre détouré, gros bouton « Selfie ! » (seul élément rose) qui lance l’essai.
3. Trois gestes : trois téléphones sur `creme`.
4. Mur de stars : fond nuit, polaroids inclinés de 3 à 5 degrés.
5. Fond d’écran : téléphone à gauche, choix à droite, sur `creme`.
6. Questions : cartes blanches sur `sauge-100`.
7. Liste d’attente : rayons sauge, mascotte, formulaire ou sticker « Bientôt ! ».
8. Pied de page `sauge-800`.

### Webapp

En-tête `sauge-600`, contenu sur `creme`, pied de page discret. Chaque rubrique est une carte avec sa tuile d’icône.
