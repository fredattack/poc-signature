# Component Library

**SignatureApp Design System**
**Version:** 1.0.0
**Last Updated:** 2025-11-18

---

## Overview

The SignatureApp component library provides production-ready, accessible UI components built with React Native. All components follow the design system tokens and support both light and dark modes.

---

## Component Architecture

### Atomic Design Principles

```
Atoms → Molecules → Organisms → Templates → Pages
```

- **Atoms**: Button, Text, Icon, Avatar
- **Molecules**: IconButton, LabeledInput, Card
- **Organisms**: SignatureCanvas, Gallery, Navigation
- **Templates**: Screen layouts
- **Pages**: Complete screens

---

## Atoms

### Button

Primary button with gradient background and generous border radius.

**Variants**: `primary`, `secondary`, `outline`, `ghost`

**Props**:
```typescript
interface ButtonProps {
  title: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
  disabled?: boolean;
  loading?: boolean;
  icon?: React.ComponentType<IconProps>;
  fullWidth?: boolean;
}
```

**Implementation**:

```typescript
import React from 'react';
import { TouchableOpacity, Text, ActivityIndicator, StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useTheme } from '@/theme';

export const Button: React.FC<ButtonProps> = ({
  title,
  onPress,
  variant = 'primary',
  size = 'md',
  disabled = false,
  loading = false,
  icon: Icon,
  fullWidth = false,
}) => {
  const { colors, spacing, typography, radius, shadows } = useTheme();

  const sizeStyles = {
    sm: { paddingHorizontal: 16, paddingVertical: 10, minHeight: 44 },
    md: { paddingHorizontal: 24, paddingVertical: 14, minHeight: 56 },
    lg: { paddingHorizontal: 32, paddingVertical: 18, minHeight: 64 },
  };

  if (variant === 'primary') {
    return (
      <TouchableOpacity
        onPress={onPress}
        disabled={disabled || loading}
        activeOpacity={0.8}
        style={[fullWidth && { width: '100%' }]}
      >
        <LinearGradient
          colors={[colors.primary[500], colors.accent[400]]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={[
            styles.button,
            sizeStyles[size],
            {
              borderRadius: radius.generous,
              opacity: disabled ? 0.5 : 1,
            },
            shadows.md,
          ]}
        >
          {loading ? (
            <ActivityIndicator color={colors.text.inverse} />
          ) : (
            <>
              {Icon && <Icon size={20} color={colors.text.inverse} />}
              <Text style={[typography.button, { color: colors.text.inverse, marginLeft: Icon ? 8 : 0 }]}>
                {title}
              </Text>
            </>
          )}
        </LinearGradient>
      </TouchableOpacity>
    );
  }

  // Similar for other variants...
};

const styles = StyleSheet.create({
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
});
```

**Usage**:

```typescript
<Button title="Save Signature" onPress={handleSave} />
<Button title="Cancel" onPress={handleCancel} variant="outline" />
<Button title="Loading" loading />
```

---

### IconButton

Circular button with icon only.

**Props**:
```typescript
interface IconButtonProps {
  icon: React.ComponentType<IconProps>;
  onPress: () => void;
  variant?: 'primary' | 'secondary' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
  disabled?: boolean;
}
```

**Implementation**:

```typescript
import React from 'react';
import { TouchableOpacity, StyleSheet } from 'react-native';
import { useTheme } from '@/theme';

export const IconButton: React.FC<IconButtonProps> = ({
  icon: Icon,
  onPress,
  variant = 'ghost',
  size = 'md',
  disabled = false,
}) => {
  const { colors, iconSize, radius, shadows } = useTheme();

  const sizeMap = {
    sm: { button: 40, icon: iconSize.sm },
    md: { button: 48, icon: iconSize.md },
    lg: { button: 56, icon: iconSize.lg },
  };

  const variantStyles = {
    primary: {
      backgroundColor: colors.primary[500],
      color: colors.text.inverse,
    },
    secondary: {
      backgroundColor: colors.background.secondary,
      color: colors.primary[600],
    },
    ghost: {
      backgroundColor: 'transparent',
      color: colors.primary[600],
    },
  };

  return (
    <TouchableOpacity
      onPress={onPress}
      disabled={disabled}
      style={[
        styles.button,
        {
          width: sizeMap[size].button,
          height: sizeMap[size].button,
          borderRadius: radius.pill,
          backgroundColor: variantStyles[variant].backgroundColor,
          opacity: disabled ? 0.5 : 1,
        },
        variant === 'primary' && shadows.sm,
      ]}
    >
      <Icon size={sizeMap[size].icon} color={variantStyles[variant].color} />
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

---

### Badge

Small status indicator or label.

**Variants**: `default`, `success`, `warning`, `error`, `info`

**Props**:
```typescript
interface BadgeProps {
  label: string;
  variant?: 'default' | 'success' | 'warning' | 'error' | 'info';
  size?: 'sm' | 'md';
}
```

**Implementation**:

```typescript
import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useTheme } from '@/theme';

