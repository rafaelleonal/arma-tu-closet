import assert from 'node:assert/strict';
import test from 'node:test';
import {
  formatPrice,
  readPrice,
  typedPrice,
} from '../src/domain/purchasePrice';
import { purchaseReading } from '../src/domain/purchaseReading';

test('reads the price as Mexican and foreign stores print it', () => {
  for (const [row, amount, currency] of [
    ['$1,299.00', 1299, undefined],
    ['$ 1,299 MXN', 1299, 'MXN'],
    ['MXN 349.00', 349, 'MXN'],
    ['Precio: $430', 430, undefined],
    ['1,299 pesos', 1299, 'MXN'],
    ['US$89.95', 89.95, 'USD'],
    ['59,95 €', 59.95, 'EUR'],
    ['€1.299,50', 1299.5, 'EUR'],
    ['$12,499.90', 12499.9, undefined],
  ] as const)
    assert.deepEqual(
      readPrice([row]),
      { amount, ...(currency ? { currency } : {}) },
      row,
    );
});

test('a discount keeps the price that is paid', () => {
  for (const rows of [
    ['$1,899.00', '$1,299.00'],
    ['$1,899.00 $1,299.00'],
    ['$1,299.00 $1,899.00'],
    ['$1,899.00', '$1,299.00 -32%'],
    ['Sudadera Classic', '$1,899.00', '$1,299.00', 'Hasta 6 MSI de $216.50'],
  ])
    assert.equal(readPrice(rows)?.amount, 1299, rows.join(' | '));
});

test('installments, shipping, coupons and several products are not a price', () => {
  for (const rows of [
    ['Hasta 6 MSI de $216.50'],
    ['4 payments of $22.49'],
    ['Envío gratis desde $999'],
    ['Ahorra $150'],
    ['Cupón $100'],
    ['REF. BR-1420', 'Talla 28', '100% algodón', '4.8 (1,299)'],
    ['$499', '$899'],
    ['$899', 'Playera', '$499'],
    ['$499', '$899', '$1,299'],
    ['US$60', '$1,100'],
    ['$0.00'],
  ])
    assert.equal(readPrice(rows), undefined, rows.join(' | '));
});

test('what the person writes keeps the currency of the store', () => {
  assert.deepEqual(typedPrice(' 1299 '), { amount: 1299 });
  assert.deepEqual(typedPrice('1,299.50', 'MXN'), {
    amount: 1299.5,
    currency: 'MXN',
  });
  assert.deepEqual(typedPrice('US$60', 'MXN'), { amount: 60, currency: 'USD' });
  for (const text of ['', 'caro', '0', '12 34', '9999999999', '-5'])
    assert.equal(typedPrice(text), undefined, text);
});

test('a price shown for editing is read back as the same price', () => {
  for (const price of [
    { amount: 1299 },
    { amount: 1299, currency: 'MXN' },
    { amount: 1234567 / 10, currency: 'USD' },
    { amount: 59.95, currency: 'EUR' },
  ] as const)
    assert.deepEqual(typedPrice(formatPrice(price)), price);
});

test('the price does not become the name nor hide it', () => {
  const reading = purchaseReading(['VANS', 'Sudadera negra', '$1,299.00']);
  assert.equal(reading.name, 'Sudadera negra');
  assert.deepEqual(reading.price, { amount: 1299 });
});
