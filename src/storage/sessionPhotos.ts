import { Platform } from 'react-native';
import * as FileSystem from 'expo-file-system/legacy';
import { ImageManipulator, SaveFormat } from 'expo-image-manipulator';

/**
 * Pictures of a fitting-room session: the person's photo, a garment photographed for the session
 * and generated results. They live in the app's private cache, apart from the closet's photos and
 * outside the saved document, and are removed when the session closes. On web they are data URLs
 * in memory and there is nothing to remove.
 */
function directory(): string | undefined {
  return Platform.OS !== 'web' && FileSystem.cacheDirectory
    ? `${FileSystem.cacheDirectory}try-on/`
    : undefined;
}

/** Only files inside the session folder are ever deleted; a closet photo never is. */
export function isSessionPhoto(uri: string, folder: string | undefined) {
  return !!folder && uri.startsWith(folder) && !uri.includes('..');
}

/** Moves a photo the picker just wrote to its own cache into the session folder. */
export async function adoptSessionPhoto(
  uri: string,
  purpose: 'label' | 'standard' = 'standard',
): Promise<string> {
  const folder = directory();
  if (!folder || !uri.startsWith('file://')) return uri;
  await FileSystem.makeDirectoryAsync(folder, { intermediates: true });
  const extension =
    /\.(png|webp|heic)$/i.exec(uri)?.[0].toLowerCase() ?? '.jpg';
  const path = newPath(
    purpose === 'label' ? folder + 'label-' : folder,
    extension,
  );
  await FileSystem.moveAsync({ from: uri, to: path });
  return path;
}

export async function copySessionPhoto(uri: string) {
  const folder = directory();
  if (!folder) return;
  await FileSystem.makeDirectoryAsync(folder, { intermediates: true });
  const to = newPath(folder, '.jpg');
  await FileSystem.copyAsync({ from: uri, to });
  return to;
}

/** A purchase image stays owned by its picker; only this OCR copy is disposable. */
export async function withPurchaseLabelPhoto<T>(
  uri: string,
  read: (copyUri: string) => Promise<T>,
): Promise<T> {
  const folder = directory();
  const match =
    folder && uri.startsWith(folder)
      ? /^[0-9]+-[a-z0-9]+\.(jpg|png|webp|heic)$/.exec(uri.slice(folder.length))
      : null;
  if (!folder || !match) throw new Error('InvalidPurchasePhoto');
  const copy = newPath(folder + 'label-', `.${match[1]}`);
  try {
    await FileSystem.copyAsync({ from: uri, to: copy });
    return await read(copy);
  } finally {
    // Also remove a partial copy after a failed copyAsync. Never delete uri.
    await FileSystem.deleteAsync(copy, { idempotent: true });
  }
}

export async function discardSessionPhotos(uris: string[]): Promise<void> {
  const folder = directory();
  await Promise.all(
    uris
      .filter((uri) => isSessionPhoto(uri, folder))
      .map((uri) =>
        FileSystem.deleteAsync(uri, { idempotent: true }).catch(() => {}),
      ),
  );
}

/** Run when the app starts: removes what a session left behind if the app was closed mid-way. */
export async function sweepSessionPhotos(): Promise<void> {
  const folder = directory();
  if (!folder) return;
  await FileSystem.deleteAsync(folder, { idempotent: true }).catch(() => {});
}

/** Longest side of a photo that leaves the phone for the fitting room. */
export const TRY_ON_PHOTO_SIDE = 1536;

function newPath(folder: string, extension: string) {
  return `${folder}${Date.now()}-${Math.random().toString(36).slice(2)}${extension}`;
}

/**
 * Re-encodes a photo before it is sent: at most 1536 px on its longest side, as a JPEG with no
 * metadata (an iPhone photo carries where it was taken). The copy the manipulator writes to its
 * own cache is removed at once; only the data URL is returned.
 */
export async function preparePhotoForUpload(uri: string): Promise<string> {
  // Decode inside the bounding box (including HEIC) instead of rendering the full
  // camera image once to measure it and again to resize it.
  const context = ImageManipulator.manipulate(uri, {
    maxWidth: TRY_ON_PHOTO_SIDE,
    maxHeight: TRY_ON_PHOTO_SIDE,
  });
  try {
    const image = await context.renderAsync();
    try {
      const saved = await image.saveAsync({
        format: SaveFormat.JPEG,
        compress: 0.85,
        base64: true,
      });
      if (Platform.OS !== 'web')
        await FileSystem.deleteAsync(saved.uri, { idempotent: true }).catch(
          () => {},
        );
      if (!saved.base64) throw new Error('No image data');
      return `data:image/jpeg;base64,${saved.base64}`;
    } finally {
      image.release();
    }
  } finally {
    context.release();
  }
}

/** Writes a returned picture into the session folder, so closing the session removes it. */
export async function keepSessionPicture(dataUrl: string): Promise<string> {
  const folder = directory();
  if (!folder) return dataUrl;
  const match = /^data:image\/(jpeg|png|webp);base64,(.+)$/.exec(dataUrl);
  if (!match) throw new Error('Not an image');
  await FileSystem.makeDirectoryAsync(folder, { intermediates: true });
  const path = newPath(folder, match[1] === 'jpeg' ? '.jpg' : `.${match[1]}`);
  await FileSystem.writeAsStringAsync(path, match[2], {
    encoding: FileSystem.EncodingType.Base64,
  });
  return path;
}
