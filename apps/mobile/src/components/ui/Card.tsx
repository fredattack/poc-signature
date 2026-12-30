import React, { useMemo } from 'react';
import { StyleSheet, View, ViewStyle } from 'react-native';
import { useThemeTokens } from '@signature/ui/theme';

export interface CardProps {
  children: React.ReactNode;
  style?: ViewStyle;
  padding?: 'none' | 'small' | 'medium' | 'large';
  elevated?: boolean;
}

export const Card: React.FC<CardProps> = ({
  children,
  style,
  padding = 'medium',
  elevated = true,
}) => {
  const theme = useThemeTokens();
  const styles = useMemo(() => createStyles(theme), [theme]);

  const cardStyles = [
    styles.card,
    elevated && styles.elevated,
    padding === 'none' && styles.paddingNone,
    padding === 'small' && styles.paddingSmall,
    padding === 'medium' && styles.paddingMedium,
    padding === 'large' && styles.paddingLarge,
    style,
  ];

  return <View style={cardStyles}>{children}</View>;
};

const createStyles = ({
  colors,
  tokens,
}: ReturnType<typeof useThemeTokens>) => {
  const elevation = tokens.elevation.level2;

  return StyleSheet.create({
    card: {
      backgroundColor: colors.surface.card,
      borderColor: colors.border.contour,
      borderRadius: tokens.radii.regular,
      borderWidth: tokens.contour.thin,
    },
    elevated: {
      ...elevation,
    },
    paddingLarge: {
      padding: tokens.spacing.md,
    },
    paddingMedium: {
      padding: tokens.spacing.sm,
    },
    paddingNone: {
      padding: 0,
    },
    paddingSmall: {
      padding: tokens.spacing.xs,
    },
  });
};
