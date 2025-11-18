# Layout System

**SignatureApp Design System**
**Version:** 1.0.0
**Last Updated:** 2025-11-18

---

## Overview

The SignatureApp layout system provides consistent, responsive templates for screens and page structures. All layouts follow mobile-first principles with an 8pt grid system.

---

## Layout Principles

### Mobile-First Design

1. **Design for smallest screen first** (iPhone SE 375pt)
2. **Scale up progressively** to larger screens
3. **Optimize touch interactions** (minimum 44pt targets)
4. **Consider thumb zones** for one-handed use

### 8pt Grid System

All spacing, sizing, and positioning use multiples of 4 or 8:

```typescript
export const spacing = {
  xs: 4,
  sm: 8,
  md: 16,  // Default
  lg: 24,
  xl: 32,
  '2xl': 40,
  '3xl': 48,
  '4xl': 64,
} as const;
```

---

## Screen Breakpoints

### Device Targets

```typescript
export const breakpoints = {
  // Mobile (portrait)
  mobileSm: 375,     // iPhone SE
  mobileMd: 393,     // iPhone 14 Pro
  mobileLg: 428,     // iPhone 14 Pro Max

  // Tablet (portrait)
  tablet: 768,       // iPad Mini
  tabletLg: 820,     // iPad Air

  // Desktop
  desktop: 1024,     // iPad Pro landscape, small desktop
  desktopLg: 1280,   // Medium desktop
  desktopXl: 1920,   // Large desktop
} as const;
```

### Usage

```typescript
import { Dimensions } from 'react-native';

const { width } = Dimensions.get('window');

const isMobile = width < 768;
const isTablet = width >= 768 && width < 1024;
const isDesktop = width >= 1024;
```

---

## Safe Areas

### iOS Safe Area Insets

Always respect safe areas on devices with notches or home indicators:

```typescript
import { SafeAreaView } from 'react-native-safe-area-context';

export const Screen = ({ children }) => {
  return (
    <SafeAreaView style={{ flex: 1 }}>
      {children}
    </SafeAreaView>
  );
};
```

### Custom Safe Area Provider

```typescript
import { useSafeAreaInsets } from 'react-native-safe-area-context';

export const MyComponent = () => {
  const insets = useSafeAreaInsets();

  return (
    <View style={{
      paddingTop: insets.top,
      paddingBottom: insets.bottom,
      paddingLeft: insets.left,
      paddingRight: insets.right,
    }}>
      {/* Content */}
    </View>
  );
};
```

---

## Layout Templates

### 1. Screen Container

Base layout for all screens with safe areas and padding.

```typescript
import React from 'react';
import { View, ScrollView, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '@/theme';

interface ScreenContainerProps {
  children: React.ReactNode;
  scrollable?: boolean;
  padding?: boolean;
}

export const ScreenContainer: React.FC<ScreenContainerProps> = ({
  children,
  scrollable = false,
  padding = true,
}) => {
  const { colors, spacing } = useTheme();

  const Container = scrollable ? ScrollView : View;

  return (
    <SafeAreaView
      style={[styles.safeArea, { backgroundColor: colors.background.primary }]}
    >
      <Container
        style={[
          styles.container,
          padding && {
            paddingHorizontal: spacing.screenPaddingHorizontal,
            paddingVertical: spacing.screenPaddingVertical,
          },
        ]}
        contentContainerStyle={scrollable && padding && {
          paddingHorizontal: spacing.screenPaddingHorizontal,
          paddingVertical: spacing.screenPaddingVertical,
        }}
      >
        {children}
      </Container>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  container: {
    flex: 1,
  },
});
```

**Usage**:

```typescript
<ScreenContainer scrollable>
  <Text>My Screen Content</Text>
</ScreenContainer>
```

---

### 2. Header Layout

Standard header with title and optional actions.

