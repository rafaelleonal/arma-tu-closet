import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import test from 'node:test';
import { createConsent } from '../src/analytics/consent';
import { createAnalytics } from '../src/analytics/posthog';
import { observeAttempt } from '../src/analytics/tryOn';
import { recordChanges } from '../src/analytics/saves';
import type { Metric } from '../src/analytics/events';
import { createLocalData } from '../src/storage/schema';
import { seedWardrobe } from '../src/domain';
import { undoWear } from '../src/screens/undoWear';

function setup(token = 'phc_fixture') {
  const requests: RequestInit[] = [];
  const client = createAnalytics({
    token,
    platform: 'ios',
    version: '1.0.0',
    build: 'test',
    uuid: randomUUID,
    fetchImpl: async (_, params) => {
      requests.push(params!);
      const { batch } = JSON.parse(String(params?.body));
      return Response.json({ results: { [batch[0].uuid]: { result: 'ok' } } });
    },
  });
  let stored: string | null = null;
  const store = {
    read: async () => stored,
    write: async (v: string) => {
      stored = v;
    },
  };
  const reopen = () =>
    createConsent(client.configured, store, randomUUID, client.authorize);
  return { client, requests, store, reopen, consent: reopen() };
}
const open = { event: 'app_opened' } as const;

test('no events before consent, after declining, after revocation or with a secret instead of a public token', async () => {
  const { consent, client, reopen, requests } = setup();
  await consent.load();
  assert.equal(await client.send(open), false);
  await consent.choose(false);
  await client.send(open);
  const later = reopen();
  await later.load();
  assert.equal(later.get().choice, 'off');
  assert.equal(requests.length, 0);
  await later.choose(true);
  assert.equal(await client.send(open), true);
  await later.choose(false);
  await client.send(open);
  assert.equal(requests.length, 1);
  await later.choose(true);
  await client.send(open);
  const ids = requests.map(
    (r) => JSON.parse(String(r.body)).batch[0].distinct_id,
  );
  assert.notEqual(ids[0], ids[1]);
  for (const key of ['', 'phx_wrong', 'phs_wrong']) {
    const other = setup(key);
    await other.consent.load();
    await other.consent.choose(true);
    assert.equal(await other.client.send(open), false);
    assert.equal(other.requests.length, 0);
  }
});
test('never authorize a corrupt identifier or a consent write that failed', async () => {
  const { consent, client, store, requests } = setup();
  await store.write('someone@example.invalid');
  await consent.load();
  await client.send(open);
  store.write = async () => {
    throw new Error('full');
  };
  await consent.choose(true);
  assert.equal(consent.get().error, true);
  await client.send(open);
  assert.equal(requests.length, 0);
});
test('only validated fields can leave the device and no previous requests survive revocation', async () => {
  const { client, consent, requests } = setup();
  await consent.load();
  await consent.choose(true);
  const extra = {
    event: 'try_on_confirmed',
    photos: 7,
    looks: 2,
    name: 'private',
    id: 'private',
    image: 'file:///private',
  } as const;
  const sending = client.send(extra);
  const stopping = consent.choose(false);
  assert.equal(requests[0].signal?.aborted, true);
  await Promise.all([sending, stopping]);
  assert.doesNotMatch(String(requests[0].body), /private/);
  const payload = JSON.parse(String(requests[0].body)).batch[0];
  assert.equal(payload.options.process_person_profile, false);
  assert.equal(payload.properties.$geoip_disable, true);
  await consent.choose(true);
  await client.send({ ...extra, photos: 14 });
  await client.send({
    event: 'section_viewed',
    section: 'file:///private',
  } as unknown as Metric);
  assert.equal(requests.length, 1);
});
test('first result, partial failure, cancellation and late responses are each counted at most once', () => {
  const calls: Metric[] = [];
  const attempt = observeAttempt((e) => calls.push(e), 7, 2);
  attempt.stage('sending');
  attempt.stage('sending');
  attempt.viewed();
  assert.equal(calls.length, 3);
  attempt.settle();
  attempt.viewed();
  attempt.viewed();
  attempt.settle('timeout');
  attempt.cancel();
  assert.deepEqual(calls.slice(3), [
    { event: 'try_on_result_viewed' },
    {
      event: 'try_on_finished',
      outcome: 'partial',
      error: 'timeout',
      duration: 'under_15s',
    },
  ]);
  const another = observeAttempt((e) => calls.push(e), 3, 1);
  another.cancel();
  another.settle();
  another.viewed();
  assert.deepEqual(calls.at(-1), {
    event: 'try_on_finished',
    outcome: 'cancelled',
    error: 'aborted',
    duration: 'under_15s',
  });
});
test('do not count demo pieces, re-saving or repeated history as new actions', () => {
  const before = createLocalData();
  const events: Metric[] = [];
  const after = {
    ...before,
    items: [
      { ...seedWardrobe[0], isDemo: true },
      { ...seedWardrobe[1], isDemo: false },
    ],
    wearHistory: [{ id: 'test', date: '2026-12-17', itemIds: ['test'] }],
  };
  recordChanges(before, after, (e) => events.push(e));
  recordChanges(after, { ...after, items: [...after.items] }, (e) =>
    events.push(e),
  );
  assert.deepEqual(events, [
    { event: 'garments_saved', count: 1 },
    { event: 'outfit_worn' },
  ]);
});
test('undoing a wear is never counted as another one', () => {
  const yesterday = { id: 'a', date: '2026-12-18T10:00:00Z', itemIds: ['1'] };
  const today = { id: 'b', date: '2026-12-19T10:00:00Z', itemIds: ['2'] };
  const before = { ...createLocalData(), wearHistory: [yesterday] };
  const worn = { ...before, wearHistory: [today, yesterday] };
  const events: Metric[] = [];
  recordChanges(before, worn, (e) => events.push(e));
  assert.deepEqual(events, [{ event: 'outfit_worn' }]);
  recordChanges(worn, undoWear(worn, today), (e) => events.push(e));
  assert.equal(events.length, 1);
});
