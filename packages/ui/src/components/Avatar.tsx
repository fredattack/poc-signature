import React from 'react';
import { colors, fonts, outline, radii } from '../theme/tokens.web';

export interface AvatarProps {
  imageUrl?: string;
  name: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  variant?: 'circle' | 'rounded';
  className?: string;
}

export const Avatar: React.FC<AvatarProps> = ({
  imageUrl,
  name,
  size = 'md',
  variant = 'circle',
  className = '',
}) => {
  const sizeMap = {
    sm: 32,
    md: 40,
    lg: 56,
    xl: 80,
  };

  const radiusMap = {
    circle: radii.full,
    rounded: radii.mild,
  };

  const getInitials = (name: string): string => {
    const parts = name.trim().split(' ');
    if (parts.length >= 2) {
      return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
    }
    return name.substring(0, 2).toUpperCase();
  };

  const pixelSize = sizeMap[size];

  const baseStyles: React.CSSProperties = {
    width: `${pixelSize}px`,
    height: `${pixelSize}px`,
    borderRadius: `${radiusMap[variant]}px`,
    backgroundColor: colors.brand.highlight,
    border: outline.thin,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    flexShrink: 0,
  };

  const textStyles: React.CSSProperties = {
    color: colors.text.onLight,
    fontFamily: fonts.display,
    fontWeight: 900,
    fontSize: `${pixelSize * 0.36}px`,
    userSelect: 'none',
  };

  const imageStyles: React.CSSProperties = {
    width: '100%',
    height: '100%',
    objectFit: 'cover',
  };

  return (
    <div className={className} style={baseStyles}>
      {imageUrl ? (
        <img src={imageUrl} alt={name} style={imageStyles} />
      ) : (
        <span style={textStyles}>{getInitials(name)}</span>
      )}
    </div>
  );
};
