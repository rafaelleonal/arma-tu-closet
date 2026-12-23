import { Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as FileSystem from 'expo-file-system/legacy';
import { ImageManipulator, SaveFormat } from 'expo-image-manipulator';
import {
  createIdeaStore,
  createMemoryIdeaStore,
  type IdeaFiles,
} from './purchaseIdeas';
import { copySessionPhoto } from './sessionPhotos';

/** Enough to read the label again; a full camera photo would only take space. */
const PHOTO_SIDE = 2048;
const CUTOUT_SIDE = 1024;

function deviceFiles(folder: string): IdeaFiles {
  const uri = (name: string) => folder + name;
  const remove = async (names: string[]) => {
    await Promise.all(
      names.map((name) =>
        FileSystem.deleteAsync(uri(name), { idempotent: true }),
      ),
    );
  };
  return {
    uri,
    remove,
    /** Re-encoded, so the copy that stays carries no location or camera data. */
    async keep(source, name) {
      await FileSystem.makeDirectoryAsync(folder, { intermediates: true });
      const png = name.endsWith('.png');
      const side = png ? CUTOUT_SIDE : PHOTO_SIDE;
      const context = ImageManipulator.manipulate(source, {
        maxWidth: side,
        maxHeight: side,
      });
      try {
        const image = await context.renderAsync();
        try {
          const saved = await image.saveAsync({
            format: png ? SaveFormat.PNG : SaveFormat.JPEG,
            compress: 0.85,
          });
          await FileSystem.moveAsync({ from: saved.uri, to: uri(name) });
        } finally {
          image.release();
        }
      } finally {
        context.release();
      }
    },
    async borrow(name) {
      const { exists } = await FileSystem.getInfoAsync(uri(name));
      return exists ? copySessionPhoto(uri(name)) : undefined;
    },
    async keepOnly(names) {
      if (!(await FileSystem.getInfoAsync(folder)).exists) return;
      const found = await FileSystem.readDirectoryAsync(folder);
      await remove(found.filter((name) => !names.includes(name)));
    },
    clear: () => FileSystem.deleteAsync(folder, { idempotent: true }),
  };
}

/** On web a photo is a data URL and would compete with the closet for the same quota. */
export const purchaseIdeas =
  Platform.OS !== 'web' && FileSystem.documentDirectory
    ? createIdeaStore(
        AsyncStorage,
        deviceFiles(`${FileSystem.documentDirectory}purchase-ideas/`),
      )
    : createMemoryIdeaStore();
