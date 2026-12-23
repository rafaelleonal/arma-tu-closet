import assert from 'node:assert/strict';
import test from 'node:test';
import { parseGarmentLabel, printedSizes } from '../src/domain/garmentLabel';

const empty = { brand: '', model: '', size: '', composition: '' };

test('visible Spanish label proposes only its literal fields', () => {
  assert.deepEqual(
    parseGarmentLabel(['BRUMA', 'REF. BR-1420', 'TALLA M', '100% ALGODÓN']),
    {
      brand: 'BRUMA',
      model: 'BR-1420',
      size: 'M',
      composition: '100% ALGODÓN',
    },
  );
});

test('English explicit fields, separate lines and mixed fibers', () => {
  assert.deepEqual(
    parseGarmentLabel([
      'Brand: Unknown Studio',
      'Model',
      'Relaxed jacket',
      'Size: L',
      'Composition: 98% cotton, 2% elastane',
    ]),
    {
      brand: 'Unknown Studio',
      model: 'Relaxed jacket',
      size: 'L',
      composition: '98% cotton, 2% elastane',
    },
  );
});

test('ambiguous screenshot does not choose a size or invent metadata', () => {
  assert.deepEqual(
    parseGarmentLabel([
      'NEW COLLECTION',
      'XS S M L XL',
      'Size: M / L',
      '$350',
      'Chest 92 cm',
      'contact@example.com',
      'Wash 30°C',
      'RN 12345',
    ]),
    empty,
  );
  assert.deepEqual(
    parseGarmentLabel([
      'Brand: A',
      'Brand: B',
      'Size: M',
      'Size: L',
      'Model: Uno',
      'Model: Dos',
    ]),
    empty,
  );
});

test('absence, arbitrary names, unlabelled numbers and incomplete composition stay empty', () => {
  for (const lines of [
    [],
    ['UNKNOWN BRAND', '42', 'M', '80% cotton'],
    ['Composition: 120% wool'],
    ['Size: 92 cm'],
    ['Brand: contact@example.com'],
  ]) {
    assert.deepEqual(parseGarmentLabel(lines), empty);
  }
});

test('duplicate OCR lines preserve proposals and inputs remain unchanged', () => {
  const lines = Object.freeze(['BRUMA', 'BRUMA', 'Talla: M', 'Talla: M']);
  assert.deepEqual(parseGarmentLabel(lines), {
    ...empty,
    brand: 'BRUMA',
    size: 'M',
  });
});

test('field prefixes and missing values never consume another field', () => {
  assert.deepEqual(parseGarmentLabel(['Brandish', 'Model', 'Size: M']), {
    ...empty,
    size: 'M',
  });
});

test('multiline options never imply choosing the first size', () => {
  for (const lines of [
    ['Talla', 'S', 'M', 'L'],
    ['Talla S', 'M', 'L'],
    ['Size', 'S', 'M', 'L'],
  ]) {
    assert.equal(parseGarmentLabel(lines).size, '');
  }
});

test('explicit selection takes precedence over unselected size options', () => {
  assert.equal(
    parseGarmentLabel(['Talla seleccionada: M', 'S', 'M', 'L']).size,
    'M',
  );
  assert.equal(
    parseGarmentLabel(['Selected size: L', 'Size: S', 'M', 'L']).size,
    'L',
  );
  assert.equal(
    parseGarmentLabel(['Selected size: L', 'Selected size: M']).size,
    '',
  );
  assert.equal(parseGarmentLabel(['Selected size: M / L', 'Size: S']).size, '');
});

test('one bare named size needs brand and reference; bare numbers remain unknown', () => {
  assert.equal(parseGarmentLabel(['BRUMA', 'REF. BR-1420', 'M']).size, 'M');
  assert.equal(parseGarmentLabel(['BRUMA', 'REF. BR-1420', 'M', 'L']).size, '');
  assert.equal(parseGarmentLabel(['BRUMA', 'REF. BR-1420', '350']).size, '');
  assert.equal(
    parseGarmentLabel(['BRUMA', 'REF. BR-1420', '$350', 'M']).size,
    'M',
  );
});

