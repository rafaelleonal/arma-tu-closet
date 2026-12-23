import assert from 'node:assert/strict';
import test from 'node:test';
import { purchaseViews as purchaseViewsEn } from '../src/i18n/purchaseViews.en';
import { purchaseViews } from '../src/i18n/purchaseViews.es';

test('the garments are said as part of a sentence', () => {
  const es = purchaseViews.look.with;
  assert.equal(es([]), 'Con la ropa de tu foto');
  assert.equal(es([{ name: 'Jeans rectos' }]), 'Con tus jeans rectos');
  assert.equal(es([{ name: 'Mi vestido' }]), 'Con tu vestido');
  assert.equal(es([{ name: "Levi's 501" }]), "Con tu Levi's 501");
  assert.equal(
    es([
      { name: 'Parte de arriba · azul', short: true },
      { name: 'Pantalón negro', short: true },
    ]),
    'Con tu parte de arriba y tu pantalón',
  );
  const en = purchaseViewsEn.look.with;
  assert.doesNotMatch(en([{ name: 'Top · blue' }]), /·/);
});
