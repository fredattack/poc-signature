import React from 'react';
import { colors, spacing, radius, shadows } from '../theme/index.web';

export interface CardProps {
  children: React.ReactNode;
  variant?: 'elevated' | 'outlined' | 'filled';
  padding?: keyof typeof spacing;
  onClick?: () => void;
  className?: string;
  style?: React.CSSProperties;
}

export const Card: React.FC<CardProps> = ({
  children,
  variant = 'elevated',
  padding = 'md',
  onClick,
  className = '',
  style,
}) => {
  const variantStyles = {
    elevated: {
      backgroundColor: colors.background.primary,
      boxShadow: shadows.md,
      border: 'none',
    },
    outlined: {
      backgroundColor: colors.background.primary,
      boxShadow: 'none',
      border: `1px solid ${colors.pearl[200]}`,
    },
    filled: {
      backgroundColor: colors.background.secondary,
      boxShadow: 'none',
      border: 'none',
    },
  };

  const baseStyles: React.CSSProperties = {
    borderRadius: `${radius.regular}px`,
    padding: `${spacing[padding]}px`,
    overflow: 'hidden',
    cursor: onClick ? 'pointer' : 'default',
    transition: 'all 0.2s ease-in-out',
    ...variantStyles[variant],
    ...style,
  };

  const Tag = onClick ? 'div' : 'div';

  return (
    <Tag
      onClick={onClick}
      className={className}
      style={baseStyles}
      role={onClick ? 'button' : undefined}
      tabIndex={onClick ? 0 : undefined}
    >
      {children}
    </Tag>
  );
};
