import React from 'react';
import { colors, spacing, typography, radius } from '../theme/index.web';

export interface InputProps {
  label?: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  error?: string;
  disabled?: boolean;
  type?: 'text' | 'email' | 'password' | 'number';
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
  className = '',
  rows,
}) => {
  const containerStyles: React.CSSProperties = {
    marginBottom: `${spacing.lg}px`,
  };

  const labelStyles: React.CSSProperties = {
    display: 'block',
    fontSize: '14px',
    fontWeight: 600,
    color: colors.text.secondary,
    marginBottom: `${spacing.sm}px`,
    fontFamily: typography.fontFamily.default,
  };

  const inputStyles: React.CSSProperties = {
    width: '100%',
    backgroundColor: disabled ? colors.pearl[50] : colors.background.secondary,
    borderColor: error ? colors.error.base : colors.pearl[200],
    borderWidth: error ? '2px' : '1px',
    borderStyle: 'solid',
    borderRadius: `${radius.mild}px`,
    padding: `${spacing.md}px`,
    minHeight: rows ? undefined : '56px',
    color: colors.text.primary,
    fontSize: '16px',
    fontFamily: typography.fontFamily.default,
    outline: 'none',
    transition: 'all 0.2s ease-in-out',
    resize: rows ? 'vertical' : 'none',
  };

  const errorStyles: React.CSSProperties = {
    fontSize: '12px',
    color: colors.error.base,
    marginTop: `${spacing.xs}px`,
    fontFamily: typography.fontFamily.default,
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    onChange(e.target.value);
  };

  return (
    <div className={className} style={containerStyles}>
      {label && <label style={labelStyles}>{label}</label>}

      {rows ? (
        <textarea
          value={value}
          onChange={handleChange}
          placeholder={placeholder}
          disabled={disabled}
          rows={rows}
          style={inputStyles}
        />
      ) : (
        <input
          type={type}
          value={value}
          onChange={handleChange}
          placeholder={placeholder}
          disabled={disabled}
          style={inputStyles}
        />
      )}

      {error && <div style={errorStyles}>{error}</div>}
    </div>
  );
};
