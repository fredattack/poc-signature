import React from 'react';
import {
  colors,
  layout,
  outline,
  radii,
  shadows,
  spacing,
  typography,
} from '../theme/tokens.web';

export type ButtonVariant = 'action' | 'primary' | 'secondary' | 'ghost';
export type ButtonSize = 'sm' | 'md' | 'lg';

interface ButtonLook {
  variant?: ButtonVariant;
  size?: ButtonSize;
  disabled?: boolean;
  fullWidth?: boolean;
}

export interface ButtonProps extends ButtonLook {
  children: React.ReactNode;
  type?: 'button' | 'submit';
  onClick?: () => void;
  icon?: React.ReactNode;
  className?: string;
}

const sizeStyles: Record<ButtonSize, React.CSSProperties> = {
  sm: {
    minHeight: layout.buttonHeightSmall,
    padding: `${spacing.xs}px ${spacing.sm}px`,
  },
  md: {
    minHeight: layout.buttonHeight,
    padding: `${spacing.xs}px ${spacing.md}px`,
  },
  lg: {
    minHeight: 64,
    padding: `${spacing.sm}px ${spacing.lg}px`,
  },
};

const variantStyles: Record<ButtonVariant, React.CSSProperties> = {
  action: {
    backgroundColor: colors.brand.action,
    border: `3px solid ${colors.text.onDark}`,
    borderRadius: radii.full,
    boxShadow: shadows.card,
    color: colors.text.onDark,
  },
  primary: {
    backgroundColor: colors.brand.primary,
    border: 'none',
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

/** The look of a button, for links that must look like one. */
export const buttonStyle = ({
  variant = 'primary',
  size = 'md',
  disabled = false,
  fullWidth = false,
}: ButtonLook = {}): React.CSSProperties => ({
  ...typography.button,
  // White on the action colour stays readable from 19px bold only
  fontSize:
    size === 'sm' && variant !== 'action'
      ? typography.body.fontSize
      : typography.button.fontSize,
  alignItems: 'center',
  borderRadius: radii.mild,
  cursor: disabled ? 'not-allowed' : 'pointer',
  display: 'inline-flex',
  gap: spacing.xs,
  justifyContent: 'center',
  opacity: disabled ? 0.48 : 1,
  textDecoration: 'none',
  width: fullWidth ? '100%' : 'auto',
  ...sizeStyles[size],
  ...variantStyles[variant],
});

/** `action` is the main action of a screen: one per screen. */
export const Button: React.FC<ButtonProps> = ({
  children,
  onClick,
  icon,
  className = '',
  disabled = false,
  type = 'button',
  ...look
}) => (
  <button
    type={type}
    onClick={onClick}
    disabled={disabled}
    className={`sa-press ${className}`.trim()}
    style={buttonStyle({ ...look, disabled })}
  >
    {icon && (
      <span style={{ alignItems: 'center', display: 'flex' }}>{icon}</span>
    )}
    {children}
  </button>
);
