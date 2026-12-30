import React from 'react';
import { colors, radii, spacing, typography } from '../theme/tokens.web';

export type BadgeVariant = 'default' | 'success' | 'warning' | 'error' | 'info';

export interface BadgeProps {
  children: React.ReactNode;
  variant?: BadgeVariant;
  size?: 'sm' | 'md';
  className?: string;
}

const variantStyles: Record<BadgeVariant, React.CSSProperties> = {
  default: {
    backgroundColor: colors.surface.backgroundTint,
    color: colors.text.secondary,
  },
  success: {
    backgroundColor: colors.feedback.success,
    color: colors.text.onDark,
  },
  warning: {
    backgroundColor: colors.feedback.warning,
    color: colors.text.onLight,
  },
  error: {
    backgroundColor: colors.feedback.critical,
    color: colors.text.onDark,
  },
  info: {
    backgroundColor: colors.feedback.info,
    color: colors.text.onLight,
  },
};

export const Badge: React.FC<BadgeProps> = ({
  children,
  variant = 'default',
  size = 'md',
  className = '',
}) => (
  <span
    className={className}
    style={{
      ...typography.caption,
      alignSelf: 'flex-start',
      borderRadius: radii.full,
      display: 'inline-flex',
      padding:
        size === 'sm' ? `2px ${spacing.xs}px` : `${spacing.micro}px 14px`,
      ...variantStyles[variant],
    }}
  >
    {children}
  </span>
);
