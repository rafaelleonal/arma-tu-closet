import { Platform } from 'react-native';
import { imageMimeTypeFromBase64 } from '../../ai/client';
import { persistPhoto } from '../../storage/local';

/** A photo taken or chosen in the capture flow, not yet saved with the closet. */
export interface Shot {
  uri: string;
  base64?: string | null;
}

/** The camera on web returns a full data URL where the picker returns bare base64. */
function bareBase64(shot: Shot): string | undefined {
  const source =
    shot.base64 || (shot.uri.startsWith('data:') ? shot.uri : undefined);
  return source?.includes(',') ? source.split(',')[1] : source;
}

/** What an Image can show before the photo is saved. */
export function shotPreviewUri(shot: Shot): string {
  const base64 = Platform.OS === 'web' ? bareBase64(shot) : undefined;
  return base64
    ? `data:${imageMimeTypeFromBase64(base64)};base64,${base64}`
    : shot.uri;
}

/** Copies the photo next to the closet. Only called when the person saves the garment. */
export function persistShot(shot: Shot): Promise<string> {
  const base64 = bareBase64(shot);
  return persistPhoto(
    shot.uri,
    base64,
    base64 ? imageMimeTypeFromBase64(base64) : undefined,
  );
}
