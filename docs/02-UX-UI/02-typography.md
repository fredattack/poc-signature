# Typography System

**SignatureApp Design System**
**Version:** 1.0.0
**Last Updated:** 2025-11-18

---

## Overview

The SignatureApp typography system is built on platform-native fonts to ensure optimal readability and performance. We use SF Pro Display on iOS, Roboto on Android, and Inter as a web fallback.

---

## Font Families

### Primary Font Stack

```typescript
fontFamily: Platform.select({
  ios: 'SF Pro Display',
  android: 'Roboto',
  default: 'Inter',
})
```

### Why Platform-Native Fonts?

- **Performance**: No font loading overhead
- **Consistency**: Users expect native platform aesthetics
- **Accessibility**: Built-in support for Dynamic Type (iOS) and sp units (Android)
- **File Size**: Zero additional bundle weight

---

## Type Scale

### Headings

| Style | Desktop | Mobile | Weight | Line Height | Letter Spacing | Use Case |
|-------|---------|--------|--------|-------------|----------------|----------|
| **H1** | 40px | 32px | 600 (Semi-bold) | 1.25 (50px/40px) | -0.5pt | Hero titles, page headers |
| **H2** | 32px | 28px | 600 (Semi-bold) | 1.33 (42.5px/37.3px) | 0 | Section headings |
| **H3** | 24px | 22px | 600 (Semi-bold) | 1.4 (33.6px/30.8px) | 0 | Subsection headings |
| **H4** | 20px | 20px | 600 (Semi-bold) | 1.33 (26.6px) | 0 | Card titles, dialogs |
| **H5** | 18px | 18px | 600 (Semi-bold) | 1.44 (25.9px) | 0 | Minor headings |
| **H6** | 16px | 16px | 600 (Semi-bold) | 1.5 (24px) | 0 | Small headings, labels |

### Body Text

| Style | Desktop | Mobile | Weight | Line Height | Letter Spacing | Use Case |
|-------|---------|--------|--------|-------------|----------------|----------|
| **Body L** | 18px | 17px | 400 (Regular) | 1.41 (25.4px/24px) | 0 | Large paragraphs |
| **Body M** | 16px | 15px | 400 (Regular) | 1.47 (23.5px/22px) | 0 | Default body text (most common) |
| **Body S** | 14px | 14px | 400 (Regular) | 1.38 (19.3px) | 0.2pt | Small body text |
| **Caption** | 12px | 12px | 400 (Regular) | 1.33 (16px) | 0.3pt | Captions, timestamps, metadata |

### Specialized Styles

| Style | Size | Weight | Use Case |
|-------|------|--------|----------|
| **Button** | 16px | 600 (Semi-bold) | Button labels, CTAs |
| **Link** | 16px | 500 (Medium) | Inline links, navigation |
| **Label** | 14px | 500 (Medium) | Form labels, input labels |
| **Overline** | 12px | 600 (Semi-bold) | Eyebrows, category labels (uppercase) |

---

## Font Weights

### Weight Scale

```typescript
export const fontWeights = {
  regular: '400',
  medium: '500',
  semiBold: '600',
  bold: '700',
} as const;
```

### Usage Guidelines

- **Regular (400)**: Body text, paragraphs, captions, descriptions
- **Medium (500)**: Form labels, navigation links, secondary emphasis
- **Semi-bold (600)**: All headings (H1-H6), button labels, strong emphasis
- **Bold (700)**: Use sparingly - only for critical alerts or very strong emphasis

**Rule**: Never use weights below 400 (Light, Thin) as they reduce readability on small screens.

---

## React Native Implementation

### Typography Presets

