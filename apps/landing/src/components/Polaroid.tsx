import type { CSSProperties, ReactNode } from 'react';
import { colors, radii, shadows } from '@signature/ui/theme/web';
import { signatureHalo } from '../styles';

interface PolaroidProps {
  selfie?: string;
  signature?: string;
  alt?: string;
  caption?: ReactNode;
  /** Drawn over the photo. */
  children?: ReactNode;
  style?: CSSProperties;
}

export default function Polaroid({
  selfie,
  signature,
  alt = '',
  caption,
  children,
  style,
}: PolaroidProps) {
  return (
    <figure
      style={{
        backgroundColor: colors.surface.card,
        borderRadius: radii.subtle,
        boxShadow: shadows.object,
        color: colors.text.primary,
        padding: '4%',
        ...style,
      }}
    >
      <div
        style={{
          aspectRatio: selfie ? '3 / 4' : '3 / 2',
          borderRadius: 4,
          overflow: 'hidden',
          position: 'relative',
        }}
      >
        {selfie && (
          <img
            src={selfie}
            alt={alt}
            draggable={false}
            style={{
              display: 'block',
              height: '100%',
              objectFit: 'cover',
              objectPosition: 'bottom',
              width: '100%',
            }}
          />
        )}
        {signature && (
          <img
            src={signature}
            alt={selfie ? '' : alt}
            draggable={false}
            style={{
              filter: selfie ? signatureHalo : undefined,
              left: '6%',
              position: 'absolute',
              top: selfie ? '68%' : '28%',
              transform: 'rotate(-8deg)',
              width: '88%',
            }}
          />
        )}
        {children}
      </div>
      <figcaption style={{ minHeight: 24, paddingTop: '4%' }}>
        {caption}
      </figcaption>
    </figure>
  );
}
