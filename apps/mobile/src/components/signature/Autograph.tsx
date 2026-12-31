import React from 'react';
import { StyleSheet } from 'react-native';
import { Image, View } from '@/components/design/native';
import Svg, { Defs, Pattern, Rect } from 'react-native-svg';
import type { CanvasSize, Signature } from '@signature/shared/types';
import { palette } from '@signature/ui/theme';
import { frameOf, inkedPaths } from '@/lib/edit';
import { fitInside } from '@/lib/strokes';
import type { ExportVariant } from '@/services/export/signature-image';
import { AutographLayers } from './AutographLayers';

interface AutographProps {
  drawing: Pick<
    Signature,
    'canvasSize' | 'paths' | 'photoPath' | 'backgroundColor' | 'edit'
  > & { signatureImagePath?: string };
  variant?: ExportVariant;
  size: CanvasSize;
}

/** An autograph: photo, strokes, or both. */
export const Autograph = ({
  drawing,
  variant = 'signed',
  size,
}: AutographProps) => {
  const { canvasSize, paths, photoPath, backgroundColor, edit } = drawing;

  // Without its strokes, only the image made at the time is left
  if (!canvasSize || !paths?.length) {
    return (
      <Image
        source={{ uri: drawing.signatureImagePath }}
        style={size}
        resizeMode="contain"
      />
    );
  }
  return (
    <View
      style={[
        styles.frame,
        size,
        !photoPath && { backgroundColor: backgroundColor ?? palette.blanc },
      ]}
    >
      {photoPath && variant === 'signature' && <Checkerboard />}
      <AutographLayers
        canvasSize={canvasSize}
        width={fitInside(frameOf(canvasSize, edit), size).width}
        paths={variant === 'photo' ? [] : inkedPaths(drawing)}
        edit={edit}
        photoUri={variant === 'signature' ? undefined : photoPath}
      />
    </View>
  );
};

/** What image editors show for a transparent background. */
const Checkerboard = () => (
  <Svg width="100%" height="100%" style={StyleSheet.absoluteFill}>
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
    <Rect width="100%" height="100%" fill="url(#checkerboard)" />
  </Svg>
);

const styles = StyleSheet.create({
  frame: {
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
});
