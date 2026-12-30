# @signature/ui

Shared design system of the SignatureApp monorepo. The rules are in
[docs/02-UX-UI](../../docs/02-UX-UI/README.md); this package holds their code.

## Theme (`src/theme`)

| File                | For    | Content                                                                 |
| ------------------- | ------ | ----------------------------------------------------------------------- |
| `foundations.ts`    | both   | palette, colours, spacing, radii, outline widths, motion                |
| `tokens.ts`         | mobile | foundations, plus fonts, type scale and elevation for React Native      |
| `ThemeProvider.tsx` | mobile | light and dark mode, `useThemeTokens()`                                 |
| `tokens.web.ts`     | web    | foundations, plus fonts, type scale, outlines and shadows as CSS values |
| `global.css`        | web    | font files, base styles, focus and hover states                         |

Change a colour in `foundations.ts` and in `docs/02-UX-UI/tokens.json` together.
`global.css` repeats four colours, because plain CSS cannot read the tokens.

### Mobile

```tsx
import { useThemeTokens } from '@signature/ui/theme';

const { colors, tokens } = useThemeTokens();
```

### Web

```tsx
// main.tsx, once
import '@signature/ui/theme/global.css';

// Any component
import { colors, outline, spacing, typography } from '@signature/ui/theme/web';

<h1 style={{ ...typography.displayL, marginBottom: spacing.md }}>Hello</h1>;
```

## Components (`src/components`)

`Avatar`, `Badge`, `Button`, `Card`, `IconButton` and `Input`, for the web apps.
The mobile app has its own versions, with the same look, in
`apps/mobile/src/components/ui`.

```tsx
import { Button, buttonStyle } from '@signature/ui/components';

<Button variant="action">Télécharger l'app</Button>;
<a href="/help" style={buttonStyle({ variant: 'secondary' })}>
  Aide
</a>;
```

`action` is the main action of a screen: use it once per screen.

## Assets (`src/assets`)

Inter and Inter Display for the web (Latin characters only, SIL Open Font
License), the mascot, a sample selfie and a sample signature.

## Commands

```bash
pnpm type-check
```