```typescript
import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { CaretLeft } from 'phosphor-react-native';
import { useTheme } from '@/theme';
import { IconButton } from '@/components';

interface HeaderProps {
  title: string;
  onBack?: () => void;
  rightAction?: React.ReactNode;
}

export const Header: React.FC<HeaderProps> = ({
  title,
  onBack,
  rightAction,
}) => {
  const { colors, spacing, typography } = useTheme();

  return (
    <View
      style={[
        styles.header,
        {
          backgroundColor: colors.background.primary,
          borderBottomColor: colors.pearl[200],
          paddingHorizontal: spacing.md,
          paddingVertical: spacing.sm,
        },
      ]}
    >
      {onBack && (
        <IconButton icon={CaretLeft} onPress={onBack} variant="ghost" />
      )}

      <Text
        style={[
          typography.h3,
          {
            color: colors.text.primary,
            flex: 1,
            textAlign: onBack ? 'center' : 'left',
          },
        ]}
      >
        {title}
      </Text>

      {rightAction || <View style={{ width: 48 }} />}
    </View>
  );
};

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    borderBottomWidth: 1,
    minHeight: 56,
  },
});
```

---

### 3. Gallery Grid

2-column grid for signature gallery.

```typescript
import React from 'react';
import { View, FlatList, StyleSheet } from 'react-native';
import { useTheme } from '@/theme';
import { SignatureCard } from '@/components';

interface GalleryGridProps {
  signatures: Signature[];
  onCardPress: (signature: Signature) => void;
  onCardDelete?: (signature: Signature) => void;
  onCardShare?: (signature: Signature) => void;
}

export const GalleryGrid: React.FC<GalleryGridProps> = ({
  signatures,
  onCardPress,
  onCardDelete,
  onCardShare,
}) => {
  const { spacing } = useTheme();

  return (
    <FlatList
      data={signatures}
      numColumns={2}
      keyExtractor={(item) => item.id}
      renderItem={({ item }) => (
        <SignatureCard
          signature={item}
          onPress={() => onCardPress(item)}
          onDelete={onCardDelete ? () => onCardDelete(item) : undefined}
          onShare={onCardShare ? () => onCardShare(item) : undefined}
        />
      )}
      columnWrapperStyle={styles.row}
      contentContainerStyle={{
        gap: spacing.md,
        padding: spacing.md,
      }}
    />
  );
};

const styles = StyleSheet.create({
  row: {
    justifyContent: 'space-between',
  },
});
```

---

### 4. Form Layout

Vertical form with inputs and actions.

```typescript
import React from 'react';
import { View, StyleSheet, KeyboardAvoidingView, Platform } from 'react-native';
import { useTheme } from '@/theme';

interface FormLayoutProps {
  children: React.ReactNode;
  actions?: React.ReactNode;
}

export const FormLayout: React.FC<FormLayoutProps> = ({
  children,
  actions,
}) => {
  const { spacing } = useTheme();

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      keyboardVerticalOffset={100}
    >
      <View style={[styles.form, { gap: spacing.lg }]}>
        {children}
      </View>

      {actions && (
        <View style={[styles.actions, { marginTop: spacing.xl }]}>
          {actions}
        </View>
      )}
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  form: {
    flex: 1,
  },
  actions: {
    gap: 12,
  },
});
```

---

### 5. Split View (Tablet/Desktop)

Side-by-side layout for larger screens.

```typescript
import React from 'react';
import { View, Dimensions, StyleSheet } from 'react-native';
import { useTheme } from '@/theme';

interface SplitViewProps {
  left: React.ReactNode;
  right: React.ReactNode;
  ratio?: number; // 0-1 (default 0.5 for 50/50)
}

export const SplitView: React.FC<SplitViewProps> = ({
  left,
  right,
  ratio = 0.5,
}) => {
  const { spacing } = useTheme();
  const { width } = Dimensions.get('window');

  const isTablet = width >= 768;

  if (!isTablet) {
    // Stack vertically on mobile
    return (
      <View style={styles.stack}>
        {left}
        {right}
      </View>
    );
  }

  return (
    <View style={styles.split}>
      <View style={{ flex: ratio, marginRight: spacing.md }}>
        {left}
      </View>
      <View style={{ flex: 1 - ratio }}>
        {right}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  split: {
    flexDirection: 'row',
    flex: 1,
  },
  stack: {
    flex: 1,
  },
});
```

---

## Screen Templates

### Gallery Screen