test('numeric alternatives and mixed rows cannot imply a selected size', () => {
  for (const options of [
    ['Talla', '34', '36', '38'],
    ['Size: 32', '34'],
    ['Size: S', 'M L'],
    ['Tallas disponibles', 'M'],
    ['Talla: S', 'M/L'],
  ]) {
    assert.equal(
      parseGarmentLabel(['BRUMA', 'Modelo: Uno', ...options]).size,
      '',
    );
  }
  assert.equal(parseGarmentLabel(['Talla', '34']).size, '34');
  assert.equal(
    parseGarmentLabel(['Tallas disponibles', 'S M L', 'Talla seleccionada: M'])
      .size,
    'M',
  );
});

test('store copy with field separators supports unfamiliar brands and explicit selection', () => {
  assert.deepEqual(
    parseGarmentLabel([
      'Marca: Prueba · Modelo: Azul | Talla seleccionada: L\t100% algodón',
    ]),
    {
      brand: 'Prueba',
      model: 'Azul',
      size: 'L',
      composition: '100% algodón',
    },
  );
});

test('only explicit alternatives become choices, independently of any fit', () => {
  for (const [rows, expected] of [
    [
      ['Tallas disponibles', 'S M L', 'Precio $1300'],
      ['S', 'M', 'L'],
    ],
    [['Sizes: 32, 34, 36'], ['32', '34', '36']],
    [
      ['Available sizes', 'XS', 'S', 'M', 'M', 'Other'],
      ['XS', 'S', 'M'],
    ],
    [['BRUMA', 'REF. BR-1420', 'S', 'M', 'L'], []],
    [['Talla: M'], []],
    [['Tallas', 'S M L', 'Tallas', '34 36'], []],
    [['Tallas', 'Peso 54 kg'], []],
  ])
    assert.deepEqual(printedSizes(rows), expected);
});

test('sizes printed in Mexico, by waist and length, in halves or with their region', () => {
  for (const [row, size] of [
    ['Talla: CH', 'CH'],
    ['TALLA G', 'G'],
    ['Talla: EG', 'EG'],
    ['Talla: 32x30', '32x30'],
    ['Size: W32 L30', 'W32 L30'],
    ['Talla: 26.5', '26.5'],
    ['TALLA M (38)', 'M'],
    ['Talla: MEX 28', '28'],
    ['Size: EUR M', 'M'],
  ])
    assert.equal(parseGarmentLabel([row]).size, size, row);
  // Two systems in one row, or a list of letters, still need the person's answer.
  for (const row of ['Talla: MEX 28/38', 'Talla: CH M G', 'Size chart'])
    assert.equal(parseGarmentLabel([row]).size, '', row);
  assert.equal(
    parseGarmentLabel(['BRUMA', 'REF. BR-1420', 'EUR M', 'USA M']).size,
    'M',
  );
  assert.deepEqual(printedSizes(['Tallas: CH M G EG']), ['CH', 'M', 'G', 'EG']);
});

test('store copy and legal notices are not a brand or a model', () => {
  for (const rows of [
    ['MODEL WEARS SIZE S'],
    ['Model', 'wears size S'],
    ['Model: is wearing a size M'],
    ['MODEL 178 cm'],
    ['MARCA REGISTRADA'],
    ['Marca', 'Registrada'],
    ['BRAND NEW'],
  ]) {
    const { brand, model } = parseGarmentLabel(rows);
    assert.deepEqual([brand, model], ['', ''], rows.join(' / '));
  }
  assert.equal(parseGarmentLabel(['MODELO 1420']).model, '1420');
  assert.equal(parseGarmentLabel(['Marca Zara']).brand, 'Zara');
});
