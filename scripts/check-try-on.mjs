// Optional cross-repository check. Only synthetic pixels, no network or database.
import assert from 'node:assert/strict';
import { Buffer } from 'node:buffer';
import { createRequire } from 'node:module';
import { test } from 'node:test';
import { createRemoteTryOn } from '../src/ai/tryOnRemote.ts';
import { createOperationId } from '../src/ai/tryOn.ts';

const api = createRequire(
  new URL('../../arma-tu-outfit-api/dist/modules/ai/index.js', import.meta.url),
);
const sharp = api('sharp');
const { TryOnService } = api('./try-on.service');
const { ImageSanitizer } = api('./image-sanitizer');
const { tryOnRequest } = api('./contracts/try-on.contract');
const { OpenRouterClient, OpenRouterTryOnProvider } = api(
  './providers/openrouter.provider',
);

async function synthetic(width, background) {
  const bytes = await sharp({
    create: { width, height: 200, channels: 3, background },
  })
    .withMetadata()
    .jpeg()
    .toBuffer();
  return bytes.toString('base64');
}
async function dimensions(url) {
  const image = await sharp(
    Buffer.from(url.split(',')[1], 'base64'),
  ).metadata();
  assert.equal(image.format, 'jpeg');
  assert.equal(image.exif, undefined);
  return image.width;
}

test('app → API → OpenRouter adapter → API → app, with an offline transport', async () => {
  const route = {
    simulated: false,
    processors: ['OpenRouter', 'Example'],
    retentionDays: 0,
  };
  const settings = {
    enabled: true,
    route,
    timeoutMs: 5000,
    model: 'example/editor',
    upstreamProvider: 'example',
    zeroDataRetention: true,
  };
  const pictures = new Map([
    ['person', await synthetic(150, 'white')],
    ['garment', await synthetic(100, 'blue')],
  ]);
  let calls = 0;
  let widths;
  let policy;
  const client = new OpenRouterClient('test', async (_url, init) => {
    calls++;
    const body = JSON.parse(init.body);
    policy = body.provider;
    widths = await Promise.all(
      body.input_references.map((ref) => dimensions(ref.image_url.url)),
    );
    return Response.json({
      data: [{ b64_json: await synthetic(180, 'green') }],
      usage: { cost: 0.02 },
    });
  });
  let settled;
  let completed;
  const service = new TryOnService(
    new OpenRouterTryOnProvider(client, settings),
    new ImageSanitizer(),
    {
      reserve: async () => ({ reservedMicroUsd: 50000 }),
      settle: async (_, value) => {
        settled = value;
      },
    },
    {
      begin: async (_, key) => ({ key }),
      complete: async (_, key, payload) => {
        completed = { key, payload };
      },
    },
    { get: () => ({ tryOn: settings }) },
    { aiCall: () => {}, error: () => {} },
  );
  const key = createOperationId();
  let savedWidth;
  const generate = createRemoteTryOn({
    apiUrl: 'https://api.example.test',
    confirmedRoute: { ...route, sends: true },
    accessToken: async () => 'test',
    prepare: async (uri) => 'data:image/jpeg;base64,' + pictures.get(uri),
    keep: async (url) => {
      savedWidth = await dimensions(url);
      return 'memory:result';
    },
    fetchImpl: async (url, init) => {
      if (url === 'https://api.example.test/api/status')
        return Response.json({ features: { tryOn: { enabled: true, route } } });
      const body = tryOnRequest.parse(JSON.parse(init.body));
      const result = await service.generate(
        { id: 'test' },
        init.headers['Idempotency-Key'],
        body,
        new Date(),
      );
      return Response.json(result);
    },
  });
  const result = await generate(
    { personUri: 'person', garmentUri: 'garment', operationId: key },
    new AbortController().signal,
  );
  assert.deepEqual(result, { imageUri: 'memory:result', simulated: false });
  assert.deepEqual(widths, [150, 100]);
  assert.equal(savedWidth, 180);
  assert.deepEqual(policy, {
    only: ['example'],
    allow_fallbacks: false,
    data_collection: 'deny',
    zdr: true,
  });
  assert.equal(calls, 1);
  assert.deepEqual(completed, { key, payload: null });
  assert.deepEqual(settled, { counted: true, actualMicroUsd: 20000 });
});

test('local fitting requires confirmation, exact origin and single-use token', async (t) => {
  const { session } = await import('../server/local-fitting.mjs');
  let calls = 0;
  const server = session(
    (_, token) => token,
    async ({ person, garment }) => {
      calls++;
      assert.equal((await sharp(person.bytes).metadata()).exif, undefined);
      return { output: { status: 'image', bytes: garment.bytes } };
    },
  );
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  t.after(() => server.close());
  const origin = 'http://127.0.0.1:' + server.address().port;
  const photo = 'data:image/jpeg;base64,' + (await synthetic(200, 'white'));
  const token = async () => (await fetch(origin)).text();
  const post = (key, confirmed, source = origin) =>
    fetch(origin + '/generate', {
      method: 'POST',
      headers: {
        origin: source,
        'x-confirm': key,
        'content-type': 'application/json',
      },
      body: JSON.stringify({ confirmed, person: photo, garment: photo }),
    });
  const key = await token();
  assert.equal((await post(key, true, 'https://example.com')).status, 403);
  assert.equal((await post(await token(), false)).status, 422);
  assert.equal(calls, 0);
  const result = await post(key, true);
  assert.equal(result.status, 200);
  assert.equal(await dimensions((await result.json()).image), 200);
  assert.equal((await post(key, true)).status, 403);
  assert.equal(calls, 1);
});
