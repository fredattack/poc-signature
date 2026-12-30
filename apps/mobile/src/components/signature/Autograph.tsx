import React from 'react';
import { Image, StyleSheet, View } from 'react-native';
import Svg, { Defs, Pattern, Rect } from 'react-native-svg';
import type { Signature } from '@signature/shared/types';
import { palette } from '@signature/ui/theme';
import { fitInside } from '@/lib/strokes';
import type { ExportVariant } from '@/services/export/signature-image';
import { SignatureCanvas } from './SignatureCanvas';

interface AutographProps {
  drawing: Pick<
    Signature,
    'canvasSize' | 'paths' | 'photoPath' | 'backgroundColor'
  > & { signatureImagePath?: string };
  variant?: ExportVariant;
  /** Width of the frame; its height is 4/3 of it. */
  width: number;
}

/** An autograph in a 3 by 4 frame: photo, strokes, or both. */
export const Autograph = ({
  drawing,
  variant = 'signed',
  width,
}: AutographProps) => {
  const { canvasSize, paths, photoPath, backgroundColor } = drawing;
  const box = { width, height: (width * 4) / 3 };

  // Without its strokes, only the image made at the time is left
  if (!canvasSize || !paths?.length) {
    return (
      <Image
        source={{ uri: drawing.signatureImagePath }}
        style={box}
        resizeMode="contain"
      />
    );
  }
  return (
    <View
      style={[
        styles.frame,
        box,
        !photoPath && { backgroundColor: backgroundColor ?? palette.blanc },
      ]}
    >
      {photoPath && variant === 'signature' && <Checkerboard {...box} />}
      <SignatureCanvas
        canvasSize={canvasSize}
        width={fitInside(canvasSize, box).width}
        paths={variant === 'photo' ? [] : paths}
        photoUri={variant === 'signature' ? undefined : photoPath}
      />
    </View>
  );
};

/** What image editors show for a transparent background. */
const Checkerboard = ({ width, height }: { width: number; height: number }) => (
  <Svg width={width} height={height} style={StyleSheet.absoluteFill}>
    <Defs>
      <Pattern
        id="checkerboard"
        width={24}
        height={24}
        patternUnits="userSpaceOnUse"
      >
        <Rect width={24} height={24} fill={palette.blanc} />
        <Rect width={12} height={12} fill={palette.grisClair} />
        <Rect x={12} y={12} width={12} height={12} fill={palette.grisClair} />
      </Pattern>
    </Defs>
    <Rect width={width} height={height} fill="url(#checkerboard)" />
  </Svg>
);

const styles = StyleSheet.create({
  frame: {
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
});
