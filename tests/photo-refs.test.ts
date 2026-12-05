import assert from 'node:assert/strict';
import test from 'node:test';
import { seedWardrobe } from '../src/domain';
import {
  fromStoredPhotoRef,
  mapPhotoRefs,
  toStoredPhotoRef,
} from '../src/storage/photoRefs';
import {
  createLocalData,
  parseLocalData,
  serializeLocalData,
  type LocalData,
} from '../src/storage/schema';

const OLD =
  'file:///var/mobile/Containers/Data/Application/F2A858AE-856C-440B-9EAE-F869B89BFD6D/Documents/';
const NOW =
  'file:///var/mobile/Containers/Data/Application/15DBA87D-804C-4C8F-B456-7DCE96F706A6/Documents/';
const PHOTO = 'wardrobe/1793213401060-mdpeps6nlka.jpg';
const CUTOUT = 'wardrobe/cutout-0B7F3C2A-11D4-4E0B-9A55-2F6C1D3E4A5B.png';
const DATA_URL = 'data:image/jpeg;base64,/9j/4AAQSkZJRg==';

/** A closet as an older install saved it: absolute paths of a container that no longer exists. */
function savedByOldInstall(): LocalData {
  const pick = (id: string) =>
    structuredClone(seedWardrobe.find((item) => item.id === id)!);
  const top = pick('demo2-tee-white');
  const bottom = pick('demo2-jeans-blue');
  const shoes = pick('demo2-shoes-red');
  const own = {
    ...top,
    id: 'own-1',
    isDemo: false,
    photoUri: `${OLD}${PHOTO}`,
    cutoutUri: `${OLD}${CUTOUT}`,
  };
  const items = [own, bottom, shoes];
  return {
    ...createLocalData(),
    onboarded: true,
    items,
    savedOutfits: [
      { id: 'saved-1', items, score: 1, reasons: [], warnings: [] },
    ],
  };
}

test('a photo saved by another install resolves to this install’s folder', () => {
  assert.equal(toStoredPhotoRef(`${OLD}${PHOTO}`), PHOTO);
  assert.equal(fromStoredPhotoRef(PHOTO, NOW), `${NOW}${PHOTO}`);
  // A document written before this change still holds the old absolute path.
  assert.equal(fromStoredPhotoRef(`${OLD}${PHOTO}`, NOW), `${NOW}${PHOTO}`);
  assert.equal(fromStoredPhotoRef(`${OLD}${CUTOUT}`, NOW), `${NOW}${CUTOUT}`);
  // Android keeps its files elsewhere and without the trailing slash it still joins well.
  assert.equal(
    fromStoredPhotoRef(PHOTO, 'file:///data/user/0/app/files'),
    `file:///data/user/0/app/files/${PHOTO}`,
  );
  // Saving and reading again in the same install changes nothing.
  assert.equal(
    fromStoredPhotoRef(toStoredPhotoRef(`${NOW}${PHOTO}`), NOW),
    `${NOW}${PHOTO}`,
  );
  assert.equal(toStoredPhotoRef(PHOTO), PHOTO);
});

test('what is not a closet photo is never rewritten', () => {
  const untouched = [
    DATA_URL,
    'file:///documents/existing.jpg',
    `${OLD}other/photo.jpg`,
    `${OLD}wardrobe/nested/photo.jpg`,
    `${OLD}wardrobe/../secret.jpg`,
    'wardrobe/../secret.jpg',
    'wardrobe/',
    'https://example.com/wardrobe/photo.jpg',
    'ph://ABC/wardrobe/photo.jpg',
  ];
  for (const value of untouched) {
    assert.equal(toStoredPhotoRef(value), value, value);
    assert.equal(fromStoredPhotoRef(value, NOW), value, value);
  }
  // Web has no documents folder: even a stored reference stays as it is.
  assert.equal(fromStoredPhotoRef(PHOTO, undefined), PHOTO);
  assert.equal(fromStoredPhotoRef(PHOTO, null), PHOTO);
});

test('the saved document names photos by file and reads back in the current install', () => {
  const before = savedByOldInstall();
  const stored = mapPhotoRefs(before, toStoredPhotoRef);
  assert.equal(stored.items[0].photoUri, PHOTO);
  assert.equal(stored.items[0].cutoutUri, CUTOUT);
  assert.equal(stored.savedOutfits[0].items[0].photoUri, PHOTO);
  assert.equal(stored.savedOutfits[0].items[0].cutoutUri, CUTOUT);
  // The stored form is still a valid v3 document, at the same version.
  const read = mapPhotoRefs(parseLocalData(serializeLocalData(stored)), (ref) =>
    fromStoredPhotoRef(ref, NOW),
  );
  assert.equal(read.version, 3);
  assert.equal(read.items[0].photoUri, `${NOW}${PHOTO}`);
  assert.equal(read.items[0].cutoutUri, `${NOW}${CUTOUT}`);
  assert.equal(read.savedOutfits[0].items[0].photoUri, `${NOW}${PHOTO}`);
  // Everything but the two addresses is exactly what it was.
  const strip = (data: LocalData) =>
    JSON.parse(
      JSON.stringify(data, (key, value: unknown) =>
        key === 'photoUri' || key === 'cutoutUri' ? undefined : value,
      ),
    ) as unknown;
  assert.deepEqual(strip(read), strip(before));
  assert.deepEqual(
    read.items.map((item) => item.id),
    before.items.map((item) => item.id),
  );
});

test('a document from before the change is read without being converted first', () => {
  const old = savedByOldInstall();
  const read = mapPhotoRefs(parseLocalData(JSON.stringify(old)), (ref) =>
    fromStoredPhotoRef(ref, NOW),
  );
  assert.equal(read.items[0].photoUri, `${NOW}${PHOTO}`);
  assert.equal(read.savedOutfits[0].items[0].cutoutUri, `${NOW}${CUTOUT}`);
});

test('garments without a photo, an empty closet and web photos come back as they went', () => {
  const empty = createLocalData();
  assert.equal(mapPhotoRefs(empty, toStoredPhotoRef), empty);
  const demo: LocalData = {
    ...createLocalData(),
    items: structuredClone(seedWardrobe),
  };
  assert.equal(mapPhotoRefs(demo, toStoredPhotoRef), demo);
  const web = savedByOldInstall();
  web.items[0].photoUri = DATA_URL;
  web.items[0].cutoutUri = undefined;
  web.savedOutfits = [];
  assert.equal(mapPhotoRefs(web, toStoredPhotoRef), web);
  assert.equal(
    mapPhotoRefs(web, (ref) => fromStoredPhotoRef(ref, undefined)),
    web,
  );
  // The input is never changed in place.
  const before = savedByOldInstall();
  const copy = structuredClone(before);
  mapPhotoRefs(before, toStoredPhotoRef);
  assert.deepEqual(before, copy);
});