export const Badge: React.FC<BadgeProps> = ({
  label,
  variant = 'default',
  size = 'md',
}) => {
  const { colors, spacing, typography, radius } = useTheme();

  const variantStyles = {
    default: { bg: colors.pearl[100], text: colors.text.primary },
    success: { bg: colors.success.light, text: colors.success.dark },
    warning: { bg: colors.warning.light, text: colors.warning.dark },
    error: { bg: colors.error.light, text: colors.error.dark },
    info: { bg: colors.accent[100], text: colors.accent[700] },
  };

  const sizeStyles = {
    sm: { paddingHorizontal: 8, paddingVertical: 4, fontSize: 11 },
    md: { paddingHorizontal: 12, paddingVertical: 6, fontSize: 12 },
  };

  return (
    <View
      style={[
        styles.badge,
        {
          backgroundColor: variantStyles[variant].bg,
          borderRadius: radius.subtle,
          paddingHorizontal: sizeStyles[size].paddingHorizontal,
          paddingVertical: sizeStyles[size].paddingVertical,
        },
      ]}
    >
      <Text
        style={[
          typography.caption,
          {
            color: variantStyles[variant].text,
            fontSize: sizeStyles[size].fontSize,
            fontWeight: '600',
          },
        ]}
      >
        {label}
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  badge: {
    alignSelf: 'flex-start',
  },
});
```

---

### Avatar

User avatar with fallback initials.

**Props**:
```typescript
interface AvatarProps {
  imageUrl?: string;
  name: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  variant?: 'circle' | 'rounded';
}
```

**Implementation**:

```typescript
import React from 'react';
import { View, Image, Text, StyleSheet } from 'react-native';
import { useTheme } from '@/theme';

