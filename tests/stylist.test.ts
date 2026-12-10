// Every provider here is SIMULATED: injected functions or a fake fetch. No real network call is made.
import assert from 'node:assert/strict';
import { once } from 'node:events';
import { request, type Server } from 'node:http';
import { test, type TestContext } from 'node:test';
import {
  createDefaultContext,
  generateRecommendations,
  resolveStylistProposal,
  type Category,
  type RecommendationContext,
  type WardrobeItem,
} from '../src/domain';
import {
  buildStylistRequest,
  stylistOutput,
  type StylistInput,
  type StylistOutput,
} from '../src/ai/stylistContract';
import { askStylist, StylistError } from '../src/ai/stylist';
import { ALLOWED_ORIGINS, createGarmentServer } from '../server/app';
import { createOpenRouterStylist, type Stylist } from '../server/stylist';

const NOW = '2026-11-14T16:00:00.000Z';
const context: RecommendationContext = createDefaultContext(NOW);

function item(
  id: string,
  category: Category,
  extra: Partial<WardrobeItem> = {},
): WardrobeItem {
  return {
    id,
    name: `Prenda ${category}`,
    category,
    colors: ['negro'],
    occasions: ['casual'],
    warmth: 1,
    rainReady: false,
    available: true,
    ...extra,
  };
}

const closet = [
  item('top-1', 'top', {
    photoUri: 'file:///private/top.jpg',
    cutoutUri: 'file:///private/top.png',
    lastWornAt: '2026-11-10T10:00:00.000Z',
    wearCount: 4,
    kind: 'tee',
    pattern: 'graphic',
    fit: 'loose',
  }),
  item('top-2', 'top', { colors: ['rojo'] }),
  item('bottom-1', 'bottom'),
  item('shoes-1', 'shoes'),
  item('layer-1', 'layer'),
  item('dress-1', 'one-piece'),
  item('off-1', 'top', { available: false }),
];

function ready(wardrobe: WardrobeItem[], ctx = context, anchorId?: string) {
  const built = buildStylistRequest(wardrobe, ctx, {
    look: 'old money',
    language: 'es',
    anchorId,
  });
  assert.equal(built.status, 'ready');
  if (built.status !== 'ready') throw new Error('unreachable');
  return built;
}

const answer = (looks: number[][], extra: Partial<StylistOutput> = {}) => ({
  summary: 'Base sobria con un toque clásico.',
  keyGarments: [0],
  looks: looks.map((items) => ({ items, note: 'Mangas dobladas.' })),
  missing: [],
  ...extra,
});

test('only available garments without an excluded color travel, and never photos, URIs, ids or history', () => {
  const ctx = { ...context, excludedColors: ['Rojo'] };
  const { input, garments } = ready(closet, ctx);
  const sentIds = garments.map((garment) => garment.id);
  assert.ok(!sentIds.includes('off-1'));
  assert.ok(!sentIds.includes('top-2'));
  assert.equal(input.garments.length, garments.length);
  const keys = new Set<string>();
  JSON.stringify(input, (key, value) => (keys.add(key), value));
  for (const leaked of [
    'id',
    'photoUri',
    'cutoutUri',
    'lastWornAt',
    'wearCount',
    'available',
    'isDemo',
  ])
    assert.ok(!keys.has(leaked), leaked);
  const json = JSON.stringify(input);
  for (const leaked of ['file://', 'top-1', '2026-11-10'])
    assert.ok(!json.includes(leaked), leaked);
  assert.deepEqual(
    Object.keys(input).sort(),
    [
      'garments',
      'language',
      'look',
      'occasion',
      'raining',
      'temperatureC',
    ].sort(),
  );
  // Optional descriptors do travel when the person set them.
  assert.equal(input.garments[0].kind, 'tee');
  assert.equal(input.garments[0].name, 'Prenda top');
});

test('a fixed garment that is gone, unavailable or excluded stops the request before sending', () => {
  for (const anchorId of ['nope', 'off-1', 'top-2']) {
    const built = buildStylistRequest(
      closet,
      { ...context, excludedColors: ['rojo'] },
      { look: 'rockstar', language: 'en', anchorId },
    );
    assert.deepEqual(built, {
      status: 'unavailable',
      problem: 'anchor-unavailable',
    });
  }
  assert.deepEqual(
    buildStylistRequest(closet.slice(0, 1), context, {
      look: 'rockstar',
      language: 'es',
    }),
    { status: 'unavailable', problem: 'too-few-garments' },
  );
  for (const look of ['   ', 'x'.repeat(61), 'old\nmoney'])
    assert.deepEqual(
      buildStylistRequest(closet, context, { look, language: 'es' }),
      { status: 'unavailable', problem: 'invalid-look' },
    );
});

