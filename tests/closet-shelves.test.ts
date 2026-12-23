import test from 'node:test';
import assert from 'node:assert/strict';
import { shelfGroups } from '../src/components/closet/shelfGroups';
import { outfitTitle } from '../src/components/today/outfitTitle';
import { outfitOf } from '../src/components/try-on/intent';
import { seedWardrobe } from '../src/domain/seed';
import { es } from '../src/i18n/es';
import { en } from '../src/i18n/en';
import { CATEGORIES } from '../src/domain';

test('shelves retain unavailable pieces, complete garments and accessories, in closet order within each group', () => {
  const items = CATEGORIES.map((category, i) => ({
    ...seedWardrobe[0],
    category,
    id: String(i),
    available: false,
  }));
  const extra = { ...seedWardrobe[1], id: 'extra' };
  const groups = shelfGroups([extra, ...items]);
  assert.deepEqual(
    groups.map((group) => group.category),
    ['top', 'bottom', 'layer', 'shoes', 'one-piece', 'accessory'],
  );
  assert.deepEqual(groups[0].items, [extra, items[0]]);
  assert.deepEqual(
    groups
      .flatMap((g) => g.items)
      .map((i) => i.id)
      .sort(),
    [...items, extra].map((i) => i.id).sort(),
  );
  assert.deepEqual(shelfGroups([]), []);
  assert.equal(groups[0].available, 1);
  assert.equal(groups[1].available, 0);
});

test('a populated closet keeps six fixed shelves even when a category is empty', () => {
  const single = shelfGroups([seedWardrobe[0]]);
  assert.equal(single.length, 6);
  assert.deepEqual(single[0].items, [seedWardrobe[0]]);
  for (const shelf of single.slice(1)) {
    assert.equal(shelf.available, 0);
    assert.deepEqual(shelf.items, []);
  }
});

test('a title follows the outermost garments across reordered suggestions, independent of category defaults', () => {
  const top = {
    ...seedWardrobe[0],
    name: 'Parte de arriba · negro',
    colors: ['negro'],
  };
  const bottom = {
    ...top,
    id: 'jeans',
    category: 'bottom' as const,
    colors: ['azul'],
  };
  const layer = {
    ...top,
    id: 'layer',
    category: 'layer' as const,
    colors: ['verde'],
  };
  assert.equal(outfitTitle(outfitOf([bottom, top]), es), 'Negro y azul');
  assert.equal(outfitTitle(outfitOf([top, bottom, layer]), es), 'Verde y azul');
  assert.equal(
    outfitTitle(outfitOf([layer, bottom, top]), en),
    'Green and blue',
  );
  assert.equal(
    outfitTitle(outfitOf([top, { ...bottom, colors: ['negro'] }]), es),
    'Todo en negro',
  );
  assert.equal(
    outfitTitle(
      outfitOf([
        { ...top, colors: [], name: 'Vestido', category: 'one-piece' },
      ]),
      es,
    ),
    'Vestido',
  );
});
