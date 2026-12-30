import React from 'react';
import { colors, spacing, typography, radius, shadows, fontFamily } from '../theme/index.web';

export interface ButtonProps {
  children: React.ReactNode;
  onClick?: () => void;
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
  disabled?: boolean;
  fullWidth?: boolean;
  icon?: React.ReactNode;
  className?: string;
}

export const Button: React.FC<ButtonProps> = ({
  children,
  onClick,
  variant = 'primary',
  size = 'md',
  disabled = false,
  fullWidth = false,
  icon,
  className = '',
}) => {
  const sizeStyles = {
    sm: {
      padding: `${spacing.xs + 2}px ${spacing.md}px`,
      minHeight: '44px',
      fontSize: '14px',
    },
    md: {
      padding: `${spacing.sm + 6}px ${spacing.lg}px`,
      minHeight: '56px',
      fontSize: '16px',
    },
    lg: {
      padding: `${spacing.md + 2}px ${spacing.xl}px`,
      minHeight: '64px',
      fontSize: '18px',
    },
  };

  const variantStyles = {
    primary: {
      background: `linear-gradient(135deg, ${colors.primary[500]} 0%, ${colors.accent[400]} 100%)`,
      color: colors.text.inverse,
      border: 'none',
      boxShadow: shadows.md,
    },
    secondary: {
      background: colors.secondary[400],
      color: colors.text.primary,
      border: 'none',
      boxShadow: shadows.sm,
    },
    outline: {
      background: 'transparent',
      color: colors.primary[600],
      border: `2px solid ${colors.primary[500]}`,
      boxShadow: 'none',
    },
    ghost: {
      background: 'transparent',
      color: colors.primary[600],
      border: 'none',
      boxShadow: 'none',
    },
  };

  const baseStyles: React.CSSProperties = {
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: icon ? '8px' : '0',
    borderRadius: `${radius.generous}px`,
    fontWeight: 600,
    fontFamily: fontFamily.default,
    cursor: disabled ? 'not-allowed' : 'pointer',
    opacity: disabled ? 0.5 : 1,
    transition: 'all 0.2s ease-in-out',
    width: fullWidth ? '100%' : 'auto',
    textDecoration: 'none',
    ...sizeStyles[size],
    ...variantStyles[variant],
  };

  return (
    <button
      onClick={disabled ? undefined : onClick}
      disabled={disabled}
      className={className}
      style={baseStyles}
    >
      {icon && <span style={{ display: 'flex', alignItems: 'center' }}>{icon}</span>}
      {children}
    </button>
  );
};