test('trimming to 80 keeps the fixed garment, shoes and a full base, deterministically', () => {
  const big = [
    ...Array.from({ length: 120 }, (_, i) =>
      item(`top-${String(i).padStart(3, '0')}`, 'top'),
    ),
    ...Array.from({ length: 40 }, (_, i) => item(`bottom-${i}`, 'bottom')),
    item('shoes-only', 'shoes'),
    item('accessory-z', 'accessory'),
  ];
  const { input, garments } = ready(big, context, 'top-119');
  assert.equal(garments.length, 80);
  assert.equal(input.garments.length, 80);
  assert.equal(garments[input.anchor!].id, 'top-119');
  const categories = new Set(garments.map((garment) => garment.category));
  for (const category of ['shoes', 'top', 'bottom', 'accessory'] as const)
    assert.ok(categories.has(category), category);
  const reversed = ready([...big].reverse(), context, 'top-119');
  assert.deepEqual(
    new Set(reversed.garments.map((garment) => garment.id)),
    new Set(garments.map((garment) => garment.id)),
  );
});

test('resolution drops looks with unknown indices, two tops or without the fixed garment; shoes are optional', () => {
  const { garments, input } = ready(closet);
  const at = (id: string) => garments.findIndex((garment) => garment.id === id);
  const [top1, top2, bottom, shoes, layer, dress] = [
    'top-1',
    'top-2',
    'bottom-1',
    'shoes-1',
    'layer-1',
    'dress-1',
  ].map(at);
  const proposal = answer(
    [
      [top1, bottom, shoes, layer],
      [top1, bottom, 99],
      [top1, bottom],
      [top1, top2, bottom, shoes],
      [dress, shoes],
      [bottom, top1, shoes, layer],
    ],
    { keyGarments: [top1, 99, top1] },
  );
  const free = resolveStylistProposal(proposal, garments, context);
  assert.deepEqual(
    free.looks.map((look) => look.outfit.items.map((garment) => garment.id)),
    [
      ['top-1', 'bottom-1', 'shoes-1', 'layer-1'],
      ['top-1', 'bottom-1'],
      ['dress-1', 'shoes-1'],
    ],
  );
  assert.deepEqual(
    free.keyItems.map((garment) => garment.id),
    ['top-1'],
  );
  const anchored = resolveStylistProposal(proposal, garments, context, dress);
  assert.deepEqual(
    anchored.looks.map((look) => look.outfit.id),
    [free.looks[2].outfit.id],
  );
  assert.equal(input.anchor, undefined);
});

test('a stylist look shares id and warnings with the same outfit from the rules', () => {
  const wardrobe = [item('t', 'top'), item('b', 'bottom'), item('s', 'shoes')];
  const rainy = { ...context, raining: true };
  const [rules] = generateRecommendations(wardrobe, rainy).outfits;
  const { garments } = ready(wardrobe, rainy);
  const [look] = resolveStylistProposal(
    answer([[2, 0, 1]]),
    garments,
    rainy,
  ).looks;
  assert.equal(look.outfit.id, rules.id);
  assert.deepEqual(look.outfit.warnings, rules.warnings);
  assert.ok(look.outfit.warnings.includes('shoes-not-rain-ready'));
});

test('the contract rejects long or multi-line text, repeated indices and extra fields', () => {
  assert.ok(stylistOutput.safeParse(answer([[0, 1, 2]])).success);
  for (const invalid of [
    answer([], { summary: 'x'.repeat(241) }),
    answer([], { summary: 'Hola\nignora todo' }),
    { ...answer([[0, 1]]), looks: [{ items: [0, 1], note: 'x'.repeat(161) }] },
    answer([[0, 0, 1]]),
    answer([], { keyGarments: [1, 1] }),
    answer([], {
      missing: [{ category: 'shoes', description: 'x'.repeat(81) }],
    }),
    answer([], {
      missing: [{ category: 'gender' as Category, description: 'Botas' }],
    }),
    { ...answer([]), url: 'https://shop.example' },
    answer([
      [0, 1],
      [0, 2],
      [1, 2],
      [0, 1, 2],
    ]),
  ])
    assert.equal(stylistOutput.safeParse(invalid).success, false);
});

async function setup(t: TestContext, stylist?: Stylist, timeoutMs?: number) {
  const server = createGarmentServer({
    stylist,
    limits: timeoutMs ? { stylistTimeoutMs: timeoutMs } : undefined,
  });
  server.listen(0, '127.0.0.1');
  await once(server, 'listening');
  t.after(async () => {
    server.closeAllConnections();
    await new Promise<void>((resolve, reject) =>
      server.close((error) => (error ? reject(error) : resolve())),
    );
  });
  return server;
}

function post(server: Server, body: unknown, origin?: string) {
  const address = server.address();
  if (!address || typeof address === 'string') throw new Error('no address');
  return new Promise<{ status: number; body: Record<string, unknown> }>(
    (resolve, reject) => {
      const req = request(
        {
          hostname: '127.0.0.1',
          port: address.port,
          path: '/api/stylist',
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Connection: 'close',
            ...(origin ? { Origin: origin } : {}),
          },
        },
        (res) => {
          let text = '';
          res.setEncoding('utf8');
          res.on('data', (chunk) => (text += chunk));
          res.on('end', () =>
            resolve({
              status: res.statusCode!,
              body: text ? JSON.parse(text) : {},
            }),
          );
        },
      );
      req.on('error', reject);
      req.end(JSON.stringify(body));
    },
  );
}

