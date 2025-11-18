# @signature/ui

Shared UI package for SignatureApp monorepo. Contains design system, theme configuration, and reusable components.

## 📦 What's Inside

### Theme (`/src/theme`)
- **Design Tokens**: Colors, typography, spacing, elevation, motion
- **Theme Provider**: React context for theme management
- **Color System**: Light and dark mode palettes
- **Typography**: Type scales and font configurations
- **Spacing**: Consistent spacing system

### Components (`/src/components`)
- Reusable UI components (to be added during apps migration)
- Platform-agnostic components that work on both React Native and web

## 🎨 Design System

### Colors

```typescript
import { colors, lightColors, darkColors } from '@signature/ui/theme';

// Brand colors
colors.brand.primary        // #8A9A5B (Sage Green)
colors.brand.secondary      // #D4C5B1 (Warm Beige)
colors.brand.accent         // #A8C3BC (Water Green)

// Semantic colors
colors.surface.background
colors.surface.card
colors.text.primary
colors.text.secondary
colors.feedback.success
colors.feedback.warning
colors.feedback.critical
colors.feedback.info
```

### Typography

```typescript
import { typography } from '@signature/ui/theme';

// Type scales
typography.displayL         // 32px, 700 weight
typography.displayM         // 28px, 600 weight
typography.headingL         // 24px, 600 weight
typography.headingM         // 20px, 600 weight
typography.body             // 15px, 400 weight
typography.caption          // 13px, 500 weight
typography.legal            // 12px, 400 weight
```

### Spacing

```typescript
import { spacing } from '@signature/ui/theme';

spacing.micro    // 4px
spacing.xs       // 8px
spacing.sm       // 16px
spacing.md       // 24px
spacing.lg       // 32px
spacing.xl       // 48px
spacing.xxl      // 64px
```

### Elevation (Shadows)

```typescript
import { elevation } from '@signature/ui/theme';

elevation.level0  // No shadow
elevation.level1  // Subtle shadow
elevation.level2  // Card shadow
elevation.level3  // Modal shadow
elevation.level4  // Floating element shadow
```

### Motion (Animations)

```typescript
import { motion } from '@signature/ui/theme';

motion.duration.instant      // 100ms
motion.duration.quick        // 140ms
motion.duration.standard     // 180ms
motion.duration.expressive   // 220ms

motion.easing.enter          // cubic-bezier(0.16, 1, 0.3, 1)
motion.easing.exit           // cubic-bezier(0.7, 0, 0.3, 1)
motion.easing.standard       // cubic-bezier(0.2, 0, 0, 1)
```

## 🚀 Usage

### In Mobile App (`apps/mobile`)

```typescript
import { ThemeProvider } from '@signature/ui';
import { colors, typography, spacing } from '@signature/ui/theme';

function App() {
  return (
    <ThemeProvider>
      <View style={{ padding: spacing.md }}>
        <Text style={{
          color: colors.text.primary,
          ...typography.headingL
        }}>
          Hello SignatureApp
        </Text>
      </View>
    </ThemeProvider>
  );
}
```

### In Web App (`apps/webapp`)

```typescript
import { colors, typography } from '@signature/ui/theme';

function Header() {
  return (
    <header style={{
      backgroundColor: colors.surface.background,
      padding: '24px'
    }}>
      <h1 style={{
        color: colors.text.primary,
        fontSize: typography.displayL.fontSize,
        fontWeight: typography.displayL.fontWeight
      }}>
        SignatureApp
      </h1>
    </header>
  );
}
```

## 🔧 Development

```bash
# Type check
pnpm type-check

# Lint
pnpm lint

# Lint and fix
pnpm lint:fix

# Clean build artifacts
pnpm clean
```

## 📝 Design Guidelines

### Color Usage

- **Primary (Sage Green)**: Main actions, CTAs, active states
- **Secondary (Warm Beige)**: Secondary actions, backgrounds
- **Accent (Water Green)**: Highlights, info states
- **Pearl Gray**: Borders, dividers, disabled states

### Typography Hierarchy

- **Display**: Page titles, hero text
- **Heading**: Section titles, card headers
- **Body**: Main content, paragraphs
- **Caption**: Labels, metadata
- **Legal**: Fine print, disclaimers

### Spacing System

Use the spacing scale consistently:
- **Container margins**: `spacing.sm` (16px) on mobile
- **Card padding**: `spacing.md` (24px)
- **Element gaps**: `spacing.xs` (8px) for tight, `spacing.sm` (16px) for normal
- **Section spacing**: `spacing.lg` (32px) or `spacing.xl` (48px)

### Dark Mode

Theme automatically supports dark mode:
- Use `ThemeProvider` for dynamic theme switching
- Use `getColors(isDark)` helper to get appropriate color palette
- All design tokens adjust automatically

## 🎯 Platform Compatibility

- **React Native**: Full support
- **React Web**: Full support
- **Design tokens**: Platform-agnostic (pure TypeScript objects)
- **Components**: Will use platform-specific implementations where needed

## 📚 References

- [Design System Documentation](../../docs/02-UX-UI/)
- [Figma Design Specs](../../DESIGN-SPECS-maquettes-figma.md)
- [Typography Guide](../../docs/02-UX-UI/01-typography.md)
- [Color System](../../docs/02-UX-UI/01-color-system.md)
