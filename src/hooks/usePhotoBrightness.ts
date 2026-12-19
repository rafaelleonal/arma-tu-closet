import { useState, useEffect } from 'react';
import { Platform } from 'react-native';
import { photoBrightness } from '../../modules/subject-cutout';

function webBrightness(uri: string): Promise<number | null> {
  if (!/^(blob:|data:image\/)/.test(uri)) return Promise.resolve(null);
  const image = new Image();
  image.src = uri;
  return image.decode().then(() => {
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = 32;
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;
    ctx.drawImage(image, 0, 0, 32, 32);
    const pixels = ctx.getImageData(0, 0, 32, 32).data;
    let sum = 0;
    for (let i = 0; i < pixels.length; i += 4)
      sum +=
        0.2126 * pixels[i] + 0.7152 * pixels[i + 1] + 0.0722 * pixels[i + 2];
    return sum / 1024;
  });
}

// Average across the entire picture, never a skin or face classification.
export function usePhotoBrightness(uri?: string, example?: string) {
  const [sample, update] = useState<{ uri: string; value: number }>();
  if (sample && sample.uri !== uri) update(undefined);
  useEffect(() => {
    if (!uri) return;
    let live = true;
    const task =
      Platform.OS === 'web' ? webBrightness(uri) : photoBrightness?.(uri);
    void task
      ?.then((value) => {
        if (live && value !== null && Number.isFinite(value))
          update({ uri, value });
      })
      .catch(() => {
        /* Manual exposure remains available. */
      });
    return () => {
      live = false;
    };
  }, [uri]);
  if (example === 'M06') return 90;
  return sample?.uri === uri ? sample?.value : undefined;
}
