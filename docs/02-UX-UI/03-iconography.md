# Icônes

Une seule bibliothèque : [Phosphor](https://phosphoricons.com). Traits ronds et simples, qui vont avec le contour `ink` du style.

## Où les trouver

| | Paquet | Utilisation |
| --- | --- | --- |
| Mobile | `phosphor-react-native` | par le composant `Icon` de `apps/mobile/src/components/ui/Icon.tsx` |
| Web | `@phosphor-icons/react` | import direct de l’icône |

```tsx
// Mobile
<Icon name="camera" size="md" color={colors.text.primary} weight="fill" />;

// Web
import { Camera } from '@phosphor-icons/react';

<Camera size={24} weight="fill" aria-hidden />;
```

Sur mobile, une nouvelle icône s’ajoute dans `ICON_MAP`, avec un nom en kebab-case. Ne passe pas par un import direct dans un écran.

## Tailles

| Nom | Taille | Usage |
| --- | --- | --- |
| `xs` | 16 | à côté d’une légende |
| `sm` | 20 | dans un champ ou un petit bouton |
| `md` | 24 | par défaut |
| `lg` | 32 | dans une tuile |
| `xl` | 40 | écran vide |

## Graisse

- `regular` : par défaut.
- `bold` : dans une tuile de couleur avec contour, pour tenir face au trait de 3px.
- `fill` : état actif, ou icône posée sur un fond plein.
- N’utilise pas `thin`, `light` ni `duotone`.

## Couleurs

- `ink` ou `sauge-800` sur fond clair, `blanc` sur `sauge-600`, `sauge-800` et `rose`.
- Toujours `ink` sur `eau`, `ambre`, `jaune` et `beige`.
- Une icône prend la couleur du texte qu’elle accompagne.

## Tuile d’icône

Sur le web, une icône qui présente une rubrique se pose dans un carré de couleur : 56 à 64px, `contour-fin`, `rayon-m`, icône `bold` en `ink`. Elle reste droite.

## Accessibilité

- Un bouton sans texte porte toujours un libellé : `ariaLabel` sur le web, `accessibilityLabel` sur mobile.
- Une icône décorative est masquée au lecteur d’écran (`aria-hidden`).
- Zone tactile de 44 × 44 au minimum, même si l’icône est plus petite.
- Une icône ne porte pas seule une information : ajoute un mot pour une erreur ou un état.

## À éviter

- Les emojis comme icônes d’interface. Ils servent de réactions autour du téléphone, dans les visuels.
- La mascotte comme icône ou comme bouton.