```typescript
// /src/theme/typography.ts

import { Platform, TextStyle } from 'react-native';

export const fontFamily = {
  default: Platform.select({
    ios: 'SF Pro Display',
    android: 'Roboto',
    default: 'Inter',
  }),
} as const;

export const fontWeights = {
  regular: '400',
  medium: '500',
  semiBold: '600',
  bold: '700',
} as const;

export const typography = {
  // Headings
  h1: {
    fontFamily: fontFamily.default,
    fontSize: 32,
    fontWeight: '600' as TextStyle['fontWeight'],
    lineHeight: 40,
    letterSpacing: -0.5,
  },
  h2: {
    fontFamily: fontFamily.default,
    fontSize: 28,
    fontWeight: '600' as TextStyle['fontWeight'],
    lineHeight: 37.3,
    letterSpacing: 0,
  },
  h3: {
    fontFamily: fontFamily.default,
    fontSize: 22,
    fontWeight: '600' as TextStyle['fontWeight'],
    lineHeight: 30.8,
    letterSpacing: 0,
  },

  // Body
  bodyL: {
    fontFamily: fontFamily.default,
    fontSize: 17,
    fontWeight: '400' as TextStyle['fontWeight'],
    lineHeight: 24,
    letterSpacing: 0,
  },
  bodyM: {
    fontFamily: fontFamily.default,
    fontSize: 15,
    fontWeight: '400' as TextStyle['fontWeight'],
    lineHeight: 23,
    letterSpacing: 0,
  },
  bodyS: {
    fontFamily: fontFamily.default,
    fontSize: 14,
    fontWeight: '400' as TextStyle['fontWeight'],
    lineHeight: 19.3,
    letterSpacing: 0.2,
  },

  // Specialized
  button: {
    fontFamily: fontFamily.default,
    fontSize: 16,
    fontWeight: '600' as TextStyle['fontWeight'],
    lineHeight: 22.4,
    letterSpacing: 0,
  },
  caption: {
    fontFamily: fontFamily.default,
    fontSize: 12,
    fontWeight: '400' as TextStyle['fontWeight'],
    lineHeight: 16,
    letterSpacing: 0.3,
  },
} as const;
```

### Usage in Components

```typescript
import React from 'react';
import { Text } from 'react-native';
import { typography } from '@/theme';

export const MyComponent = () => {
  return (
    <>
      <Text style={typography.h1}>My Signatures</Text>
      <Text style={typography.bodyM}>
        Create and manage your digital signatures.
      </Text>
      <Text style={typography.caption}>Last updated 5 minutes ago</Text>
    </>
  );
};
```

---

## Dynamic Type Support

### iOS Dynamic Type

SignatureApp supports iOS Dynamic Type for accessibility. Users can adjust text size in Settings → Accessibility → Display & Text Size.

**Testing Scales**:
- Small (85%)
- Default (100%)
- Large (130%)
- Extra Large (160%)
- Accessibility sizes (200%+)

**Implementation**:

```typescript
import { Text } from 'react-native';

// Automatically scales with user preferences
<Text style={typography.bodyM}>
  This text respects user's Dynamic Type settings
</Text>
```

### Android sp Units

Android uses scalable pixels (sp) for text. Our React Native implementation automatically uses sp for all fontSize values.

**Testing**:
- Settings → Display → Font size
- Test at: Small, Default, Large, Largest scales

---

## Line Height & Spacing

### Line Height Formula

```typescript
lineHeight = fontSize × ratio
```

**Ratios by Style**:
- **Headings**: 1.25-1.4 (tighter for large text)
- **Body**: 1.41-1.47 (comfortable reading)
- **Captions**: 1.33 (compact for small text)

### Vertical Rhythm

Maintain consistent vertical spacing using the 8pt grid:

```typescript
import { spacing } from '@/theme';

<View style={{ marginBottom: spacing.md }}>
  <Text style={typography.h2}>Section Title</Text>
  <Text style={typography.bodyM}>Paragraph text...</Text>
</View>
```

---

## Letter Spacing

### Usage Guidelines

