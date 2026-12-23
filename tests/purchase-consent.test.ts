import assert from 'node:assert/strict';
import test from 'node:test';
import {
  CONSENT_KEY,
  createPurchaseConsent,
} from '../src/storage/purchaseConsent';

const route = { processors: ['OpenRouter', 'Google'], retentionDays: 90 };
function phone(raw: string | null = null) {
  const state = { raw, broken: false };
  const consent = createPurchaseConsent({
    async getItem(key) {
      assert.equal(key, CONSENT_KEY);
      if (state.broken) throw Error('unreadable');
      return state.raw;
    },
    async setItem(_, value) {
      state.raw = value;
    },
    async removeItem() {
      state.raw = null;
    },
  });
  return { state, consent };
}

test('it asks the first time, remembers the answer and forgets it on request', async () => {
  const { consent } = phone();
  assert.equal(await consent.covers(route), false);
  assert.equal(await consent.given(), false);
  await consent.give(route);
  assert.equal(await consent.covers(route), true);
  assert.equal(await consent.given(), true);
  await consent.withdraw();
  assert.equal(await consent.covers(route), false);
});

test('another recipient, another period or damaged data asks again', async () => {
  const { consent, state } = phone();
  await consent.give(route);
  assert.equal(
    await consent.covers({ ...route, processors: ['OpenRouter', 'Otra'] }),
    false,
  );
  assert.equal(await consent.covers({ ...route, retentionDays: 120 }), false);
  state.broken = true;
  assert.equal(await consent.covers(route), false);
  state.broken = false;
  state.raw = 'true';
  assert.equal(await consent.covers(route), false);
});