```typescript
import React from 'react';
import { View } from 'react-native';
import { Images } from 'phosphor-react-native';
import { ScreenContainer, Header, GalleryGrid, EmptyState, Button } from '@/components';

export const GalleryScreen = () => {
  const signatures = useSignatures();

  return (
    <ScreenContainer padding={false}>
      <Header
        title="My Signatures"
        rightAction={<Button title="New" onPress={handleCreate} size="sm" />}
      />

      {signatures.length === 0 ? (
        <EmptyState
          icon={Images}
          title="No signatures yet"
          description="Create your first signature to get started"
          action={<Button title="Create Signature" onPress={handleCreate} />}
        />
      ) : (
        <GalleryGrid
          signatures={signatures}
          onCardPress={handleCardPress}
          onCardDelete={handleDelete}
          onCardShare={handleShare}
        />
      )}
    </ScreenContainer>
  );
};
```

---

### Signature Editor Screen

```typescript
import React from 'react';
import { View } from 'react-native';
import { ScreenContainer, Header, SignatureCanvas, ColorPicker, Button } from '@/components';
import { useTheme } from '@/theme';

export const SignatureEditorScreen = () => {
  const { spacing } = useTheme();
  const [strokeColor, setStrokeColor] = React.useState('#2C2C2C');

  return (
    <ScreenContainer>
      <Header title="Create Signature" onBack={handleBack} />

      <View style={{ flex: 1, paddingHorizontal: spacing.md, gap: spacing.lg }}>
        <SignatureCanvas
          onComplete={handleSave}
          strokeColor={strokeColor}
        />

        <View>
          <Text style={typography.bodyS}>Stroke Color</Text>
          <ColorPicker
            selectedColor={strokeColor}
            onColorChange={setStrokeColor}
          />
        </View>
      </View>
    </ScreenContainer>
  );
};
```

---

### Profile Screen

```typescript
import React from 'react';
import { View, Text } from 'react-native';
import { ScreenContainer, Header, Avatar, Card, LabeledInput, Button } from '@/components';
import { useTheme } from '@/theme';

export const ProfileScreen = () => {
  const { spacing, typography } = useTheme();
  const user = useUser();

  return (
    <ScreenContainer scrollable>
      <Header title="Profile" />

      <View style={{ alignItems: 'center', marginVertical: spacing.xl }}>
        <Avatar
          imageUrl={user.avatarUrl}
          name={user.name}
          size="xl"
        />
        <Text style={[typography.h2, { marginTop: spacing.md }]}>
          {user.name}
        </Text>
        <Text style={typography.bodyM}>
          {user.email}
        </Text>
      </View>

      <Card padding="lg">
        <LabeledInput
          label="Full Name"
          value={user.name}
          onChangeText={handleNameChange}
        />
        <LabeledInput
          label="Email"
          value={user.email}
          onChangeText={handleEmailChange}
        />
        <Button title="Save Changes" onPress={handleSave} fullWidth />
      </Card>
    </ScreenContainer>
  );
};
```

---

## Responsive Utilities

### useResponsive Hook

```typescript
import { useState, useEffect } from 'react';
import { Dimensions } from 'react-native';

export const useResponsive = () => {
  const [dimensions, setDimensions] = useState(Dimensions.get('window'));

  useEffect(() => {
    const subscription = Dimensions.addEventListener('change', ({ window }) => {
      setDimensions(window);
    });

    return () => subscription?.remove();
  }, []);

  return {
    width: dimensions.width,
    height: dimensions.height,
    isMobile: dimensions.width < 768,
    isTablet: dimensions.width >= 768 && dimensions.width < 1024,
    isDesktop: dimensions.width >= 1024,
    isPortrait: dimensions.height > dimensions.width,
    isLandscape: dimensions.width > dimensions.height,
  };
};
```

**Usage**:

```typescript
const MyComponent = () => {
  const { isMobile, isTablet } = useResponsive();

  return (
    <View style={{
      flexDirection: isMobile ? 'column' : 'row',
      gap: isMobile ? 16 : 24,
    }}>
      {/* Content */}
    </View>
  );
};
```

---

### useOrientation Hook

```typescript
import { useState, useEffect } from 'react';
import { Dimensions } from 'react-native';

export const useOrientation = () => {
  const [orientation, setOrientation] = useState(
    Dimensions.get('window').height > Dimensions.get('window').width
      ? 'portrait'
      : 'landscape'
  );

  useEffect(() => {
    const subscription = Dimensions.addEventListener('change', ({ window }) => {
      setOrientation(
        window.height > window.width ? 'portrait' : 'landscape'
      );
    });

    return () => subscription?.remove();
  }, []);

  return orientation;
};
```

