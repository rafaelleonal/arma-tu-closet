import assert from 'node:assert/strict';
import test from 'node:test';
import { purchaseLinkUrl } from '../src/components/purchase/purchaseLinkUrl';

test('store reference keeps the exact parsed hostname and product path', () => {
  const parsed = purchaseLinkUrl(
    ' https://www.store.example:8443/piece?id=2#details ',
  );
  assert.equal(parsed?.hostname, 'www.store.example');
  assert.equal(parsed?.origin, 'https://www.store.example:8443');
  assert.equal(
    parsed?.href,
    'https://www.store.example:8443/piece?id=2#details',
  );
  assert.equal(
    purchaseLinkUrl('https://store.example.evil.test/piece')?.hostname,
    'store.example.evil.test',
  );
});

test('store reference rejects non-HTTPS, credentials, ambiguous authority and invalid URLs', () => {
  for (const invalid of [
    '',
    'store.example/piece',
    '//store.example/piece',
    'http://store.example',
    'javascript:alert(1)',
    'data:text/html,test',
    'file:///tmp/test',
    'https://user:password@store.example/piece',
    'https://user@store.example',
    'https://@store.example',
    'https:///store.example',
    'https://store.example\\@evil.test',
    'https://sto\nre.example',
    'https://store.example/a b',
    'https://',
    'https://[invalid]',
  ])
    assert.equal(purchaseLinkUrl(invalid), undefined, invalid);
});
