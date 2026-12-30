import React from 'react';
import { colors, spacing, typography, radius, fontFamily } from '../theme/index.web';

export interface BadgeProps {
  children: React.ReactNode;
  variant?: 'default' | 'success' | 'warning' | 'error' | 'info';
  size?: 'sm' | 'md';
  className?: string;
}

export const Badge: React.FC<BadgeProps> = ({
  children,
  variant = 'default',
  size = 'md',
  className = '',
}) => {
  const variantStyles = {
    default: {
      backgroundColor: colors.pearl[100],
      color: colors.text.primary,
    },
    success: {
      backgroundColor: colors.success.light,
      color: colors.success.dark,
    },
    warning: {
      backgroundColor: colors.warning.light,
      color: colors.warning.dark,
    },
    error: {
      backgroundColor: colors.error.light,
      color: colors.error.dark,
    },
    info: {
      backgroundColor: colors.accent[100],
      color: colors.accent[700],
    },
  };

  const sizeStyles = {
    sm: {
      padding: `${spacing.xs}px ${spacing.sm}px`,
      fontSize: '11px',
    },
    md: {
      padding: `${spacing.xs + 2}px ${spacing.sm + 4}px`,
      fontSize: '12px',
    },
  };

  const baseStyles: React.CSSProperties = {
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: `${radius.subtle}px`,
    fontWeight: 600,
    fontFamily: fontFamily.default,
    alignSelf: 'flex-start',
    lineHeight: 1.2,
    ...sizeStyles[size],
    ...variantStyles[variant],
  };

  return (
    <span className={className} style={baseStyles}>
      {children}
    </span>
  );
};