---

## Common Layout Patterns

### Center Content

```typescript
<View style={{
  flex: 1,
  alignItems: 'center',
  justifyContent: 'center',
}}>
  {/* Centered content */}
</View>
```

### Sticky Footer

```typescript
<View style={{ flex: 1 }}>
  <ScrollView style={{ flex: 1 }}>
    {/* Scrollable content */}
  </ScrollView>

  <View style={{
    padding: spacing.md,
    backgroundColor: colors.background.primary,
    borderTopWidth: 1,
    borderTopColor: colors.pearl[200],
  }}>
    <Button title="Save" onPress={handleSave} fullWidth />
  </View>
</View>
```

### Horizontal Scroll

```typescript
<ScrollView
  horizontal
  showsHorizontalScrollIndicator={false}
  contentContainerStyle={{ gap: spacing.md, paddingHorizontal: spacing.md }}
>
  {items.map(item => (
    <Card key={item.id}>{item.content}</Card>
  ))}
</ScrollView>
```

### Masonry Grid (Staggered)

```typescript
import MasonryList from '@react-native-seoul/masonry-list';

<MasonryList
  data={items}
  numColumns={2}
  renderItem={({ item }) => <Card>{item.content}</Card>}
  keyExtractor={(item) => item.id}
/>
```

---

## Spacing Scale

### Component Spacing

```typescript
export const componentSpacing = {
  // Gaps between elements
  elementGap: 8,        // Between related items
  componentGap: 16,     // Between components
  sectionGap: 32,       // Between sections

  // Padding
  cardPadding: 20,
  modalPadding: 24,
  screenPaddingHorizontal: 16,
  screenPaddingVertical: 20,

  // Touch targets
  touchTargetMin: 44,
  touchTargetComfortable: 48,
} as const;
```

---

## Z-Index Scale

### Layering

```typescript
export const zIndex = {
  base: 0,
  dropdown: 10,
  sticky: 20,
  overlay: 30,
  modal: 40,
  popover: 50,
  toast: 60,
} as const;
```

**Usage**:

```typescript
<View style={{ zIndex: zIndex.modal }}>
  <Modal />
</View>
```

---

## Accessibility

### Focus Management

```typescript
import { useRef, useEffect } from 'react';
import { TextInput } from 'react-native';

export const MyForm = () => {
  const firstInputRef = useRef<TextInput>(null);

  useEffect(() => {
    // Auto-focus first input on mount
    firstInputRef.current?.focus();
  }, []);

  return (
    <TextInput ref={firstInputRef} />
  );
};
```

### Screen Reader Navigation

```typescript
<View
  accessible
  accessibilityRole="header"
  accessibilityLabel="Settings"
>
  <Text style={typography.h1}>Settings</Text>
</View>
```

---

## Performance

### List Optimization

```typescript
import { FlatList } from 'react-native';

<FlatList
  data={items}
  renderItem={renderItem}
  keyExtractor={(item) => item.id}
  // Performance optimizations
  removeClippedSubviews
  maxToRenderPerBatch={10}
  updateCellsBatchingPeriod={50}
  initialNumToRender={10}
  windowSize={21}
  getItemLayout={(data, index) => ({
    length: ITEM_HEIGHT,
    offset: ITEM_HEIGHT * index,
    index,
  })}
/>
```

---

## Testing Checklist

- [ ] Layouts work on iPhone SE (375pt) to iPhone 14 Pro Max (428pt)
- [ ] Layouts adapt to tablet screens (768pt+)
- [ ] Safe areas respected on devices with notches
- [ ] Keyboard doesn't cover inputs (KeyboardAvoidingView)
- [ ] Scrollable content can reach all areas
- [ ] Touch targets meet 44pt minimum
- [ ] Layouts work in both portrait and landscape
- [ ] RTL layouts supported (if applicable)
- [ ] No horizontal scrolling on mobile (unless intentional)

---

## Resources

- [iOS Layout Guidelines](https://developer.apple.com/design/human-interface-guidelines/layout)
- [Material Design Layout](https://m3.material.io/foundations/layout)
- [React Native Layout Props](https://reactnative.dev/docs/layout-props)

---

**Last Updated:** 2025-11-18
**Version:** 1.0.0
