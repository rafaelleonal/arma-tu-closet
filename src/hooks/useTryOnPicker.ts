import { useState, type RefObject } from 'react';
import { Platform } from 'react-native';
import { imageMimeTypeFromBase64 } from '../ai/client';
import {
  cameraPermission,
  launchPicker,
} from '../components/item-editor/localPhoto';
import {
  adoptSessionPhoto,
  discardSessionPhotos,
} from '../storage/sessionPhotos';
import type { TryOnPhotoProblem } from './useTryOn';
export function useTryOnPicker(active: RefObject<boolean>) {
  const [problem, setProblem] = useState<TryOnPhotoProblem>();
  const [picking, setPicking] = useState(false);

  async function pick(
    camera: boolean,
    frontCamera = false,
  ): Promise<string | undefined> {
    if (picking) return undefined;
    setProblem(undefined);
    setPicking(true);
    try {
      if (camera) {
        const permission = await cameraPermission(() => active.current);
        if (!permission) return undefined;
        if (!permission.granted) {
          setProblem(
            permission.canAskAgain ? 'camera-denied' : 'camera-blocked',
          );
          return undefined;
        }
      }
      const result = await launchPicker(camera, false, false, frontCamera);
      if (result.canceled) return undefined;
      const { base64, uri } = result.assets[0];
      const picked =
        Platform.OS === 'web' && base64
          ? `data:${imageMimeTypeFromBase64(base64)};base64,${base64}`
          : await adoptSessionPhoto(uri);
      if (active.current) return picked;
      void discardSessionPhotos([picked]);
      return undefined;
    } catch {
      if (active.current) setProblem('failed');
      return undefined;
    } finally {
      if (active.current) setPicking(false);
    }
  }

  return { pick, picking, problem, clearProblem: () => setProblem(undefined) };
}
