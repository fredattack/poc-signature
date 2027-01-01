import * as MediaLibrary from 'expo-media-library/legacy';
import * as Sharing from 'expo-sharing';

/** Open the share sheet of the phone. Resolves when it closes. */
export const shareImage = async (uri: string): Promise<void> => {
  const isPng = uri.endsWith('.png');
  await Sharing.shareAsync(uri, {
    mimeType: isPng ? 'image/png' : 'image/jpeg',
    UTI: isPng ? 'public.png' : 'public.jpeg',
  });
};

/**
 * Save an image to Photos. Asks only for the right to add, never to read.
 * Returns false when the person refuses.
 */
export const saveToPhotos = async (uri: string): Promise<boolean> => {
  const { granted } = await MediaLibrary.requestPermissionsAsync(true);
  if (!granted) {
    return false;
  }
  await MediaLibrary.saveToLibraryAsync(uri);
  return true;
};
