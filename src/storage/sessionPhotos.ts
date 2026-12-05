import { Platform } from 'react-native';
import * as FileSystem from 'expo-file-system/legacy';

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
export async function adoptSessionPhoto(uri: string): Promise<string> {
  const folder = directory();
  if (!folder || !uri.startsWith('file://')) return uri;
  await FileSystem.makeDirectoryAsync(folder, { intermediates: true });
  const extension =
    /\.(png|webp|heic)$/i.exec(uri)?.[0].toLowerCase() ?? '.jpg';
  const path = `${folder}${Date.now()}-${Math.random().toString(36).slice(2)}${extension}`;
  await FileSystem.moveAsync({ from: uri, to: path });
  return path;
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
