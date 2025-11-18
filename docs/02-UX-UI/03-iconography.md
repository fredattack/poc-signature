# Iconography System

**SignatureApp Design System**
**Version:** 1.0.0
**Last Updated:** 2025-11-18

---

## Overview

SignatureApp uses **Phosphor Icons** as the primary icon library for consistent, modern iconography across all platforms. Phosphor provides a comprehensive set of 6,000+ icons with 6 weights, perfect for our organic and professional aesthetic.

---

## Icon Library

### Primary: Phosphor Icons

- **Library**: [Phosphor Icons](https://phosphoricons.com/)
- **React Native Package**: `phosphor-react-native`
- **Web Package**: `phosphor-react`
- **Version**: ^2.0.0
- **License**: MIT

**Why Phosphor?**
- ✅ 6,000+ icons covering all use cases
- ✅ 6 weights (Thin, Light, Regular, Bold, Fill, Duotone)
- ✅ Consistent 24×24pt base grid
- ✅ Optimized SVGs (small file size)
- ✅ Active maintenance
- ✅ Excellent React Native support

### Installation

```bash
# React Native
npm install phosphor-react-native react-native-svg

# Web
npm install phosphor-react
```

---

## Icon Sizing Scale

### Size Tokens

```typescript
export const iconSize = {
  xs: 16,    // Inline icons, compact UI
  sm: 20,    // Secondary actions, small buttons
  md: 24,    // DEFAULT - most common
  lg: 32,    // Primary actions, tab bar
  xl: 40,    // Hero icons, empty states
  '2xl': 48, // Feature illustrations
  '3xl': 64, // Large illustrations, onboarding
} as const;
```

### Usage Guidelines

| Size | Use Case | Examples |
|------|----------|----------|
| **16pt** | Inline icons, badges, tags | Status indicators, list item icons |
| **20pt** | Secondary buttons, toolbar | Edit, delete, share actions |
| **24pt** | Primary buttons, navigation | Tab bar, headers, CTAs |
| **32pt** | Large buttons, features | Camera button, signature tool |
| **40pt** | Hero sections, empty states | No signatures illustration |
| **48pt** | Onboarding, tutorials | Feature highlights |
| **64pt** | Large illustrations | Welcome screens |

---

## Icon Weights

### Weight Scale

Phosphor provides 6 weights for visual hierarchy:

```typescript
export type IconWeight = 'thin' | 'light' | 'regular' | 'bold' | 'fill' | 'duotone';
```

### Weight Usage

- **Thin (100)**: Rarely used - very subtle decorative icons
- **Light (200)**: Secondary icons, low emphasis
- **Regular (400)**: **DEFAULT** - most common weight
- **Bold (700)**: Primary actions, strong emphasis
- **Fill**: Solid filled icons - active states, selected items
- **Duotone**: Two-tone icons - feature highlights, illustrations

**Example**:

```typescript
import { Camera } from 'phosphor-react-native';

// Regular weight (default)
<Camera size={24} weight="regular" />

// Bold for emphasis
<Camera size={24} weight="bold" />

// Fill for active state
<Camera size={24} weight="fill" />
```

---

## Icon Colors

### Color Tokens

```typescript
import { colors } from '@/theme';

export const iconColors = {
  primary: colors.primary[600],      // #6B7A3F - Sage green
  secondary: colors.text.secondary,  // Secondary actions
  tertiary: colors.text.tertiary,    // Low emphasis
  inverse: colors.text.inverse,      // On dark backgrounds
  success: colors.success.base,      // Success states
  warning: colors.warning.base,      // Warning states
  error: colors.error.base,          // Error states
  info: colors.accent[400],          // Info states
} as const;
```

### Usage by Context

**Navigation**:
- Inactive: `colors.text.tertiary` (#A0A0A0)
- Active: `colors.primary[600]` (#6B7A3F)

**Actions**:
- Primary: `colors.primary[600]` (#6B7A3F)
- Secondary: `colors.text.secondary` (#6B7A3F)
- Destructive: `colors.error.base` (#C77B6B)

**Backgrounds**:
- On white: `colors.text.primary` (#2C2C2C)
- On sage green: `colors.text.inverse` (#FFFFFF)
- On dark: `colors.text.inverse` (#FFFFFF)

---

## Core Icon Mappings

### Navigation & Structure

| Icon Name | Phosphor Component | Use Case |
|-----------|-------------------|----------|
| **Home** | `House` | Home screen, dashboard |
| **Gallery** | `Images` | Signature gallery |
| **Create** | `PencilSimple` | Create new signature |
| **Camera** | `Camera`, `CameraPlus` | Camera capture |
| **Profile** | `User`, `UserCircle` | User profile |
| **Settings** | `Gear`, `Sliders` | Settings, preferences |
| **Search** | `MagnifyingGlass` | Search functionality |
| **Menu** | `List`, `DotsThree` | Navigation menu |
| **Back** | `CaretLeft` | Back navigation |
| **Close** | `X` | Close modal/screen |

### Signature Actions

| Icon Name | Phosphor Component | Use Case |
|-----------|-------------------|----------|
| **Signature** | `Signature`, `PencilLine` | Signature creation |
| **Draw** | `PencilSimple` | Drawing tool |
| **Text** | `TextT` | Text signature |
| **Upload** | `Upload`, `CloudArrowUp` | Upload signature |
| **Download** | `DownloadSimple` | Download signature |
| **Export** | `Export`, `ShareNetwork` | Export/share |
| **Copy** | `Copy` | Duplicate signature |
| **Delete** | `Trash` | Delete signature |
| **Edit** | `PencilSimple`, `NotePencil` | Edit signature |
| **Undo** | `ArrowCounterClockwise` | Undo action |
| **Redo** | `ArrowClockwise` | Redo action |

### Customization

| Icon Name | Phosphor Component | Use Case |
|-----------|-------------------|----------|
| **Color** | `Palette`, `Eyedropper` | Color picker |
| **Brush** | `PaintBrush` | Brush settings |
| **Size** | `Ruler` | Stroke width |
| **Background** | `Image` | Background image |
| **Crop** | `Crop` | Crop signature |
| **Rotate** | `ArrowsClockwise` | Rotate signature |
| **Adjust** | `Sliders` | Adjustments |

### File Operations

| Icon Name | Phosphor Component | Use Case |
|-----------|-------------------|----------|
| **Save** | `FloppyDisk` | Save signature |
| **Folder** | `Folder`, `FolderOpen` | Folder management |
| **File** | `File`, `FilePlus` | File operations |
| **Archive** | `Archive` | Archive signatures |
| **Cloud** | `Cloud`, `CloudCheck` | Cloud sync |

### Social & Sharing

| Icon Name | Phosphor Component | Use Case |
|-----------|-------------------|----------|
| **Share** | `ShareNetwork`, `Export` | Share signature |
| **Send** | `PaperPlaneTilt` | Send signature |
| **Email** | `Envelope` | Email signature |
| **Link** | `Link`, `LinkSimple` | Copy link |
| **QR Code** | `QrCode` | QR code share |

### Status & Feedback

| Icon Name | Phosphor Component | Use Case |
|-----------|-------------------|----------|
| **Success** | `CheckCircle`, `Check` | Success state |
| **Error** | `XCircle`, `Warning` | Error state |
| **Warning** | `WarningCircle` | Warning state |
| **Info** | `Info` | Information |
| **Loading** | `CircleNotch` | Loading spinner |
| **Lock** | `Lock`, `LockKey` | Locked/secure |
| **Unlock** | `LockOpen` | Unlocked |

### Miscellaneous

| Icon Name | Phosphor Component | Use Case |
|-----------|-------------------|----------|
| **Heart** | `Heart` | Favorite/like |
| **Star** | `Star` | Featured/rating |
| **Eye** | `Eye` | View/preview |
| **EyeSlash** | `EyeSlash` | Hide/private |
| **Clock** | `Clock` | History/time |
| **Calendar** | `Calendar` | Date picker |
| **Tag** | `Tag` | Labels/tags |
| **Filter** | `Funnel` | Filter options |
| **Sort** | `ArrowsDownUp` | Sort options |
| **Plus** | `Plus` | Add new |
| **Minus** | `Minus` | Remove |
| **Question** | `Question` | Help |

---

## React Native Implementation

### Basic Usage

```typescript
import React from 'react';
import { View } from 'react-native';
import { Camera, Heart, Share } from 'phosphor-react-native';
import { colors, iconSize } from '@/theme';

export const IconExample = () => {
  return (
    <View style={{ flexDirection: 'row', gap: 16 }}>
      <Camera size={iconSize.md} color={colors.primary[600]} />
      <Heart size={iconSize.md} color={colors.error.base} weight="fill" />
      <Share size={iconSize.md} color={colors.text.secondary} />
    </View>
  );
};
```

### Icon Button Component

```typescript
import React from 'react';
import { TouchableOpacity, StyleSheet } from 'react-native';
import { IconProps } from 'phosphor-react-native';
import { colors, iconSize, radius } from '@/theme';

interface IconButtonProps {
  icon: React.ComponentType<IconProps>;
  size?: number;
  onPress: () => void;
  variant?: 'primary' | 'secondary' | 'ghost';
}

export const IconButton: React.FC<IconButtonProps> = ({
  icon: Icon,
  size = iconSize.md,
  onPress,
  variant = 'ghost',
}) => {
  const buttonSize = size + 16; // Icon + padding

  return (
    <TouchableOpacity
      onPress={onPress}
      style={[
        styles.button,
        {
          width: buttonSize,
          height: buttonSize,
          borderRadius: radius.pill,
          backgroundColor: variant === 'primary'
            ? colors.primary[500]
            : variant === 'secondary'
            ? colors.background.secondary
            : 'transparent',
        },
      ]}
    >
      <Icon
        size={size}
        color={variant === 'primary' ? colors.text.inverse : colors.primary[600]}
      />
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  button: {
    alignItems: 'center',
    justifyContent: 'center',
  },
});
```

### Tab Bar Icons

```typescript
import React from 'react';
import { House, Images, User, Gear } from 'phosphor-react-native';
import { colors, iconSize } from '@/theme';

export const TabBarIcon = ({ route, focused }) => {
  const iconColor = focused ? colors.primary[600] : colors.text.tertiary;
  const iconWeight = focused ? 'fill' : 'regular';

  const icons = {
    Home: House,
    Gallery: Images,
    Profile: User,
    Settings: Gear,
  };

  const Icon = icons[route.name];

  return <Icon size={iconSize.lg} color={iconColor} weight={iconWeight} />;
};
```

---

## Web Implementation

### Basic Usage

```tsx
import { Camera, Heart, Share } from 'phosphor-react';

export const IconExample = () => {
  return (
    <div style={{ display: 'flex', gap: 16 }}>
      <Camera size={24} color="#6B7A3F" />
      <Heart size={24} color="#C77B6B" weight="fill" />
      <Share size={24} color="#6B7A3F" />
    </div>
  );
};
```

### Icon Button (Web)

```tsx
import { ComponentType } from 'react';
import { IconProps } from 'phosphor-react';

interface IconButtonProps {
  icon: ComponentType<IconProps>;
  onClick: () => void;
  variant?: 'primary' | 'secondary' | 'ghost';
}

export const IconButton = ({
  icon: Icon,
  onClick,
  variant = 'ghost'
}: IconButtonProps) => {
  return (
    <button
      onClick={onClick}
      className={`icon-button icon-button--${variant}`}
    >
      <Icon size={24} />
    </button>
  );
};
```

---

## Accessibility

### Screen Reader Labels

Always provide accessible labels for icon-only buttons:

```typescript
import { TouchableOpacity } from 'react-native';
import { Camera } from 'phosphor-react-native';

<TouchableOpacity
  accessibilityLabel="Take photo"
  accessibilityHint="Opens camera to capture signature"
  accessibilityRole="button"
>
  <Camera size={24} />
</TouchableOpacity>
```

### Decorative Icons

Mark decorative icons as hidden:

```typescript
<View accessibilityElementsHidden>
  <Heart size={16} color={colors.error.base} />
</View>
```

### Color Contrast

Ensure icon colors meet WCAG AA standards:

| Background | Icon Color | Contrast | Level |
|------------|------------|----------|-------|
| White | #6B7A3F | 4.15:1 | AA ✅ |
| White | #2C2C2C | 14.2:1 | AAA ✅ |
| #8A9A5B | #FFFFFF | 2.85:1 | ⚠️ Large only |

---

## Touch Targets

### Minimum Sizes

- **iOS**: 44pt × 44pt minimum
- **Android**: 48pt × 48pt recommended

### Implementation

```typescript
const IconButton = ({ icon: Icon, onPress }) => {
  return (
    <TouchableOpacity
      onPress={onPress}
      style={{
        width: 44,
        height: 44,
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <Icon size={24} />
    </TouchableOpacity>
  );
};
```

---

## Animation

### Loading Spinner

```typescript
import { useEffect } from 'react';
import { Animated } from 'react-native';
import { CircleNotch } from 'phosphor-react-native';

export const LoadingSpinner = () => {
  const rotation = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.loop(
      Animated.timing(rotation, {
        toValue: 1,
        duration: 1000,
        useNativeDriver: true,
      })
    ).start();
  }, []);

  const rotate = rotation.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg'],
  });

  return (
    <Animated.View style={{ transform: [{ rotate }] }}>
      <CircleNotch size={24} color={colors.primary[600]} />
    </Animated.View>
  );
};
```

### Icon Transitions

```typescript
import Animated, { FadeIn, FadeOut } from 'react-native-reanimated';
import { CheckCircle } from 'phosphor-react-native';

export const SuccessIcon = () => {
  return (
    <Animated.View entering={FadeIn} exiting={FadeOut}>
      <CheckCircle size={48} color={colors.success.base} weight="fill" />
    </Animated.View>
  );
};
```

---

## Icon Composition

### Icon with Badge

```typescript
import { View } from 'react-native';
import { Bell } from 'phosphor-react-native';

export const NotificationIcon = ({ count }) => {
  return (
    <View style={{ position: 'relative' }}>
      <Bell size={24} color={colors.text.primary} />
      {count > 0 && (
        <View style={{
          position: 'absolute',
          top: -4,
          right: -4,
          backgroundColor: colors.error.base,
          borderRadius: 10,
          width: 20,
          height: 20,
          alignItems: 'center',
          justifyContent: 'center',
        }}>
          <Text style={{ color: 'white', fontSize: 12, fontWeight: '600' }}>
            {count}
          </Text>
        </View>
      )}
    </View>
  );
};
```

### Icon with Label

```typescript
import { View, Text } from 'react-native';
import { Camera } from 'phosphor-react-native';
import { typography, spacing } from '@/theme';

export const IconWithLabel = () => {
  return (
    <View style={{ alignItems: 'center', gap: spacing.xs }}>
      <Camera size={32} color={colors.primary[600]} />
      <Text style={typography.caption}>Camera</Text>
    </View>
  );
};
```

---

## Dark Mode

Icons automatically adapt to color scheme:

```typescript
import { useTheme } from '@/theme';
import { Heart } from 'phosphor-react-native';

export const ThemedIcon = () => {
  const { colors } = useTheme();

  return (
    <Heart size={24} color={colors.text.primary} />
  );
};
```

---

## Performance

### Icon Caching

Phosphor icons are SVGs, which React Native caches automatically. No additional optimization needed.

### Bundle Size

- **Full library**: ~600KB (gzipped)
- **Tree-shaking**: Import only needed icons
- **Average app**: 10-20 icons = ~50KB

```typescript
// ✅ Good - tree-shaking works
import { Camera, Heart } from 'phosphor-react-native';

// ❌ Bad - imports entire library
import * as Icons from 'phosphor-react-native';
```

---

## Icon Grid (Quick Reference)

### Most Common Icons

```
Camera        Heart         Share         Gear
🎥           ♥             📤            ⚙️

Images        User          Trash         Plus
🖼️           👤            🗑️            ➕

Check         X             ArrowLeft     ArrowRight
✓            ✕             ←             →

Download      Upload        Edit          Search
⬇️           ⬆️            ✏️            🔍

Lock          Eye           Calendar      Clock
🔒           👁️            📅            🕐

Star          Tag           Filter        Info
⭐           🏷️            🔽            ℹ️
```

---

## Custom Icons

### When to Create Custom Icons

Only create custom icons if:
- Signature-specific visual not available in Phosphor
- Branding requirements (e.g., logo)
- Very specialized feature

### Custom Icon Template

```typescript
import Svg, { Path } from 'react-native-svg';
import { IconProps } from 'phosphor-react-native';

export const CustomIcon = ({ size = 24, color = '#000' }: IconProps) => {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d="M12 2L2 7v10c0 5.5 4.5 10 10 10s10-4.5 10-10V7l-10-5z"
        fill={color}
      />
    </Svg>
  );
};
```

---

## Testing Checklist

- [ ] Icons display correctly at all sizes (16-64pt)
- [ ] Icons have accessible labels (icon-only buttons)
- [ ] Icon colors meet WCAG AA contrast requirements
- [ ] Touch targets meet minimum 44pt × 44pt
- [ ] Icons adapt to dark mode correctly
- [ ] Animated icons perform smoothly (60fps)
- [ ] Icon weight matches context (regular vs fill)
- [ ] Icons align with text baseline
- [ ] Decorative icons hidden from screen readers

---

## Resources

- [Phosphor Icons Website](https://phosphoricons.com/)
- [Phosphor React Native GitHub](https://github.com/duongdev/phosphor-react-native)
- [Phosphor React GitHub](https://github.com/phosphor-icons/react)
- [Icon Design Guidelines (Apple)](https://developer.apple.com/design/human-interface-guidelines/icons)
- [Material Icons (Google)](https://m3.material.io/styles/icons)

---

**Last Updated:** 2025-11-18
**Version:** 1.0.0
