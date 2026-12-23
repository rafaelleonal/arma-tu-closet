import test from 'node:test';
import assert from 'node:assert/strict';
import { purchaseReading } from '../src/domain/purchaseReading';
test('store title gives the piece its name, not the SKU or a preselected trial size', () => {
  const p = purchaseReading([
    'BRUMA',
    'Chamarra Índigo',
    'REF. BR-1420',
    'Tallas disponibles',
    'S M L',
    'Talla seleccionada: S',
    'Precio $430',
  ]);
  assert.equal(p.name, 'Chamarra Índigo');
  assert.equal(p.category, 'layer');
  assert.deepEqual(p.colors, ['azul']);
  assert.equal(p.info.model, 'BR-1420');
  assert.equal(p.info.size, '');
  assert.deepEqual(p.options, ['S', 'M', 'L']);
});
test('does not invent category from color, a price or an ambiguous catalog', () => {
  for (const rows of [
    [],
    ['REF. SK-42', 'Talla S'],
    ['Jacket blue', 'Top beige'],
    ['Camisa $350', 'Oferta rojo'],
  ]) {
    const p = purchaseReading(rows);
    assert.equal(p.name, undefined);
    assert.equal(p.category, undefined);
    assert.deepEqual(p.colors, []);
  }
  assert.deepEqual(purchaseReading([], 'azul').colors, ['azul']);
  assert.deepEqual(purchaseReading([], 'invented').colors, []);
});
test('title in either language beats background color and avoids unrelated lines', () => {
  const p = purchaseReading(['Model: Red dress', 'Blanco', 'Size: M'], 'azul');
  assert.equal(p.category, 'one-piece');
  assert.deepEqual(p.colors, ['rojo']);
  assert.equal(p.info.size, '');
});

test('a cutout without text can supply a complete, partial or generic suggestion', () => {
  const jacket = purchaseReading([], 'azul', {
    category: 'layer',
    kind: 'jacket',
  });
  assert.equal(jacket.category, 'layer');
  assert.equal(jacket.jacket, true);
  assert.deepEqual(jacket.colors, ['azul']);
  assert.equal(jacket.info.size, '');
  const layer = purchaseReading([], undefined, { category: 'layer' });
  assert.equal(layer.jacket, false);
  assert.deepEqual(layer.colors, []);
  assert.equal(purchaseReading([], 'azul').category, undefined);
});
test('a mismatch asks for the garment but retains only the isolated color', () => {
  for (const lines of [
    ['Vestido rojo', 'BRUMA', 'Talla: S'],
    ['Vestido', 'Chamarra', 'Color: Rojo'],
  ]) {
    const p = purchaseReading(lines, 'azul', {
      category: 'layer',
      kind: 'jacket',
    });
    assert.equal(p.category, undefined);
    assert.equal(p.name, undefined);
    assert.deepEqual(p.colors, ['azul']);
    assert.equal(p.info.brand, '');
    assert.equal(p.tagSize, '');
  }
});
test('only explicit unambiguous colors and sizes help to skip work', () => {
  const p = purchaseReading(['Chamarra', 'Color: Negro', 'Talla: M']);
  assert.deepEqual(p.colors, ['negro']);
  assert.equal(p.tagSize, 'M');
  assert.equal(p.info.size, '');
  assert.deepEqual(purchaseReading(['Colour: Red', 'Color: Blue']).colors, []);
  for (const rows of [
    ['L'],
    ['Size: M', 'S M L'],
    ['Talla seleccionada: M'],
    ['Talla: S', 'Talla seleccionada: M'],
    ['Available sizes', 'S M L'],
  ]) {
    assert.equal(purchaseReading(rows).tagSize, '');
  }
});
test('the garment is the last English noun and the first Spanish one', () => {
  for (const [title, category] of [
    ['Dress shirt', 'top'],
    ['Shirt dress', 'one-piece'],
    ['Cap sleeve dress', 'one-piece'],
    ['T-shirt dress', 'one-piece'],
    ['Black jacket with belt', 'layer'],
    ['Camisa de vestir', 'top'],
    ['Vestido tipo camisa', 'one-piece'],
    ['Top de tirantes', 'top'],
    ['Bolsa de piel', 'accessory'],
  ])
    assert.equal(purchaseReading([title]).category, category, title);
});
test('shop furniture is not a garment and does not hide the real title', () => {
  for (const row of ['Top ventas', 'Bolsa', 'Mi bolsa', 'Bag', 'Top sellers']) {
    assert.equal(purchaseReading([row]).category, undefined, row);
    assert.equal(
      purchaseReading([row, 'Vestido rojo']).name,
      'Vestido rojo',
      row,
    );
  }
});
test('plural colors in a title are read', () => {
  for (const [title, color] of [
    ['Zapatos negros', 'negro'],
    ['Pantalones azules', 'azul'],
    ['Botas marrones', 'cafe'],
    ['Tenis grises', 'gris'],
  ])
    assert.deepEqual(purchaseReading([title]).colors, [color], title);
});
test('a Mexican size on the tag skips the second photo', () => {
  assert.equal(purchaseReading(['Vestido', 'Talla: CH']).tagSize, 'CH');
  assert.equal(purchaseReading(['Vestido', 'Size chart']).tagSize, '');
});
