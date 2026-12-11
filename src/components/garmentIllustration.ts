import {
  GARMENT_KINDS,
  kindsFor,
  type GarmentKind,
  type WardrobeItem,
} from '../domain/types';
import { en } from '../i18n/en';
import { es } from '../i18n/es';

export type IllustrationKind = GarmentKind | 'hanger' | 'tag';

const aliases: Partial<Record<GarmentKind, string[]>> = {
  tee: ['camiseta', 't shirt'],
  tank: ['camiseta sin mangas'],
  hat: ['gorra', 'sombrero', 'hat', 'cap'],
  bag: ['bolso', 'handbag', 'tote bag'],
  trousers: ['pants'],
  jewelry: ['collar', 'necklace'],
  boots: ['botas', 'botines', 'boot'],
  sneakers: ['sneaker'],
};
const normalize = (text: string) =>
  text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
const names = GARMENT_KINDS.flatMap((kind) =>
  [es.kinds[kind], en.kinds[kind], ...(aliases[kind] ?? [])].map((name) => ({
    kind,
    name: normalize(name),
  })),
).sort((a, b) => b.name.length - a.name.length);

/** Older items may only have a name. Prefer a specific phrase within its category. */
export function illustrationFor(
  item: Pick<WardrobeItem, 'category' | 'kind' | 'name'>,
): IllustrationKind {
  const allowed = kindsFor(item.category);
  if (item.kind && allowed.includes(item.kind)) return item.kind;
  const name = ' ' + normalize(item.name) + ' ';
  return (
    names.find(
      (entry) =>
        allowed.includes(entry.kind) && name.includes(' ' + entry.name + ' '),
    )?.kind ??
    (item.category === 'accessory' || item.category === 'shoes'
      ? 'tag'
      : 'hanger')
  );
}
