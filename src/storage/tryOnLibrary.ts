import * as FS from 'expo-file-system/legacy';
import { Platform } from 'react-native';
import { copySessionPhoto, discardSessionPhotos } from './sessionPhotos';
import { fittingPreference } from './fittingPreference';

type Part = { itemId?: string; category?: string; photoUri: string };
type RecordPart = { id: string; category: string; digest: string };
export type LocalFitting = { ids: string[]; imageUri: string };
const root =
  Platform.OS === 'ios' && FS.documentDirectory
    ? FS.documentDirectory + 'try-on-person/results/'
    : undefined;
const pattern = /^\d{13}-[a-z0-9]+\.json$/;
const limit = 20;
const preference =
  root && FS.documentDirectory
    ? fittingPreference(FS, FS.documentDirectory, root)
    : undefined;
export const supportsFittingMemory = !!preference;
// Serialise deletion, publication and eviction. Never read a path out of metadata.
let queue = Promise.resolve();
function enqueue<T>(action: () => Promise<T>) {
  const job = queue.then(action);
  queue = job.then(
    () => {},
    () => {},
  );
  return job;
}
export function clearFittings() {
  return enqueue(async () => {
    if (!root) return;
    // Preserve the previous version's opt-out before deleting the folder.
    await preference?.enabled();
    await FS.deleteAsync(root, { idempotent: true });
  });
}
async function files(dir: string) {
  if (!(await FS.getInfoAsync(dir)).exists) return [];
  return (await FS.readDirectoryAsync(dir))
    .filter((name) => pattern.test(name))
    .sort()
    .reverse();
}
export function memoryEnabled() {
  return enqueue(async () => preference?.enabled() ?? false);
}
export function pauseMemory(paused: boolean) {
  return enqueue(async () => preference?.pause(paused));
}
export function hasFittings() {
  return enqueue(async () => !!root && (await files(root)).length > 0).catch(
    () => false,
  );
}
// MD5 is only a local file-change check. It never authorizes access or leaves the device.
async function digest(uri: string) {
  if (!uri.startsWith('file://')) return undefined;
  const info = await FS.getInfoAsync(uri, { md5: true });
  return info.exists && !info.isDirectory && info.size ? info.md5 : undefined;
}
async function describe(parts: Part[]) {
  const result: RecordPart[] = [];
  for (const part of parts) {
    if (!part.itemId || !part.category) return;
    const hash = await digest(part.photoUri);
    if (!hash) return;
    result.push({ id: part.itemId, category: part.category, digest: hash });
  }
  return result;
}
async function remove(dir: string, name: string) {
  for (const ext of ['.json', '.jpg']) {
    await FS.deleteAsync(dir + name.replace(/\.json$/, ext), {
      idempotent: true,
    });
  }
}
export function rememberFitting(
  baseUri: string,
  parts: Part[],
  imageUri: string,
  valid: () => boolean,
) {
  return enqueue(async () => {
    if (!root || !valid() || !parts.length || parts.length > 4) return false;
    if (!(await preference?.enabled())) return false;
    const person = await digest(baseUri);
    const items = await describe(parts);
    const result = await digest(imageUri);
    if (!person || !items || !result || !valid()) return false;
    const id = Date.now() + '-' + Math.random().toString(36).slice(2);
    await FS.makeDirectoryAsync(root, { intermediates: true });
    try {
      await FS.copyAsync({ from: imageUri, to: root + id + '.jpg' });
      if (!valid()) return false;
      await FS.writeAsStringAsync(
        root + id + '.json',
        JSON.stringify({ v: 1, person, items, result }),
      );
      for (const name of (await files(root)).slice(limit))
        await remove(root, name);
      return valid();
    } catch (error) {
      await remove(root, id + '.json');
      throw error;
    } finally {
      if (!valid()) await remove(root, id + '.json');
    }
  });
}

async function readOne(
  dir: string,
  name: string,
  person: string,
  items: Map<string, Part>,
  hashes: Map<string, Promise<string | undefined>>,
) {
  const record = JSON.parse(await FS.readAsStringAsync(dir + name));
  if (
    record?.v !== 1 ||
    record.person !== person ||
    !Array.isArray(record.items) ||
    !record.items.length ||
    record.items.length > 4
  )
    return;
  const ids: string[] = [];
  for (const { id, category, digest: expected } of record.items) {
    const item = items.get(id);
    if (
      !item ||
      !category ||
      category !== item.category ||
      !expected ||
      ids.includes(id)
    )
      return;
    if (!hashes.has(id)) hashes.set(id, digest(item.photoUri));
    if ((await hashes.get(id)) !== expected) return;
    ids.push(id);
  }
  const path = dir + name.replace(/\.json$/, '.jpg');
  if (!record.result || (await digest(path)) !== record.result) return;
  return { ids, path };
}
export function recallFittings(baseUri: string, candidates: Part[]) {
  return readFittings(baseUri, candidates, true);
}
// Today displays validated permanent files directly. These URIs must never enter session cleanup.
export function coverFittings(baseUri: string, candidates: Part[]) {
  return readFittings(baseUri, candidates, false);
}
function readFittings(baseUri: string, candidates: Part[], session: boolean) {
  return enqueue(async () => {
    const results: LocalFitting[] = [];
    if (!root) return results;
    const names = await files(root);
    if (!names.length) return results;
    const person = await digest(baseUri);
    if (!person) return results;
    const items = new Map(
      candidates.flatMap((item) =>
        item.itemId ? [[item.itemId, item] as const] : [],
      ),
    );
    const hashes = new Map<string, Promise<string | undefined>>();
    const seen = new Set<string>();
    for (const name of names) {
      try {
        const match = await readOne(root, name, person, items, hashes);
        if (!match || seen.has(JSON.stringify(match.ids))) continue;
        const imageUri = session
          ? await copySessionPhoto(match.path)
          : match.path;
        if (!imageUri) continue;
        results.push({ ids: match.ids, imageUri });
        seen.add(JSON.stringify(match.ids));
      } catch {
        // An interrupted write or a missing image cannot block other trials.
      }
    }
    return results;
  });
}
export function releaseFittings(results: LocalFitting[]) {
  return discardSessionPhotos(results.map((r) => r.imageUri));
}
