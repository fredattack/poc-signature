# Typographie

Deux familles : **Inter Display** pour les titres, **Inter** pour tout le reste. Les règles de style sont dans le [README](./README.md#typographie) ; ce document donne les tailles et la façon de les utiliser dans le code.

## Échelle

| Token du code | `tokens.json` | Police | Web | Mobile |
| --- | --- | --- | --- | --- |
| `displayXL` | `titre-geant` | Inter Display Black | 44 à 80px / 1 | n’existe pas |
| `displayL` | `titre-1` | Inter Display Black | 38 à 56px / 1 | 56 / 60 |
| `displayM` | `titre-2` | Inter Display Black | 36px / 1 | 36 / 40 |
| `headingL` | `titre-3` | Inter Display Black | 24px / 1.05 | 24 / 30 |
| `headingM` | `ecran-titre` | Inter Display ExtraBold | 20px / 1.2 | 20 / 26 |
| `button` | `bouton` | Inter Bold | 19px / 1.2 | 19 / 24 |
| `body` | `corps` | Inter Regular | 16px / 1.5 | 16 / 24 |
| `caption` | `legende` | Inter SemiBold | 13px / 1.4 | 13 / 18 |

Le mobile garde aussi `headingS` (comme `button`), `bodyL` (comme `body`) et `legal` (13 / 18, Regular).

## Règles

- Un seul grand titre par écran, court : deux ou trois lignes au maximum.
- Titres serrés : `-0.045em` pour les grands titres sur le web, avec un espacement des mots de `0.09em`. Sur mobile, `-3 %`, car React Native ne gère pas l’espacement des mots.
- Pas de majuscules forcées, sauf pour un sigle.
- Texte courant aligné à gauche. Centre seulement un message court.
- 13px est la plus petite taille. En dessous, reformule ou supprime.
- Sur `rose`, `indigo` et `sauge-500`, le texte `blanc` est en gras, à partir de 19px.

## Dans le code

Sur mobile, chaque graisse est une police : choisis `fontFamily`, jamais `fontWeight`.

```tsx
const { tokens } = useThemeTokens();

const styles = StyleSheet.create({
  title: {
    fontFamily: tokens.typography.headingL.fontFamily,
    fontSize: tokens.typography.headingL.fontSize,
    lineHeight: tokens.typography.headingL.lineHeight,
    letterSpacing: tokens.typography.headingL.letterSpacing,
  },
});
```

Sur le web, un token est un style complet :

```tsx
import { typography } from '@signature/ui/theme/web';

<h1 style={typography.displayL}>Mes signatures</h1>;
```

## Fichiers de police

- Mobile : `apps/mobile/assets/fonts` (`.otf`).
- Web : `packages/ui/src/assets/fonts` (`.woff2`), chargés par `global.css`. Ils sont réduits aux caractères latins, environ 28 Ko chacun.
- Inter est sous licence SIL Open Font License : garde `LICENSE-Inter.txt` à côté des fichiers.
- Les polices de signature servent aux maquettes et aux vidéos, jamais dans l’app.
