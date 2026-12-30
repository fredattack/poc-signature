import React from 'react';
import { colors, radius, shadows } from '../theme/index.web';

export interface IconButtonProps {
  icon: React.ReactNode;
  onClick?: () => void;
  variant?: 'primary' | 'secondary' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
  disabled?: boolean;
  className?: string;
  ariaLabel: string;
}

export const IconButton: React.FC<IconButtonProps> = ({
  icon,
  onClick,
  variant = 'ghost',
  size = 'md',
  disabled = false,
  className = '',
  ariaLabel,
}) => {
  const sizeMap = {
    sm: 40,
    md: 48,
    lg: 56,
  };

  const iconSizeMap = {
    sm: 20,
    md: 24,
    lg: 32,
  };

  const variantStyles = {
    primary: {
      backgroundColor: colors.primary[500],
      color: colors.text.inverse,
      boxShadow: shadows.sm,
    },
    secondary: {
      backgroundColor: colors.background.secondary,
      color: colors.primary[600],
      boxShadow: 'none',
    },
    ghost: {
      backgroundColor: 'transparent',
      color: colors.primary[600],
      boxShadow: 'none',
    },
  };

  const baseStyles: React.CSSProperties = {
    width: `${sizeMap[size]}px`,
    height: `${sizeMap[size]}px`,
    borderRadius: `${radius.full}px`,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    border: 'none',
    cursor: disabled ? 'not-allowed' : 'pointer',
    opacity: disabled ? 0.5 : 1,
    transition: 'all 0.2s ease-in-out',
    flexShrink: 0,
    ...variantStyles[variant],
  };

  const iconStyles: React.CSSProperties = {
    width: `${iconSizeMap[size]}px`,
    height: `${iconSizeMap[size]}px`,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  };

  return (
    <button
      onClick={disabled ? undefined : onClick}
      disabled={disabled}
      className={className}
      style={baseStyles}
      aria-label={ariaLabel}
      type="button"
    >
      <span style={iconStyles}>{icon}</span>
    </button>
  );
};
