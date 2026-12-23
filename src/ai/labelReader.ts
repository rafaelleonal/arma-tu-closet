import { Platform } from 'react-native';
import * as FileSystem from 'expo-file-system/legacy';
import native from '../../modules/garment-label';
import { withPurchaseLabelPhoto } from '../storage/sessionPhotos';

export function canReadLabel(): boolean {
  if (Platform.OS !== 'ios') return false;
  try {
    return !!native?.isAvailable?.() && typeof native.readLabel === 'function';
  } catch {
    return false;
  }
}

/** Local text only: callers must confirm attributes and discard lines on exit. */
export async function readLabel(uri: string): Promise<string[]> {
  if (!canReadLabel() || !native?.readLabel)
    throw new Error('LabelReaderUnavailable');
  const folder = FileSystem.cacheDirectory
    ? `${FileSystem.cacheDirectory}try-on/`
    : undefined;
  // usePurchasePhoto adopts picker images into this session cache. No document,
  // remote URL, data URL or arbitrary picker path may reach the native reader.
  if (
    !folder ||
    !uri.startsWith(folder) ||
    !/^label-[0-9]+-[a-z0-9]+\.(jpg|png|webp|heic)$/.test(
      uri.slice(folder.length),
    )
  )
    throw new Error('LabelReaderInvalidPhoto');
  try {
    const lines = await native.readLabel(uri);
    if (
      !Array.isArray(lines) ||
      lines.length > 100 ||
      lines.some((line) => typeof line !== 'string' || line.length > 500)
    )
      throw new Error('InvalidLabelResult');
    return lines;
  } catch {
    // Never propagate a native exception containing a private path or OCR text.
    throw new Error('LabelReaderFailed');
  }
}

/** Reuses the selected purchase photo without transferring or changing its ownership. */
export async function readPurchaseLabel(uri: string): Promise<string[]> {
  if (!canReadLabel()) throw new Error('LabelReaderUnavailable');
  try {
    return await withPurchaseLabelPhoto(uri, readLabel);
  } catch {
    throw new Error('LabelReaderFailed');
  }
}
