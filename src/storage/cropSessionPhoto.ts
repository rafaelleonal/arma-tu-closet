import { Platform } from 'react-native';
import { ImageManipulator, SaveFormat } from 'expo-image-manipulator';
import { adoptSessionPhoto } from './sessionPhotos';

/** A local edit in the session cache. Never sends a photo or changes the closet. */
export async function cropSessionPhoto(
  uri: string,
  rect: {
    originX: number;
    originY: number;
    width: number;
    height: number;
  },
): Promise<string> {
  const image = await ImageManipulator.manipulate(uri).crop(rect).renderAsync();
  const saved = await image.saveAsync({
    format: SaveFormat.JPEG,
    compress: 0.9,
    base64: Platform.OS === 'web',
  });
  return Platform.OS === 'web' && saved.base64
    ? `data:image/jpeg;base64,${saved.base64}`
    : adoptSessionPhoto(saved.uri);
}
