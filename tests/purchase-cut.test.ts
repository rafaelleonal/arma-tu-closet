import assert from 'node:assert/strict';
import test from 'node:test';
import { readCut } from '../src/ai/purchaseCut';

const folder = 'file:///cache/try-on/';
const cut = (n: number) =>
  `${folder}cutout-0B7F3C2A-11D4-4E0B-9A55-2F6C1D3E4A5${n}.png`;

test('a garment alone keeps its file and only a known color', () => {
  assert.deepEqual(readCut({ uri: cut(1), color: 'azul' } as never, folder), {
    uri: cut(1),
    color: 'azul',
  });
  assert.deepEqual(readCut({ uri: cut(1), color: 'teal' } as never, folder), {
    uri: cut(1),
  });
});

test('a person brings one piece per category, without inventing any', () => {
  const worn = {
    top: { uri: cut(1), color: 'rojo' },
    bottom: { uri: cut(2), color: 'invented' },
    face: { uri: cut(3) },
    shoes: { uri: 'file:///cache/try-on/123-original.jpg' },
    layer: { uri: 'file:///wardrobe/' + cut(4).slice(folder.length) },
  };
  assert.deepEqual(readCut({ worn }, folder), {
    worn: { top: { uri: cut(1), color: 'rojo' }, bottom: { uri: cut(2) } },
  });
});

test('without a usable file there is no proposal', () => {
  for (const result of [
    undefined,
    {},
    { worn: {} },
    { worn: 'top' },
    { worn: { top: null } },
    { uri: 7 },
    { uri: `${folder}../secret.png` },
  ])
    assert.equal(readCut(result as never, folder), undefined);
});
