# Composants d’interface

Le mobile et le web ont chacun leur version, avec le même aspect. Les éléments de marque (sticker, photo signée, rayons, mascotte) sont décrits dans [`composants/`](./composants).

- Mobile : `apps/mobile/src/components/ui`, à voir dans l’écran `/theme-sandbox`.
- Web : `packages/ui/src/components`, à voir sur la page `/components-showcase` de la landing.

## Principes

1. Le contour `ink` de 3px entoure les cartes, les champs et les boutons secondaires.
2. L’interface reste droite. Seuls les éléments de marque sont inclinés.
3. Pas de dégradé dans un composant.
4. Les valeurs viennent des tokens : pas de couleur ni de rayon écrits en dur.

## Bouton

| Variante | Aspect | Usage |
| --- | --- | --- |
| `action` | `rose`, bord blanc, forme pilule, ombre | l’action principale, **une seule par écran** |
| `primary` | `sauge-600`, texte blanc | valider une étape |
| `secondary` | blanc, contour `ink` | autre choix |
| `ghost` | texte seul | action discrète |

- Hauteur : 56, ou 48 en petit.
- Texte de 19px gras ; 16px gras en petit, sauf pour `action` sur le web, qui reste à 19px.
- Verbe à l’infinitif : « Garder », « Télécharger l’app ».
- Désactivé : opacité de 48 %.

```tsx
// Mobile
<Button title="Garder" variant="action" onPress={save} />

// Web
<Button variant="action" onClick={save}>Garder</Button>
```

Sur le web, un lien qui ressemble à un bouton utilise `buttonStyle({ variant })`.

## Bouton icône (web)

Rond, en 44, 48 ou 56. Variantes `primary`, `secondary` et `ghost`. `ariaLabel` est obligatoire.

## Carte

- Fond blanc, contour `ink` de 3px, `rayon-l`, `ombre-carte` si elle doit ressortir.
- Web : `elevated`, `outlined` (sans ombre) et `filled` (fond `sauge-100`). Un lien en forme de carte utilise `cardStyle()`.
- Mobile : `elevated={false}` retire l’ombre ; `padding` vaut `none`, `small`, `medium` ou `large`.
- Une carte de collection ou de présentation peut prendre le contour de 4px et `rayon-xl`.

## Champ

- Fond blanc, contour `ink`, `rayon-m`, hauteur de 56. Le libellé est toujours visible.
- Erreur : contour et message en brique `#A95C3F`. Le message dit quoi corriger.

## Badge

Pilule de 13px semi-gras.

| État | Fond | Texte |
| --- | --- | --- |
| Succès | `sauge-600` | `blanc` |
| Attention | `ambre` | `ink` |
| Erreur | brique `#A95C3F` | `blanc` |
| Information | `eau` | `ink` |

## Avatar (web)

Photo, ou initiales en Inter Display Black sur `jaune`. Contour `ink`. Tailles : 32, 40, 56 et 80.

## Autres composants mobiles

`Checkbox`, `Toggle`, `Modal`, `Toast`, `Divider`, `SyncStatusBadge` et `Icon` suivent les mêmes règles. Leurs propriétés sont dans leur fichier.

## États et accessibilité

- Appui : le composant se réduit brièvement. Sur le web, l’effet disparaît si la personne réduit les animations.
- Focus au clavier : contour `ink` de 3px, ou `blanc` sur fond sombre (classe `sa-on-dark`).
- Zone tactile de 44 au minimum.
- Un état ne repose jamais sur la couleur seule.
