import assert from 'node:assert/strict';
import test from 'node:test';
import { AiClientError } from '../src/ai/client';
import {
  GARMENT_RECIPIENT,
  createRemoteGarmentAnalysis,
  garmentAnalysisEnabled,
} from '../src/ai/garmentRemote';

const API = 'https://api.example.test';
const PHOTO = 'data:image/jpeg;base64,/9j/AAAA';
const json = (status: number, body: unknown) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });
const suggestion = { name: 'Playera', category: 'top', colors: ['negro'] };

test('only an explicit enabled flag turns cloud analysis on', () => {
  assert.equal(
    garmentAnalysisEnabled({
      features: { garmentAnalysis: { enabled: true } },
    }),
    true,
  );
  for (const body of [
    null,
    {},
    { features: { garmentAnalysis: { enabled: false } } },
    { features: { garmentAnalysis: { enabled: 'true' } } },
    { features: { tryOn: { enabled: true } } },
  ])
    assert.equal(garmentAnalysisEnabled(body), false);
});

test('the permission is recorded once, then every photo carries the session and its own key', async () => {
  const calls: { url: string; init: RequestInit }[] = [];
  const analyze = createRemoteGarmentAnalysis({
    apiUrl: API,
    accessToken: async () => 'token',
    fetchImpl: async (url, init) => {
      calls.push({ url: String(url), init: init ?? {} });
      return String(url).endsWith('/consents/garment-analysis')
        ? json(200, { granted: true })
        : json(200, { suggestion });
    },
  });
  const signal = new AbortController().signal;
  assert.deepEqual(await analyze(PHOTO, { signal }), suggestion);
  await analyze(PHOTO, { signal });

  assert.deepEqual(
    calls.map((call) => `${call.init.method} ${call.url}`),
    [
      `PUT ${API}/api/consents/garment-analysis`,
      `POST ${API}/api/garment-analysis`,
      `POST ${API}/api/garment-analysis`,
    ],
  );
  assert.deepEqual(JSON.parse(String(calls[0].init.body)), {
    provider: GARMENT_RECIPIENT,
  });
  const keys = calls.slice(1).map((call) => {
    const headers = call.init.headers as Record<string, string>;
    assert.equal(headers.Authorization, 'Bearer token');
    assert.match(headers['Idempotency-Key'], /^[A-Za-z0-9-]{16,128}$/);
    return headers['Idempotency-Key'];
  });
  assert.notEqual(keys[0], keys[1]);
});

test('without a session or permission, no photo is sent', async () => {
  let posts = 0;
  const fetchImpl = async (url: string | URL | Request) => {
    if (String(url).endsWith('/api/garment-analysis')) posts++;
    return json(409, { code: 'CONSENT_PROVIDER_MISMATCH', message: 'x' });
  };
  const signal = new AbortController().signal;
  for (const accessToken of [async () => undefined, async () => 'token'])
    await assert.rejects(
      createRemoteGarmentAnalysis({ apiUrl: API, accessToken, fetchImpl })(
        PHOTO,
        { signal },
      ),
      AiClientError,
    );
  assert.equal(posts, 0);
});

test('the API’s refusal codes become the same reasons the form already explains', async () => {
  for (const [code, reason] of [
    ['GARMENT_MULTIPLE', 'multiple_garments'],
    ['GARMENT_UNCLEAR', 'unclear'],
    ['GARMENT_NOT_FOUND', 'not_garment'],
  ]) {
    const analyze = createRemoteGarmentAnalysis({
      apiUrl: API,
      accessToken: async () => 'token',
      fetchImpl: async (url) =>
        String(url).endsWith('/consents/garment-analysis')
          ? json(200, {})
          : json(422, { code, message: 'No se pudo.' }),
    });
    await assert.rejects(
      analyze(PHOTO, { signal: new AbortController().signal }),
      (error) => error instanceof AiClientError && error.reason === reason,
    );
  }
});
