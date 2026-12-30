import React from 'react';
import {
  colors,
  outline,
  radii,
  shadows,
  spacing,
  type SpacingToken,
} from '../theme/tokens.web';

export type CardVariant = 'elevated' | 'outlined' | 'filled';

export interface CardProps {
  children: React.ReactNode;
  variant?: CardVariant;
  padding?: SpacingToken;
  onClick?: () => void;
  className?: string;
  style?: React.CSSProperties;
}

const variantStyles: Record<CardVariant, React.CSSProperties> = {
  elevated: {
    backgroundColor: colors.surface.card,
    boxShadow: shadows.card,
  },
  outlined: {
    backgroundColor: colors.surface.card,
  },
  filled: {
    backgroundColor: colors.surface.backgroundTint,
  },
};

/** The look of a card, for links that must look like one. */
export const cardStyle = (
  variant: CardVariant = 'elevated',
  padding: SpacingToken = 'md'
): React.CSSProperties => ({
  border: outline.thin,
  borderRadius: radii.regular,
  padding: spacing[padding],
  ...variantStyles[variant],
});

export const Card: React.FC<CardProps> = ({
  children,
  variant,
  padding,
  onClick,
  className = '',
  style,
}) => {
  const handleKeyDown = (event: React.KeyboardEvent) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      onClick?.();
    }
  };

  return (
    <div
      onClick={onClick}
      onKeyDown={onClick && handleKeyDown}
      className={`${onClick ? 'sa-lift ' : ''}${className}`.trim()}
      style={{
        ...cardStyle(variant, padding),
        cursor: onClick ? 'pointer' : undefined,
        ...style,
      }}
      role={onClick ? 'button' : undefined}
      tabIndex={onClick ? 0 : undefined}
    >
      {children}
    </div>
  );
};