- **Negative spacing (-0.5pt)**: Large headings (H1) for tighter feel
- **Zero spacing**: Most text (H2-H6, body)
- **Positive spacing (0.2-0.3pt)**: Small text (body S, captions) for readability

**Implementation**:

```typescript
<Text style={{
  ...typography.h1,
  letterSpacing: -0.5,
}}>
  Hero Title
</Text>
```

---

## Text Colors

### Light Mode

```typescript
import { colors } from '@/theme';

const textStyles = {
  primary: { color: colors.text.primary },    // #2C2C2C (14.2:1 contrast)
  secondary: { color: colors.text.secondary }, // #6B7A3F (Sage green)
  tertiary: { color: colors.text.tertiary },   // #A0A0A0 (Light gray)
  inverse: { color: colors.text.inverse },     // #FFFFFF (on dark backgrounds)
  link: { color: colors.primary[600] },        // #6B7A3F (4.15:1 contrast)
};
```

### Dark Mode

```typescript
const darkTextStyles = {
  primary: { color: '#F5F5F5' },    // Light gray
  secondary: { color: '#A8B67D' },  // Lightened sage green
  tertiary: { color: '#8A8A8A' },   // Medium gray
  inverse: { color: '#1F1F1D' },    // Dark background
  link: { color: '#A8B67D' },       // Lightened sage green
};
```

**Auto-adaptive**:

```typescript
import { useTheme } from '@/theme';

const MyComponent = () => {
  const { colors, typography } = useTheme();

  return (
    <Text style={[typography.h1, { color: colors.text.primary }]}>
      Automatically adapts to light/dark mode
    </Text>
  );
};
```

---

## Accessibility

### Contrast Requirements (WCAG)

| Text Size | Weight | Minimum Contrast | Level |
|-----------|--------|------------------|-------|
| < 18pt | Regular | 4.5:1 | AA |
| ≥ 18pt | Regular | 3:1 | AA |
| < 14pt | Bold | 4.5:1 | AA |
| ≥ 14pt | Bold | 3:1 | AA |

### Verified Pairings

**Light Mode**:
- `#2C2C2C` on `#FFFFFF` = **14.2:1** ✅ AAA
- `#6B7A3F` on `#FFFFFF` = **4.15:1** ✅ AA (large text)
- `#FFFFFF` on `#8A9A5B` = **2.85:1** ⚠️ (decorative only)

**Dark Mode**:
- `#F5F5F5` on `#1F1F1D` = **12.8:1** ✅ AAA
- `#A8B67D` on `#1F1F1D` = **5.2:1** ✅ AA

### Maximum Line Length

- **Mobile**: 40 characters (optimal readability)
- **Tablet**: 60 characters
- **Desktop**: 75 characters

**Implementation**:

```typescript
<Text style={{
  ...typography.bodyM,
  maxWidth: 40 * 8, // 40 chars × ~8pt per char
}}>
  This paragraph won't exceed optimal line length
</Text>
```

---

## Text Alignment

### Default Alignment

- **Headings**: Left-aligned (never center unless hero)
- **Body**: Left-aligned (justified creates rivers on mobile)
- **Captions**: Left-aligned
- **Buttons**: Center-aligned

### Special Cases

```typescript
// Hero title (center)
<Text style={{
  ...typography.h1,
  textAlign: 'center',
}}>
  Welcome to SignatureApp
</Text>

// Right-aligned metadata (rare)
<Text style={{
  ...typography.caption,
  textAlign: 'right',
}}>
  5 minutes ago
</Text>
```

---

## Text Decoration

### Underlines

Only use for links:

```typescript
<Text style={{
  ...typography.bodyM,
  color: colors.primary[600],
  textDecorationLine: 'underline',
}}>
  Learn more
</Text>
```

### Strikethrough

Use for deleted or invalidated text:

```typescript
<Text style={{
  ...typography.bodyS,
  textDecorationLine: 'line-through',
  color: colors.text.tertiary,
}}>
  Old signature name
</Text>
```

