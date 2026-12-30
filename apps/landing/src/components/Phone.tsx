import type { CSSProperties, ReactNode } from 'react';
import { colors, outline, shadows } from '@signature/ui/theme/web';

interface PhoneProps {
  children: ReactNode;
  background?: string;
  style?: CSSProperties;
}

export default function Phone({ children, background, style }: PhoneProps) {
  return (
    <div
      style={{
        aspectRatio: '390 / 844',
        background: background ?? colors.surface.backgroundDark,
        border: outline.thick,
        borderRadius: '13% / 6%',
        borderWidth: 7,
        boxShadow: shadows.object,
        containerType: 'inline-size',
        overflow: 'hidden',
        position: 'relative',
        width: '100%',
        ...style,
      }}
    >
      {children}
      <span
        aria-hidden="true"
        style={{
          backgroundColor: colors.border.contour,
          borderRadius: 999,
          height: '3.2%',
          left: '34%',
          position: 'absolute',
          top: '1.6%',
          width: '32%',
        }}
      />
    </div>
  );
}
