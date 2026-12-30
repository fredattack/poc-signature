import React from 'react';
import { colors, layout, outline, radii } from '../theme/tokens.web';

export type IconButtonVariant = 'primary' | 'secondary' | 'ghost';

export interface IconButtonProps {
  icon: React.ReactNode;
  onClick?: () => void;
  variant?: IconButtonVariant;
  size?: 'sm' | 'md' | 'lg';
  disabled?: boolean;
  className?: string;
  ariaLabel: string;
}

const sizes = { sm: layout.touchTarget, md: 48, lg: 56 } as const;

const variantStyles: Record<IconButtonVariant, React.CSSProperties> = {
  primary: {
    backgroundColor: colors.brand.primary,
    border: outline.thin,
    color: colors.text.inverse,
  },
  secondary: {
    backgroundColor: colors.surface.card,
    border: outline.thin,
    color: colors.text.primary,
  },
  ghost: {
    backgroundColor: 'transparent',
    border: 'none',
    color: colors.text.secondary,
  },
};

export const IconButton: React.FC<IconButtonProps> = ({
  icon,
  onClick,
  variant = 'ghost',
  size = 'md',
  disabled = false,
  className = '',
  ariaLabel,
}) => (
  <button
    type="button"
    onClick={onClick}
    disabled={disabled}
    aria-label={ariaLabel}
    className={`sa-press ${className}`.trim()}
    style={{
      alignItems: 'center',
      borderRadius: radii.full,
      cursor: disabled ? 'not-allowed' : 'pointer',
      display: 'flex',
      flexShrink: 0,
      height: sizes[size],
      justifyContent: 'center',
      opacity: disabled ? 0.48 : 1,
      width: sizes[size],
      ...variantStyles[variant],
    }}
  >
    {icon}
  </button>
);
