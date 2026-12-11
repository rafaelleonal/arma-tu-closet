import assert from 'node:assert/strict';
import test from 'node:test';
import { illustrationFor } from '../src/components/garmentIllustration';
import { CATEGORIES, kindsFor } from '../src/domain/types';

test('all explicit kinds have priority over a legacy name', () => {
  for (const category of CATEGORIES)
    for (const kind of kindsFor(category))
      assert.equal(illustrationFor({ category, kind, name: 'Bufanda' }), kind);
});

test('legacy illustrations distinguish specific names and leave unknown types generic', () => {
  assert.equal(
    illustrationFor({ category: 'bottom', name: 'Falda de mezclilla' }),
    'skirt',
  );
  assert.equal(
    illustrationFor({ category: 'top', name: 'Playera sin mangas rosa' }),
    'tank',
  );
  assert.equal(
    illustrationFor({ category: 'accessory', name: 'Bolsa negra' }),
    'bag',
  );
  assert.equal(
    illustrationFor({ category: 'accessory', name: 'Regalo de Ana' }),
    'tag',
  );
  assert.equal(
    illustrationFor({ category: 'bottom', name: 'Mi favorita' }),
    'hanger',
  );
});