export const Avatar: React.FC<AvatarProps> = ({
  imageUrl,
  name,
  size = 'md',
  variant = 'circle',
}) => {
  const { colors, typography, radius } = useTheme();

  const sizeMap = {
    sm: 32,
    md: 40,
    lg: 56,
    xl: 80,
  };

  const radiusMap = {
    circle: radius.pill,
    rounded: radius.mild,
  };

  const getInitials = (name: string) => {
    const parts = name.trim().split(' ');
    if (parts.length >= 2) {
      return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
    }
    return name.substring(0, 2).toUpperCase();
  };

  return (
    <View
      style={[
        styles.avatar,
        {
          width: sizeMap[size],
          height: sizeMap[size],
          borderRadius: radiusMap[variant],
          backgroundColor: colors.primary[200],
        },
      ]}
    >
      {imageUrl ? (
        <Image
          source={{ uri: imageUrl }}
          style={{
            width: '100%',
            height: '100%',
            borderRadius: radiusMap[variant],
          }}
        />
      ) : (
        <Text
          style={[
            typography.bodyM,
            {
              color: colors.primary[700],
              fontWeight: '600',
              fontSize: sizeMap[size] * 0.4,
            },
          ]}
        >
          {getInitials(name)}
        </Text>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  avatar: {
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
});
```

---

## Molecules

### LabeledInput

Text input with label and error state.

**Props**:
```typescript
interface LabeledInputProps {
  label: string;
  value: string;
  onChangeText: (text: string) => void;
  placeholder?: string;
  error?: string;
  disabled?: boolean;
  multiline?: boolean;
  secureTextEntry?: boolean;
}
```

**Implementation**:

```typescript
import React from 'react';
import { View, Text, TextInput, StyleSheet } from 'react-native';
import { useTheme } from '@/theme';

export const LabeledInput: React.FC<LabeledInputProps> = ({
  label,
  value,
  onChangeText,
  placeholder,
  error,
  disabled = false,
  multiline = false,
  secureTextEntry = false,
}) => {
  const { colors, spacing, typography, radius } = useTheme();

  return (
    <View style={{ marginBottom: spacing.lg }}>
      <Text
        style={[
          typography.bodyS,
          {
            color: colors.text.secondary,
            marginBottom: spacing.sm,
            fontWeight: '600',
          },
        ]}
      >
        {label}
      </Text>

      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        editable={!disabled}
        multiline={multiline}
        secureTextEntry={secureTextEntry}
        style={[
          typography.bodyM,
          {
            backgroundColor: disabled ? colors.pearl[50] : colors.background.secondary,
            borderColor: error ? colors.error.base : colors.pearl[200],
            borderWidth: error ? 2 : 1,
            borderRadius: radius.mild,
            paddingHorizontal: spacing.md,
            paddingVertical: spacing.md,
            minHeight: 56,
            color: colors.text.primary,
          },
          multiline && { minHeight: 120, textAlignVertical: 'top' },
        ]}
        placeholderTextColor={colors.text.tertiary}
      />

      {error && (
        <Text
          style={[
            typography.caption,
            {
              color: colors.error.base,
              marginTop: spacing.xs,
            },
          ]}
        >
          {error}
        </Text>
      )}
    </View>
  );
};
```

---

### Card

Container with elevation and border radius.

**Props**:
```typescript
interface CardProps {
  children: React.ReactNode;
  variant?: 'elevated' | 'outlined' | 'filled';
  padding?: keyof typeof spacing;
  onPress?: () => void;
}
```

**Implementation**:

```typescript
import React from 'react';
import { View, TouchableOpacity, StyleSheet } from 'react-native';
import { useTheme } from '@/theme';

export const Card: React.FC<CardProps> = ({
  children,
  variant = 'elevated',
  padding = 'md',
  onPress,
}) => {
  const { colors, spacing, radius, shadows } = useTheme();

  const variantStyles = {
    elevated: {
      backgroundColor: colors.background.primary,
      ...shadows.md,
    },
    outlined: {
      backgroundColor: colors.background.primary,
      borderWidth: 1,
      borderColor: colors.pearl[200],
    },
    filled: {
      backgroundColor: colors.background.secondary,
    },
  };

  const Container = onPress ? TouchableOpacity : View;

  return (
    <Container
      onPress={onPress}
      activeOpacity={onPress ? 0.9 : 1}
      style={[
        styles.card,
        {
          borderRadius: radius.regular,
          padding: spacing[padding],
        },
        variantStyles[variant],
      ]}
    >
      {children}
    </Container>
  );
};

const styles = StyleSheet.create({
  card: {
    overflow: 'hidden',
  },
});
```

---

### SignatureCard

Gallery card displaying signature preview.

**Props**:
```typescript
interface SignatureCardProps {
  signature: {
    id: string;
    imageUrl: string;
    name: string;
    createdAt: Date;
  };
  onPress: () => void;
  onDelete?: () => void;
  onShare?: () => void;
}
```

**Implementation**:

```typescript
import React from 'react';
import { View, Image, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Trash, ShareNetwork } from 'phosphor-react-native';
import { useTheme } from '@/theme';

export const SignatureCard: React.FC<SignatureCardProps> = ({
  signature,
  onPress,
  onDelete,
  onShare,
}) => {
  const { colors, spacing, typography, radius, shadows, iconSize } = useTheme();

  return (
    <TouchableOpacity
      onPress={onPress}
      activeOpacity={0.9}
      style={[
        styles.card,
        {
          backgroundColor: colors.background.primary,
          borderRadius: radius.regular,
          padding: spacing.md,
        },
        shadows.md,
      ]}
    >
      <Image
        source={{ uri: signature.imageUrl }}
        style={[
          styles.image,
          {
            borderRadius: radius.mild,
            backgroundColor: colors.background.secondary,
          },
        ]}
        resizeMode="contain"
      />

      <View style={{ marginTop: spacing.sm }}>
        <Text
          style={[typography.bodyM, { color: colors.text.primary, fontWeight: '600' }]}
          numberOfLines={1}
        >
          {signature.name}
        </Text>
        <Text
          style={[typography.caption, { color: colors.text.tertiary, marginTop: 2 }]}
          numberOfLines={1}
        >
          {new Date(signature.createdAt).toLocaleDateString()}
        </Text>
      </View>

      {(onDelete || onShare) && (
        <View style={styles.actions}>
          {onShare && (
            <TouchableOpacity onPress={onShare} style={styles.actionButton}>
              <ShareNetwork size={iconSize.sm} color={colors.text.secondary} />
            </TouchableOpacity>
          )}
          {onDelete && (
            <TouchableOpacity onPress={onDelete} style={styles.actionButton}>
              <Trash size={iconSize.sm} color={colors.error.base} />
            </TouchableOpacity>
          )}
        </View>
      )}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: {
    width: '48%',
    aspectRatio: 3 / 4,
  },
  image: {
    width: '100%',
    flex: 1,
  },
  actions: {
    position: 'absolute',
    top: 12,
    right: 12,
    flexDirection: 'row',
    gap: 8,
  },
  actionButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    alignItems: 'center',
    justifyContent: 'center',
  },
});
```

---

## Organisms

### SignatureCanvas

Drawing canvas for signature creation.

**Props**:
```typescript
interface SignatureCanvasProps {
  onComplete: (signature: string) => void;
  strokeColor?: string;
  strokeWidth?: number;
  backgroundColor?: string;
}
```

**Implementation**:

```typescript
import React, { useRef } from 'react';
import { View, StyleSheet } from 'react-native';
import { Canvas, Path, Skia, useCanvasRef } from '@shopify/react-native-skia';
import { useTheme } from '@/theme';
import { Button, IconButton } from '@/components';
import { ArrowCounterClockwise, Trash } from 'phosphor-react-native';

export const SignatureCanvas: React.FC<SignatureCanvasProps> = ({
  onComplete,
  strokeColor = '#2C2C2C',
  strokeWidth = 3,
  backgroundColor = '#FFFFFF',
}) => {
  const { colors, spacing, radius } = useTheme();
  const canvasRef = useCanvasRef();
  const paths = useRef([]);
  const [currentPath, setCurrentPath] = React.useState(null);

  const handleUndo = () => {
    paths.current.pop();
    setCurrentPath(null);
  };

  const handleClear = () => {
    paths.current = [];
    setCurrentPath(null);
  };

  const handleSave = () => {
    const image = canvasRef.current.makeImageSnapshot();
    const base64 = image.encodeToBase64();
    onComplete(`data:image/png;base64,${base64}`);
  };

  return (
    <View style={styles.container}>
      <View
        style={[
          styles.canvas,
          {
            backgroundColor,
            borderRadius: radius.mild,
            borderWidth: 2,
            borderColor: colors.pearl[200],
          },
        ]}
      >
        <Canvas
          ref={canvasRef}
          style={styles.drawingCanvas}
          onTouchStart={(e) => {
            const path = Skia.Path.Make();
            path.moveTo(e.nativeEvent.locationX, e.nativeEvent.locationY);
            setCurrentPath(path);
          }}
          onTouchMove={(e) => {
            if (currentPath) {
              currentPath.lineTo(e.nativeEvent.locationX, e.nativeEvent.locationY);
              setCurrentPath(currentPath.copy());
            }
          }}
          onTouchEnd={() => {
            if (currentPath) {
              paths.current.push(currentPath);
              setCurrentPath(null);
            }
          }}
        >
          {paths.current.map((path, index) => (
            <Path
              key={index}
              path={path}
              color={strokeColor}
              style="stroke"
              strokeWidth={strokeWidth}
              strokeCap="round"
              strokeJoin="round"
            />
          ))}
          {currentPath && (
            <Path
              path={currentPath}
              color={strokeColor}
              style="stroke"
              strokeWidth={strokeWidth}
              strokeCap="round"
              strokeJoin="round"
            />
          )}
        </Canvas>
      </View>

      <View style={styles.controls}>
        <View style={{ flexDirection: 'row', gap: spacing.sm }}>
          <IconButton icon={ArrowCounterClockwise} onPress={handleUndo} variant="secondary" />
          <IconButton icon={Trash} onPress={handleClear} variant="secondary" />
        </View>
        <Button title="Save Signature" onPress={handleSave} />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  canvas: {
    width: '100%',
    height: 400,
    overflow: 'hidden',
  },
  drawingCanvas: {
    flex: 1,
  },
  controls: {
    marginTop: 24,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
});
```

---

### ColorPicker

Color selection component.

**Props**:
```typescript
interface ColorPickerProps {
  selectedColor: string;
  onColorChange: (color: string) => void;
  presetColors?: string[];
}
```

**Implementation**:

```typescript
import React from 'react';
import { View, TouchableOpacity, StyleSheet } from 'react-native';
import { Check } from 'phosphor-react-native';
import { useTheme } from '@/theme';

const DEFAULT_COLORS = [
  '#2C2C2C', // Black
  '#6B7A3F', // Sage green
  '#3B82F6', // Blue
  '#EF4444', // Red
  '#8B5CF6', // Purple
  '#F59E0B', // Orange
];

export const ColorPicker: React.FC<ColorPickerProps> = ({
  selectedColor,
  onColorChange,
  presetColors = DEFAULT_COLORS,
}) => {
  const { colors, spacing, radius } = useTheme();

  return (
    <View style={styles.container}>
      {presetColors.map((color) => (
        <TouchableOpacity
          key={color}
          onPress={() => onColorChange(color)}
          style={[
            styles.swatch,
            {
              backgroundColor: color,
              borderRadius: radius.pill,
              borderWidth: 2,
              borderColor: selectedColor === color ? colors.primary[600] : colors.pearl[200],
            },
          ]}
        >
          {selectedColor === color && (
            <Check size={20} color="#FFFFFF" weight="bold" />
          )}
        </TouchableOpacity>
      ))}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  swatch: {
    width: 48,
    height: 48,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
```

---

### BottomSheet

Modal bottom sheet for actions and options.

**Props**:
```typescript
interface BottomSheetProps {
  isVisible: boolean;
  onClose: () => void;
  children: React.ReactNode;
  title?: string;
}
```

**Implementation**:

```typescript
import React from 'react';
import { View, Text, Modal, TouchableOpacity, StyleSheet } from 'react-native';
import { X } from 'phosphor-react-native';
import { useTheme } from '@/theme';

export const BottomSheet: React.FC<BottomSheetProps> = ({
  isVisible,
  onClose,
  children,
  title,
}) => {
  const { colors, spacing, typography, radius, shadows } = useTheme();

  return (
    <Modal
      visible={isVisible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <TouchableOpacity
        style={styles.backdrop}
        activeOpacity={1}
        onPress={onClose}
      >
        <TouchableOpacity
          activeOpacity={1}
          style={[
            styles.sheet,
            {
              backgroundColor: colors.background.primary,
              borderTopLeftRadius: radius.full,
              borderTopRightRadius: radius.full,
              padding: spacing.lg,
            },
            shadows.xl,
          ]}
        >
          <View style={styles.header}>
            <View style={[styles.handle, { backgroundColor: colors.pearl[300] }]} />
            {title && (
              <Text style={[typography.h3, { color: colors.text.primary }]}>
                {title}
              </Text>
            )}
            <TouchableOpacity onPress={onClose} style={styles.closeButton}>
              <X size={24} color={colors.text.secondary} />
            </TouchableOpacity>
          </View>

          <View style={{ marginTop: spacing.md }}>
            {children}
          </View>
        </TouchableOpacity>
      </TouchableOpacity>
    </Modal>
  );
};

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  sheet: {
    maxHeight: '80%',
  },
  header: {
    alignItems: 'center',
  },
  handle: {
    width: 40,
    height: 4,
    borderRadius: 2,
    marginBottom: 16,
  },
  closeButton: {
    position: 'absolute',
    right: 0,
    top: 0,
  },
});
```

---

## Navigation

### TabBar

Bottom navigation tab bar.

**Implementation**:

```typescript
import React from 'react';
import { View, TouchableOpacity, Text, StyleSheet } from 'react-native';
import { House, Images, User, Gear } from 'phosphor-react-native';
import { useTheme } from '@/theme';

export const TabBar = ({ state, descriptors, navigation }) => {
  const { colors, spacing, typography, iconSize } = useTheme();

  const icons = {
    Home: House,
    Gallery: Images,
    Profile: User,
    Settings: Gear,
  };

  return (
    <View
      style={[
        styles.tabBar,
        {
          backgroundColor: colors.background.primary,
          borderTopColor: colors.pearl[200],
          paddingBottom: spacing.md,
        },
      ]}
    >
      {state.routes.map((route, index) => {
        const { options } = descriptors[route.key];
        const label = options.tabBarLabel || options.title || route.name;
        const isFocused = state.index === index;

        const Icon = icons[route.name];
        const iconColor = isFocused ? colors.primary[600] : colors.text.tertiary;
        const iconWeight = isFocused ? 'fill' : 'regular';

        const onPress = () => {
          const event = navigation.emit({
            type: 'tabPress',
            target: route.key,
            canPreventDefault: true,
          });

          if (!isFocused && !event.defaultPrevented) {
            navigation.navigate(route.name);
          }
        };

        return (
          <TouchableOpacity
            key={route.key}
            onPress={onPress}
            style={styles.tab}
          >
            <Icon size={iconSize.lg} color={iconColor} weight={iconWeight} />
            <Text
              style={[
                typography.caption,
                {
                  color: iconColor,
                  fontWeight: isFocused ? '600' : '400',
                  marginTop: 4,
                },
              ]}
            >
              {label}
            </Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
};

const styles = StyleSheet.create({
  tabBar: {
    flexDirection: 'row',
    borderTopWidth: 1,
    paddingTop: 12,
  },
  tab: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
```

---

## Loading States

### Skeleton

Animated placeholder for loading content.

```typescript
import React, { useEffect, useRef } from 'react';
import { View, Animated, StyleSheet } from 'react-native';
import { useTheme } from '@/theme';

export const Skeleton = ({ width, height, borderRadius = 8 }) => {
  const { colors } = useTheme();
  const opacity = useRef(new Animated.Value(0.3)).current;

  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(opacity, {
          toValue: 1,
          duration: 1000,
          useNativeDriver: true,
        }),
        Animated.timing(opacity, {
          toValue: 0.3,
          duration: 1000,
          useNativeDriver: true,
        }),
      ])
    ).start();
  }, []);

  return (
    <Animated.View
      style={[
        styles.skeleton,
        {
          width,
          height,
          borderRadius,
          backgroundColor: colors.pearl[200],
          opacity,
        },
      ]}
    />
  );
};

const styles = StyleSheet.create({
  skeleton: {},
});
```

---

## Empty States

### EmptyState

Friendly message when no content available.

```typescript
import React from 'react';
import { View, Text } from 'react-native';
import { useTheme } from '@/theme';

export const EmptyState = ({ icon: Icon, title, description, action }) => {
  const { colors, spacing, typography, iconSize } = useTheme();

  return (
    <View style={{ alignItems: 'center', padding: spacing.xl }}>
      <Icon size={iconSize['2xl']} color={colors.text.tertiary} />
      <Text
        style={[
          typography.h3,
          { color: colors.text.primary, marginTop: spacing.lg, textAlign: 'center' },
        ]}
      >
        {title}
      </Text>
      <Text
        style={[
          typography.bodyM,
          { color: colors.text.secondary, marginTop: spacing.sm, textAlign: 'center' },
        ]}
      >
        {description}
      </Text>
      {action && <View style={{ marginTop: spacing.lg }}>{action}</View>}
    </View>
  );
};
```

---

## Testing Checklist

- [ ] All components render correctly in light and dark modes
- [ ] Touch targets meet minimum 44pt × 44pt
- [ ] Text meets WCAG AA contrast requirements
- [ ] Loading states provide feedback
- [ ] Error states display helpful messages
- [ ] Disabled states are visually distinct
- [ ] Animations run at 60fps
- [ ] Components support RTL layouts
- [ ] Screen readers announce all interactive elements

---

**Last Updated:** 2025-11-18
**Version:** 1.0.0
