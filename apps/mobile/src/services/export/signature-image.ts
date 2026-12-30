import {
  ImageFormat,
  PaintStyle,
  type SkCanvas,
  Skia,
  type SkImage,
  type SkSurface,
  StrokeCap,
  StrokeJoin,
} from '@shopify/react-native-skia';
import * as FileSystem from 'expo-file-system/legacy';
import { CanvasPath, CanvasSize, Signature } from '@signature/shared/types';
import {
  HALO_OPACITY,
  haloHexFor,
  haloWidthFor,
  STROKE_HEX,
  strokesBounds,
  strokeWidthFor,
  toSmoothPath,
} from '@/lib/strokes';

/** What can be taken out of a signature. */
export type ExportVariant = 'signed' | 'photo' | 'signature';

type Drawing = Pick<
  Signature,
  'id' | 'paths' | 'canvasSize' | 'photoPath' | 'backgroundColor'
>;

const MAX_SIDE = 3200;
const SIGNATURE_SIDE = 2000;

const loadImage = async (uri: string): Promise<SkImage> => {
  const image = Skia.Image.MakeImageFromEncoded(await Skia.Data.fromURI(uri));
  if (!image) {
    throw new Error('The photo cannot be read');
  }
  return image;
};

const createSurface = (size: CanvasSize): SkSurface => {
  const surface = Skia.Surface.Make(
    Math.round(size.width),
    Math.round(size.height)
  );
  if (!surface) {
    throw new Error('The image cannot be created');
  }
  return surface;
};

const drawStroke = (
  canvas: SkCanvas,
  { points }: CanvasPath,
  hex: string,
  width: number,
  opacity = 1
) => {
  const path = Skia.Path.MakeFromSVGString(toSmoothPath(points));
  if (!path) {
    return;
  }
  const paint = Skia.Paint();
  paint.setAntiAlias(true);
  paint.setStyle(PaintStyle.Stroke);
  paint.setStrokeCap(StrokeCap.Round);
  paint.setStrokeJoin(StrokeJoin.Round);
  paint.setStrokeWidth(width);
  paint.setColor(Skia.Color(hex));
  paint.setAlphaf(opacity);
  canvas.drawPath(path, paint);
};

const drawStrokes = (
  canvas: SkCanvas,
  paths: CanvasPath[],
  canvasSize: CanvasSize
) => {
  // All the edges first: they must not cover the strokes already drawn
  for (const stroke of paths) {
    drawStroke(
      canvas,
      stroke,
      haloHexFor(stroke.color),
      haloWidthFor(canvasSize),
      HALO_OPACITY
    );
  }
  for (const stroke of paths) {
    drawStroke(
      canvas,
      stroke,
      STROKE_HEX[stroke.color],
      strokeWidthFor(canvasSize)
    );
  }
};

const writeImage = async (
  surface: SkSurface,
  name: string,
  format: ImageFormat.PNG | ImageFormat.JPEG
): Promise<string> => {
  surface.flush();
  const extension = format === ImageFormat.PNG ? 'png' : 'jpg';
  const uri = `${FileSystem.cacheDirectory}${name}.${extension}`;
  await FileSystem.writeAsStringAsync(
    uri,
    surface.makeImageSnapshot().encodeToBase64(format, 92),
    { encoding: FileSystem.EncodingType.Base64 }
  );
  return uri;
};

const renderSigned = async (drawing: Drawing): Promise<string> => {
  const { canvasSize, paths = [], photoPath } = drawing;
  if (!canvasSize) {
    throw new Error('The signature has no canvas');
  }

  const photo = photoPath ? await loadImage(photoPath) : null;
  const source = photo
    ? { width: photo.width(), height: photo.height() }
    : canvasSize;
  const longest = Math.max(source.width, source.height);
  const scale =
    (photo ? Math.min(longest, MAX_SIDE) : SIGNATURE_SIDE) / longest;
  const size = { width: source.width * scale, height: source.height * scale };

  const surface = createSurface(size);
  const canvas = surface.getCanvas();
  if (photo) {
    canvas.drawImageRect(
      photo,
      Skia.XYWHRect(0, 0, source.width, source.height),
      Skia.XYWHRect(0, 0, size.width, size.height),
      Skia.Paint()
    );
  } else {
    canvas.clear(Skia.Color(drawing.backgroundColor ?? '#FFFFFF'));
  }
  canvas.scale(size.width / canvasSize.width, size.height / canvasSize.height);
  drawStrokes(canvas, paths, canvasSize);

  return writeImage(
    surface,
    `signed-${drawing.id}`,
    photo ? ImageFormat.JPEG : ImageFormat.PNG
  );
};

/** The strokes alone, cropped, on a transparent background. */
const renderStrokes = async (drawing: Drawing): Promise<string> => {
  const { canvasSize, paths = [] } = drawing;
  const bounds =
    canvasSize && strokesBounds(paths, strokeWidthFor(canvasSize) * 2);
  if (!bounds) {
    throw new Error('The signature has no strokes');
  }

  const scale = SIGNATURE_SIDE / Math.max(bounds.width, bounds.height);
  const surface = createSurface({
    width: bounds.width * scale,
    height: bounds.height * scale,
  });
  const canvas = surface.getCanvas();
  canvas.clear(Skia.Color('transparent'));
  canvas.scale(scale, scale);
  canvas.translate(-bounds.x, -bounds.y);
  drawStrokes(canvas, paths, canvasSize);

  return writeImage(surface, `signature-${drawing.id}`, ImageFormat.PNG);
};

/** Create the image of a variant and return its file. */
export const renderSignature = async (
  drawing: Drawing,
  variant: ExportVariant
): Promise<string> => {
  if (variant === 'photo') {
    if (!drawing.photoPath) {
      throw new Error('The signature has no photo');
    }
    return drawing.photoPath;
  }
  return variant === 'signed' ? renderSigned(drawing) : renderStrokes(drawing);
};
