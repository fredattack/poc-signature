import React, { useId } from 'react';
import {
  colors,
  contour,
  layout,
  radii,
  spacing,
  typography,
} from '../theme/tokens.web';

export interface InputProps {
  label?: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  error?: string;
  disabled?: boolean;
  type?: 'text' | 'email' | 'password' | 'number';
  autoComplete?: string;
  className?: string;
  rows?: number;
}

export const Input: React.FC<InputProps> = ({
  label,
  value,
  onChange,
  placeholder,
  error,
  disabled = false,
  type = 'text',
  autoComplete,
  className = '',
  rows,
}) => {
  const id = useId();
  const errorId = `${id}-error`;

  const field = {
    id,
    value,
    placeholder,
    disabled,
    autoComplete,
    onChange: (
      event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
    ) => onChange(event.target.value),
    'aria-invalid': error ? true : undefined,
    'aria-describedby': error ? errorId : undefined,
    style: {
      ...typography.body,
      backgroundColor: disabled
        ? colors.surface.backgroundTint
        : colors.surface.card,
      border: `${contour.thin}px solid ${
        error ? colors.feedback.critical : colors.border.contour
      }`,
      borderRadius: radii.mild,
      color: colors.text.primary,
      minHeight: layout.inputHeight,
      opacity: disabled ? 0.64 : 1,
      padding: `${spacing.xs}px ${spacing.sm}px`,
      resize: rows ? 'vertical' : 'none',
      width: '100%',
    } as React.CSSProperties,
  };

  return (
    <div className={className} style={{ marginBottom: spacing.md }}>
      {label && (
        <label
          htmlFor={id}
          style={{
            ...typography.caption,
            color: colors.text.secondary,
            display: 'block',
            marginBottom: spacing.xs,
          }}
        >
          {label}
        </label>
      )}

      {rows ? (
        <textarea rows={rows} {...field} />
      ) : (
        <input type={type} {...field} />
      )}

      {error && (
        <div
          id={errorId}
          style={{
            ...typography.caption,
            color: colors.feedback.critical,
            marginTop: spacing.micro,
          }}
        >
          {error}
        </div>
      )}
    </div>
  );
};
