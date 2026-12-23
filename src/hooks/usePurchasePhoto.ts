import { useEffect, useRef, useState } from 'react';
import { Platform } from 'react-native';
import * as FileSystem from 'expo-file-system/legacy';
import { isPickerCopy } from '../storage/pickerCache';
import * as ImagePicker from 'expo-image-picker';
import {
  adoptSessionPhoto,
  discardSessionPhotos,
} from '../storage/sessionPhotos';

export type PickPhoto = (
  source: 'camera' | 'library',
  purpose: 'purchase' | 'label',
) => Promise<ImagePicker.ImagePickerResult>;
/** Local, temporary candidate photo. Only picker-created cache files are adopted. */
export function usePurchasePhoto(
  initialUri?: string,
  purpose: 'purchase' | 'label' = 'purchase',
  picker?: PickPhoto,
) {
  // A restored snapshot belongs to its caller; only newly adopted files are owned here.
  const [uri, setUri] = useState<string | undefined>(initialUri);
  const [source, setSource] = useState<'camera' | 'library'>();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<'permission' | 'unavailable'>();
  const current = useRef<string | undefined>(undefined);
  const generation = useRef(0);
  const active = useRef(true);
  const picking = useRef(false);

  useEffect(() => {
    active.current = true;
    const invalidate = () => generation.current++;
    return () => {
      active.current = false;
      invalidate();
      if (current.current) void discardSessionPhotos([current.current]);
      current.current = undefined;
    };
  }, []);

  function clear() {
    generation.current++;
    if (current.current) void discardSessionPhotos([current.current]);
    current.current = undefined;
    setUri(undefined);
    setSource(undefined);
    setError(undefined);
  }

  async function pick(source: 'camera' | 'library') {
    if (picking.current) return;
    picking.current = true;
    const version = generation.current;
    const valid = () => active.current && version === generation.current;
    setBusy(true);
    setError(undefined);
    try {
      if (source === 'camera' && Platform.OS !== 'web') {
        const permission = await ImagePicker.requestCameraPermissionsAsync();
        if (!valid()) return;
        if (!permission.granted) {
          setError('permission');
          return;
        }
      }
      const options: ImagePicker.ImagePickerOptions = {
        mediaTypes: ['images'],
        quality: 0.7,
        allowsEditing: false,
        base64: Platform.OS === 'web',
      };
      const result = await (picker
        ? picker(source, purpose)
        : launchPicker(source, options));
      if (result.canceled || !result.assets[0]) return false;
      const asset = result.assets[0];
      const next = await adoptPicked(asset, purpose);
      if (!valid()) {
        await discardSessionPhotos([next]);
        return;
      }
      if (current.current) void discardSessionPhotos([current.current]);
      current.current = next;
      setSource(source);
      setUri(next);
      return true;
    } catch {
      if (valid()) setError('unavailable');
    } finally {
      picking.current = false;
      if (active.current) setBusy(false);
    }
  }

  /** Transfer an adopted cache file to the temporary draft owner before closing. */
  function transfer() {
    current.current = undefined;
    return uri;
  }

  return { uri, source, busy, error, pick, clear, transfer };
}

async function adoptPicked(
  asset: ImagePicker.ImagePickerAsset,
  purpose: 'purchase' | 'label',
) {
  if (Platform.OS !== 'web') {
    try {
      return await adoptSessionPhoto(
        asset.uri,
        purpose === 'label' ? 'label' : 'standard',
      );
    } catch (error) {
      if (isPickerCopy(asset.uri, FileSystem.cacheDirectory)) {
        await FileSystem.deleteAsync(asset.uri, { idempotent: true }).catch(
          () => {},
        );
      }
      throw error;
    }
  }
  // Expo creates a blob URL even when base64 is requested. Release that URL
  // after converting to an in-memory data URL, including late picker responses.
  try {
    if (!asset.base64) throw new Error('Missing local image data');
    return `data:${asset.mimeType || 'image/jpeg'};base64,${asset.base64}`;
  } finally {
    if (asset.uri.startsWith('blob:')) URL.revokeObjectURL(asset.uri);
  }
}

function launchPicker(
  source: 'camera' | 'library',
  options: ImagePicker.ImagePickerOptions,
) {
  return source === 'camera'
    ? ImagePicker.launchCameraAsync(options)
    : ImagePicker.launchImageLibraryAsync(options);
}