---

## Uppercase & Capitalization

### Guidelines

- **Uppercase**: Overlines, eyebrows, category labels (sparingly)
- **Sentence case**: Headings, button labels (default)
- **Title case**: Avoid (inconsistent across languages)

```typescript
// Overline (uppercase)
<Text style={{
  ...typography.caption,
  fontWeight: '600',
  textTransform: 'uppercase',
  letterSpacing: 1.2,
  color: colors.text.secondary,
}}>
  Gallery
</Text>

// Heading (sentence case)
<Text style={typography.h2}>
  Recent signatures
</Text>
```

---

## Number & Date Formatting

### Tabular Numbers

Use for timestamps, counters, or aligned numbers:

```typescript
<Text style={{
  ...typography.bodyM,
  fontVariant: ['tabular-nums'],
}}>
  12:34:56
</Text>
```

### Date Formats

- **Relative**: "5 minutes ago", "Yesterday"
- **Short**: "Nov 18, 2025"
- **Long**: "November 18, 2025 at 3:45 PM"

---

## Common Patterns

### Heading with Metadata

```typescript
<View>
  <Text style={typography.h3}>Signature #42</Text>
  <Text style={[typography.caption, { color: colors.text.tertiary }]}>
    Created on Nov 18, 2025
  </Text>
</View>
```

### Label + Value

```typescript
<View>
  <Text style={[typography.bodyS, {
    color: colors.text.secondary,
    fontWeight: '600',
    marginBottom: spacing.xs,
  }]}>
    Signature Name
  </Text>
  <Text style={typography.bodyM}>Professional Signature</Text>
</View>
```

### Button Text

```typescript
<Text style={[typography.button, { color: colors.text.inverse }]}>
  Save Signature
</Text>
```

---

## Performance Optimization

### Memoize Styles

```typescript
import { useMemo } from 'react';
import { useTheme } from '@/theme';

const MyComponent = () => {
  const { colors, typography } = useTheme();

  const titleStyle = useMemo(() => [
    typography.h1,
    { color: colors.text.primary }
  ], [colors, typography]);

  return <Text style={titleStyle}>Title</Text>;
};
```

### Avoid Inline Styles

```typescript
// ❌ Bad (creates new object on every render)
<Text style={{ fontSize: 16, fontWeight: '600' }}>Hello</Text>

// ✅ Good (reuses preset)
<Text style={typography.button}>Hello</Text>
```

---

## Internationalization (i18n)

### Font Support

- **Latin**: SF Pro Display, Roboto, Inter (full support)
- **CJK**: System fonts automatically substitute
- **RTL**: Automatic alignment for Arabic, Hebrew

### RTL Support

```typescript
import { I18nManager } from 'react-native';

const textAlign = I18nManager.isRTL ? 'right' : 'left';

<Text style={{ ...typography.bodyM, textAlign }}>
  Supports RTL languages
</Text>
```

---

## Testing Checklist

- [ ] Test all text sizes at 85%, 100%, 130% scale (iOS Dynamic Type)
- [ ] Test on small screen (iPhone SE 375pt)
- [ ] Test on large screen (iPhone 14 Pro Max 428pt)
- [ ] Verify contrast ratios meet WCAG AA
- [ ] Test in both light and dark modes
- [ ] Check for text overflow/truncation
- [ ] Verify line length doesn't exceed 40 chars (mobile)
- [ ] Test with different device languages
- [ ] Verify RTL support (if applicable)

---

## Resources

- [iOS Typography Guidelines](https://developer.apple.com/design/human-interface-guidelines/typography)
- [Material Design Typography](https://m3.material.io/styles/typography)
- [WCAG Contrast Guidelines](https://www.w3.org/WAI/WCAG21/Understanding/contrast-minimum.html)
- [Inter Font](https://rsms.me/inter/)

---

**Last Updated:** 2025-11-18
**Version:** 1.0.0