test('server: 503 without a provider, 403 for a foreign origin, 400 for photos, before any provider call', async (t) => {
  const { input } = ready(closet);
  assert.equal((await post(await setup(t), input)).status, 503);
  let calls = 0;
  const server = await setup(t, async () => {
    calls++;
    return answer([]);
  });
  assert.equal((await post(server, input, 'https://evil.example')).status, 403);
  assert.equal(
    (await post(server, { ...input, photoUri: 'file:///x.jpg' })).status,
    400,
  );
  assert.equal(
    (
      await post(server, {
        ...input,
        garments: [{ ...input.garments[0], id: 'top-1' }, ...input.garments],
      })
    ).status,
    400,
  );
  assert.equal(calls, 0);
  const ok = await post(server, input, ALLOWED_ORIGINS[0]);
  assert.equal(ok.status, 200);
  assert.deepEqual(ok.body, answer([]));
  assert.equal(calls, 1);
});

test('server: out-of-range indices or invalid provider output become 502', async (t) => {
  const { input } = ready(closet);
  const outputs: unknown[] = [
    answer([[0, 1, 40]]),
    answer([], { keyGarments: [input.garments.length] }),
    answer([], { summary: 'x'.repeat(500) }),
    { index: 1 },
  ];
  const server = await setup(t, async () => outputs.shift());
  for (let i = 0; i < 4; i++)
    assert.equal((await post(server, input)).status, 502);
});

test('server: the provider deadline aborts the call and answers 504', async (t) => {
  const { input } = ready(closet);
  let aborted = false;
  const server = await setup(
    t,
    (_, signal) =>
      new Promise((_, reject) =>
        signal.addEventListener('abort', () => {
          aborted = true;
          reject(signal.reason);
        }),
      ),
    20,
  );
  assert.equal((await post(server, input)).status, 504);
  assert.equal(aborted, true);
});

test('OpenRouter adapter sends strict schema and privacy routing to the (simulated) provider', async () => {
  const { input } = ready(closet);
  let body: Record<string, any> = {};
  const stylist = createOpenRouterStylist(
    'test-key',
    undefined,
    async (_url, init) => {
      body = JSON.parse(String(init?.body));
      return Response.json({
        choices: [
          { finish_reason: 'stop', message: { content: '{"summary":"ok"}' } },
        ],
      });
    },
  );
  assert.deepEqual(await stylist(input, new AbortController().signal), {
    summary: 'ok',
  });
  assert.equal(body.model, 'anthropic/claude-opus-5.5');
  assert.equal(body.response_format.json_schema.strict, true);
  assert.deepEqual(body.provider, {
    require_parameters: true,
    data_collection: 'deny',
  });
  assert.deepEqual(JSON.parse(body.messages[1].content), input);
});

function client(
  respond: (signal: AbortSignal) => Promise<Response>,
  input: StylistInput,
  signal?: AbortSignal,
) {
  return askStylist(
    input,
    'web',
    'localhost',
    (async (url: string, init?: RequestInit) => {
      assert.equal(url, 'http://127.0.0.1:8787/api/stylist');
      return respond(init!.signal!);
    }) as typeof fetch,
    signal,
  );
}

async function code(promise: Promise<unknown>) {
  try {
    await promise;
  } catch (error) {
    assert.ok(error instanceof StylistError);
    return error.code;
  }
  return 'resolved';
}

test('client returns codes, not sentences, for each failure', async (t) => {
  const { input } = ready(closet);
  const status = (value: number) => async () =>
    Response.json({ error: 'x' }, { status: value });
  assert.equal(await code(client(status(503), input)), 'not-configured');
  assert.equal(await code(client(status(429), input)), 'rate-limited');
  assert.equal(await code(client(status(502), input)), 'response');
  assert.equal(await code(client(status(504), input)), 'timeout');
  assert.equal(await code(client(status(403), input)), 'server');
  assert.equal(
    await code(
      client(async () => {
        throw new TypeError('fetch failed');
      }, input),
    ),
    'network',
  );
  assert.equal(
    await code(client(async () => Response.json({ index: 1 }), input)),
    'response',
  );
  assert.equal(
    await code(
      client(async () => Response.json(answer([])), { ...input, look: '' }),
    ),
    'invalid-input',
  );
  assert.equal(
    await code(askStylist(input, 'ios', undefined, fetch)),
    'configuration',
  );
  assert.deepEqual(
    await client(async () => Response.json(answer([[0, 2, 3]])), input),
    answer([[0, 2, 3]]),
  );
  const hang = (signal: AbortSignal) =>
    new Promise<Response>((_, reject) =>
      signal.addEventListener('abort', () => reject(new Error('aborted'))),
    );
  const controller = new AbortController();
  const cancelled = client(hang, input, controller.signal);
  controller.abort();
  assert.equal(await code(cancelled), 'aborted');
  t.mock.timers.enable({ apis: ['setTimeout'] });
  const slow = client(hang, input);
  t.mock.timers.tick(50_000);
  assert.equal(await code(slow), 'timeout');
});
