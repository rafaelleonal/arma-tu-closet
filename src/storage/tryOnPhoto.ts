import { Platform } from 'react-native';
import * as FileSystem from 'expo-file-system/legacy';
import { copySessionPhoto } from './sessionPhotos';

/**
 * The person's own photo for the fitting room, kept so they need not take it again each time.
 * It stays in the app's private documents on this phone, outside the saved document and the
 * closet's photos, and is never sent until a fitting is confirmed. Ajustes can delete it.
 * There is no copy on web.
 */
export function savedPath(): string | undefined {
  return Platform.OS !== 'web' && FileSystem.documentDirectory
    ? `${FileSystem.documentDirectory}try-on-person/person.jpg`
    : undefined;
}

export async function hasSavedTryOnPhoto(): Promise<boolean> {
  const path = savedPath();
  if (!path) return false;
  const info = await FileSystem.getInfoAsync(path).catch(() => null);
  return !!info?.exists;
}

/**
 * Where the saved photo is, to show it. A new photo replaces the file at the same path, and images
 * are cached by address: the date after `#` makes each one its own.
 */
export async function savedTryOnPhotoUri(): Promise<string | undefined> {
  const path = savedPath();
  if (!path) return undefined;
  const info = await FileSystem.getInfoAsync(path).catch(() => null);
  return info?.exists ? `${path}#${info.modificationTime}` : undefined;
}

/** A session copy of the saved photo, so closing the session never deletes the saved one. */
export async function sessionCopyOfSavedPhoto(): Promise<string | undefined> {
  const path = savedPath();
  if (!path || !(await hasSavedTryOnPhoto())) return undefined;
  return copySessionPhoto(path);
}

/** Keeps this photo as the one the fitting room opens with, replacing the one before. */
export async function saveTryOnPhoto(uri: string): Promise<void> {
  const path = savedPath();
  if (!path || !uri.startsWith('file://')) return;
  const folder = path.slice(0, path.lastIndexOf('/') + 1);
  await FileSystem.makeDirectoryAsync(folder, { intermediates: true });
  await FileSystem.deleteAsync(path, { idempotent: true });
  await FileSystem.copyAsync({ from: uri, to: path });
}

export async function forgetTryOnPhoto(): Promise<void> {
  const path = savedPath();
  if (!path) return;
  await FileSystem.deleteAsync(path.slice(0, path.lastIndexOf('/') + 1), {
    idempotent: true,
  });
}
