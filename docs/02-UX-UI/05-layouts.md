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

1. Barre de navigation blanche, trait `ink` en bas.
2. Haut de page : rayons sauge, slogan de marque, bouton `action`, selfie signé.
3. Fonctionnalités : cartes au contour de 4px.
4. Appel final : mascotte et sticker « Bientôt ! », puis bouton `action` quand l’app sera publiée.
5. Pied de page `sauge-800`.

### Webapp

En-tête `sauge-600`, contenu sur `creme`, pied de page discret. Chaque rubrique est une carte avec sa tuile d’icône.
