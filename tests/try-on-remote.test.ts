import assert from 'node:assert/strict';
import test from 'node:test';
import { AccountError, deleteAccount } from '../src/account/api';
import { cloudConfig } from '../src/account/config';
import { TryOnError, type TryOnInput } from '../src/ai/tryOn';
import {
  createRemoteTryOn,
  parseTryOnStatus,
  tryOnApiError,
} from '../src/ai/tryOnRemote';
import {
  createTryOnSession,
  operationsFor,
  reduceTryOn,
} from '../src/components/try-on/session';
import { createDefaultContext } from '../src/domain';

// Synthetic values only: no real photo, token or address.
const PICTURE = 'data:image/jpeg;base64,/9j/AAAA';
const TOKEN = 'test-access-token';
const API = 'https://api.example.test';

const confirmedRoute = {
  sends: true,
  simulated: false,
  processors: ['OpenRouter', 'Google'],
  retentionDays: 0,
};
function statusResponse(route: unknown = confirmedRoute) {
  return json(200, { features: { tryOn: { enabled: true, route } } });
}

function json(status: number, body: unknown): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });
}

function input(operationId: string, garmentUri = 'file:///garment.jpg') {
  return {
    operationId,
    personUri: 'file:///person.jpg',
    garmentUri,
  } satisfies TryOnInput;
}

async function failure(promise: Promise<unknown>): Promise<TryOnError> {
  try {
    await promise;
  } catch (error) {
    assert.ok(error instanceof TryOnError, String(error));
    return error;
  }
  assert.fail('expected a failure');
}

test('the status only yields a route the confirmation can be written from', () => {
  const status = (tryOn: unknown) => ({ version: '1', features: { tryOn } });
  assert.deepEqual(
    parseTryOnStatus(
      status({
        enabled: true,
        route: {
          simulated: false,
          processors: ['OpenRouter', 'Google'],
          retentionDays: 0,
        },
      }),
    ),
    {
      simulated: false,
      sends: true,
      processors: ['OpenRouter', 'Google'],
      retentionDays: 0,
    },
  );
  // The service's own simulation sends photos to it, but to nobody else.
  assert.deepEqual(
    parseTryOnStatus(
      status({
        enabled: true,
        route: { simulated: true, processors: [], retentionDays: 0 },
      }),
    ),
    { simulated: true, sends: true, processors: [], retentionDays: 0 },
  );
  for (const off of [
    status({ enabled: false, route: null }),
    status({
      enabled: true,
      route: { simulated: false, processors: [], retentionDays: 0 },
    }),
    status({
      enabled: true,
      route: {
        simulated: false,
        processors: ['OpenRouter'],
        retentionDays: -1,
      },
    }),
    status({
      enabled: true,
      route: { simulated: false, processors: [''], retentionDays: 1 },
    }),
    { features: {} },
    null,
  ])
    assert.equal(parseTryOnStatus(off), undefined);
});

test('a send carries the session, the operation key and both photos, each prepared once', async () => {
  const calls: { url: string; init: RequestInit }[] = [];
  const prepared: string[] = [];
  const kept: string[] = [];
  const generate = createRemoteTryOn({
    apiUrl: API,
    confirmedRoute,
    accessToken: async () => TOKEN,
    prepare: async (uri) => {
      prepared.push(uri);
      return `${PICTURE}${prepared.length}AAA`;
    },
    keep: async (dataUrl) => {
      kept.push(dataUrl);
      return 'file:///cache/try-on/result.jpg';
    },
    fetchImpl: async (url, init) => {
      if (url === `${API}/api/status`) return statusResponse();
      calls.push({ url: String(url), init: init ?? {} });
      return json(200, { imageDataUrl: PICTURE, simulated: false });
    },
  });
  const signal = new AbortController().signal;
  const first = await generate(input('tryon-AAAAAAAAAAAAAAAA'), signal);
  await generate(input('tryon-BBBBBBBBBBBBBBBB', 'file:///other.jpg'), signal);

  assert.deepEqual(first, {
    imageUri: 'file:///cache/try-on/result.jpg',
    simulated: false,
  });
  assert.deepEqual(kept, [PICTURE, PICTURE]);
  // The person's photo is re-encoded once for both garments.
  assert.deepEqual(prepared, [
    'file:///person.jpg',
    'file:///garment.jpg',
    'file:///other.jpg',
  ]);
  assert.equal(calls[0].url, `${API}/api/try-ons`);
  const headers = calls[0].init.headers as Record<string, string>;
  assert.equal(headers.Authorization, `Bearer ${TOKEN}`);
  assert.equal(headers['Idempotency-Key'], 'tryon-AAAAAAAAAAAAAAAA');
  assert.deepEqual(JSON.parse(String(calls[0].init.body)), {
    personImageDataUrl: `${PICTURE}1AAA`,
    garmentImageDataUrl: `${PICTURE}2AAA`,
  });
});

test('without a session, or with a photo that cannot be prepared, nothing is sent', async () => {
  let sent = 0;
  const fetchImpl = async () => {
    sent += 1;
    return json(200, {});
  };
  const signal = new AbortController().signal;
  const signedOut = createRemoteTryOn({
    apiUrl: API,
    confirmedRoute,
    accessToken: async () => undefined,
    prepare: async () => PICTURE,
    keep: async (value) => value,
    fetchImpl,
  });
  assert.equal((await failure(signedOut(input('k1'), signal))).code, 'auth');
  const unreadable = createRemoteTryOn({
    apiUrl: API,
    confirmedRoute,
    accessToken: async () => TOKEN,
    prepare: async () => {
      throw new Error('decode');
    },
    keep: async (value) => value,
    fetchImpl,
  });
  const error = await failure(unreadable(input('k2'), signal));
  assert.equal(error.code, 'image');
  assert.equal(sent, 0);
});

test('API errors say whether the same key can still recover the picture', () => {
  const cases: [string | undefined, string, boolean][] = [
    // Still running there: asking again with the same key learns how it ended.
    ['REQUEST_IN_PROGRESS', 'timeout', true],
    // The key was spent; the picture is not kept, so only a new key can make another.
    ['ALREADY_PROCESSED', 'lost', false],
    ['AI_TIMEOUT', 'timeout', false],
    ['TRY_ON_REJECTED', 'rejected', false],
    ['IMAGE_TOO_LARGE', 'image', false],
    ['QUOTA_EXCEEDED', 'quota', true],
    ['AUTH_REQUIRED', 'auth', true],
    ['FEATURE_DISABLED', 'not-configured', true],
    ['SOMETHING_NEW', 'server', false],
    [undefined, 'server', false],
  ];
  for (const [code, mapped, keep] of cases) {
    const error = tryOnApiError(code);
    assert.equal(error.code, mapped, code);
    assert.equal(error.keep, keep, code);
  }
});

test('a lost connection keeps the key; a timeout or cancel stops waiting', async () => {
  const hang: typeof fetch = (_url, init) =>
    new Promise((_resolve, reject) =>
      init?.signal?.addEventListener('abort', () =>
        reject(new Error('aborted')),
      ),
    );
  const base = {
    apiUrl: API,
    confirmedRoute,
    accessToken: async () => TOKEN,
    prepare: async () => PICTURE,
    keep: async (value: string) => value,
  };
  const offline = createRemoteTryOn({
    ...base,
    fetchImpl: async () => {
      throw new TypeError('Network request failed');
    },
  });
  const lost = await failure(
    offline(input('k1'), new AbortController().signal),
  );
  assert.deepEqual([lost.code, lost.keep], ['network', true]);

  const slow = createRemoteTryOn({ ...base, fetchImpl: hang, timeoutMs: 20 });
  const late = await failure(slow(input('k2'), new AbortController().signal));
  assert.deepEqual([late.code, late.keep], ['timeout', true]);

  const waiting = createRemoteTryOn({ ...base, fetchImpl: hang });
  const controller = new AbortController();
  const pending = waiting(input('k3'), controller.signal);
  setTimeout(() => controller.abort(), 5);
  const stopped = await failure(pending);
  assert.deepEqual([stopped.code, stopped.keep], ['aborted', true]);

  const garbled = createRemoteTryOn({
    ...base,
    fetchImpl: async (url) =>
      url === `${API}/api/status`
        ? statusResponse()
        : json(200, { imageDataUrl: 'https://x.test/a.png' }),
  });
  assert.equal(
    (await failure(garbled(input('k4'), new AbortController().signal))).code,
    'response',
  );
});

test('a key the service spent is replaced on the next send, even for a timeout', () => {
  const session = createTryOnSession(
    [],
    createDefaultContext('2026-12-06T12:00:00.000Z'),
  );
  const garment = {
    key: 'shot:file:///g.jpg',
    name: 'Chamarra de prueba',
    colors: [],
    photoUri: 'file:///g.jpg',
  };
  let state = reduceTryOn(session, { type: 'person', uri: 'file:///p.jpg' });
  state = reduceTryOn(state, { type: 'garment-added', garment });
  state = reduceTryOn(state, { type: 'continue' });
  state = reduceTryOn(state, {
    type: 'send',
    operations: { [garment.key]: 'op-1' },
  });
  const after = (keep: boolean) =>
    reduceTryOn(state, {
      type: 'failed',
      operationId: 'op-1',
      code: 'timeout',
      keep,
    });
  assert.deepEqual(
    operationsFor(after(true), () => 'op-2'),
    {
      [garment.key]: 'op-1',
    },
  );
  assert.deepEqual(
    operationsFor(after(false), () => 'op-2'),
    {
      [garment.key]: 'op-2',
    },
  );
});

test('the cloud side needs all three settings and a safe address', () => {
  const full = {
    apiUrl: 'https://api.example.test/',
    supabaseUrl: 'https://project.supabase.test',
    supabaseKey: 'sb_publishable_test',
  };
  assert.deepEqual(cloudConfig(full), {
    apiUrl: 'https://api.example.test',
    authUrl: 'https://project.supabase.test/auth/v1',
    publishableKey: 'sb_publishable_test',
  });
  assert.equal(
    cloudConfig({ ...full, apiUrl: 'http://127.0.0.1:8080' })?.apiUrl,
    'http://127.0.0.1:8080',
  );
  for (const broken of [
    { ...full, supabaseKey: ' ' },
    { ...full, apiUrl: undefined },
    { ...full, apiUrl: 'http://api.example.test' },
    { ...full, supabaseUrl: 'https://user:pass@project.supabase.test' },
    { ...full, apiUrl: 'https://api.example.test/?debug=1' },
    { ...full, apiUrl: 'not a url' },
  ])
    assert.equal(cloudConfig(broken), undefined);
});

test('deleting the account asks for a fresh sign-in only when the API says so', async () => {
  const answer = (response: Response | Error) =>
    (async () => {
      if (response instanceof Error) throw response;
      return response;
    }) as typeof fetch;
  assert.equal(
    await deleteAccount(API, TOKEN, answer(json(200, { status: 'deleted' }))),
    'deleted',
  );
  assert.equal(
    await deleteAccount(API, TOKEN, answer(json(200, { status: 'pending' }))),
    'pending',
  );
  const cases: [Response | Error, string][] = [
    [json(403, { code: 'REAUTHENTICATION_REQUIRED' }), 'reauth'],
    [json(401, { code: 'AUTH_REQUIRED' }), 'signed-out'],
    [json(500, { code: 'INTERNAL_ERROR' }), 'server'],
    [json(200, { status: 'gone' }), 'server'],
    [new TypeError('offline'), 'network'],
  ];
  for (const [response, code] of cases)
    await assert.rejects(
      deleteAccount(API, TOKEN, answer(response)),
      (error) => error instanceof AccountError && error.code === code,
    );
});

test('each garment needs the same active route as the confirmation, even on retry', async () => {
  for (const route of [
    null,
    { ...confirmedRoute, processors: ['OpenRouter'] },
    { ...confirmedRoute, processors: ['OpenRouter', 'Other'] },
    { ...confirmedRoute, retentionDays: 14 },
    { ...confirmedRoute, simulated: true },
    { simulated: true, processors: [], retentionDays: 0 },
  ]) {
    let checks = 0;
    let posts = 0;
    const generate = createRemoteTryOn({
      confirmedRoute,
      apiUrl: API,
      accessToken: async () => TOKEN,
      prepare: async () => PICTURE,
      keep: async () => 'cache',
      fetchImpl: async (url, init) => {
        if (url === `${API}/api/status`) {
          assert.equal(init?.body, undefined);
          assert.equal(init?.headers, undefined);
          return statusResponse(++checks === 1 ? confirmedRoute : route);
        }
        posts++;
        return json(200, { imageDataUrl: PICTURE, simulated: false });
      },
    });
    const signal = new AbortController().signal;
    await generate(input('first'), signal);
    for (let i = 0; i < 2; i++) {
      const error = await failure(generate(input('second', 'other'), signal));
      assert.deepEqual([error.code, error.keep], ['not-configured', true]);
    }
    assert.equal(posts, 1);
  }
});

test('invalid or oversized input never leaves the device', async () => {
  for (const data of [
    'data:image/jpeg;base64,AAAA',
    PICTURE + 'A'.repeat(4 * 1024 * 1024),
  ]) {
    let calls = 0;
    const generate = createRemoteTryOn({
      confirmedRoute,
      apiUrl: API,
      accessToken: async () => TOKEN,
      prepare: async () => data,
      keep: async () => 'cache',
      fetchImpl: async () => {
        calls++;
        return statusResponse();
      },
    });
    assert.equal(
      (await failure(generate(input('first'), new AbortController().signal)))
        .code,
      'image',
    );
    assert.equal(calls, 0);
  }
});

test('a simulated answer cannot be presented as a generated outfit', async () => {
  let saved = false;
  const generate = createRemoteTryOn({
    confirmedRoute,
    apiUrl: API,
    accessToken: async () => TOKEN,
    prepare: async () => PICTURE,
    keep: async () => {
      saved = true;
      return 'cache';
    },
    fetchImpl: async (url) =>
      url === `${API}/api/status`
        ? statusResponse()
        : json(200, { imageDataUrl: PICTURE, simulated: true }),
  });
  assert.equal(
    (await failure(generate(input('first'), new AbortController().signal)))
      .code,
    'response',
  );
  assert.equal(saved, false);
});

test('a look goes as one request with every garment, in order; one garment keeps the old shape', async () => {
  const bodies: Record<string, unknown>[] = [];
  const generate = createRemoteTryOn({
    apiUrl: API,
    confirmedRoute,
    accessToken: async () => TOKEN,
    // One letter per photo, so the order can be read back: a, b, c.
    prepare: async (uri) =>
      `${PICTURE}${uri.charAt(8).toUpperCase().repeat(4)}`,
    keep: async () => 'file:///cache/try-on/result.jpg',
    fetchImpl: async (url, init) => {
      if (url === `${API}/api/status`) return statusResponse();
      bodies.push(JSON.parse(String(init?.body)));
      return json(200, { imageDataUrl: PICTURE, simulated: false });
    },
  });
  const signal = new AbortController().signal;
  await generate(
    {
      ...input('look-1'),
      garmentUris: ['file:///a.jpg', 'file:///bb.jpg', 'file:///ccc.jpg'],
    },
    signal,
  );
  await generate(input('single-1'), signal);
  assert.deepEqual(Object.keys(bodies[0]).sort(), [
    'garmentImageDataUrls',
    'personImageDataUrl',
  ]);
  assert.deepEqual(bodies[0].garmentImageDataUrls, [
    `${PICTURE}AAAA`,
    `${PICTURE}BBBB`,
    `${PICTURE}CCCC`,
  ]);
  assert.deepEqual(Object.keys(bodies[1]).sort(), [
    'garmentImageDataUrl',
    'personImageDataUrl',
  ]);
});

for (const [looks, pieces] of [
  [1, 2],
  [2, 3],
  [3, 2],
  [3, 4],
]) {
  test(`one decode at a time for ${1 + looks * pieces} photos across ${looks} outfits`, async () => {
    let busy = 0,
      peak = 0,
      photos = 0,
      sends = 0;
    const work = async () => {
      peak = Math.max(peak, ++busy);
      await new Promise((resolve) => setTimeout(resolve, 1));
      busy--;
    };
    const generate = createRemoteTryOn({
      apiUrl: API,
      confirmedRoute,
      accessToken: async () => TOKEN,
      prepare: async () => {
        photos++;
        await work();
        return PICTURE;
      },
      keep: async () => {
        await work();
        return 'result';
      },
      fetchImpl: async (url, init) => {
        if (url === `${API}/api/status`) return statusResponse();
        assert.equal(
          JSON.parse(String(init?.body)).garmentImageDataUrls.length,
          pieces,
        );
        sends++;
        await work();
        return json(200, { imageDataUrl: PICTURE, simulated: false });
      },
    });
    await Promise.all(
      Array.from({ length: looks }, (_, i) =>
        generate(
          {
            ...input(`op-${i}`),
            garmentUris: Array.from(
              { length: pieces },
              (_, j) => `file:///${i}-${j}.jpg`,
            ),
          },
          new AbortController().signal,
        ),
      ),
    );
    assert.deepEqual(
      { peak, photos, sends },
      { peak: 1, photos: 1 + looks * pieces, sends: looks },
    );
  });
}

test('cancel during decoding skips the rest and the queued outfit, and a retry works', async () => {
  const stop = new AbortController();
  const decoded: string[] = [];
  let sends = 0;
  const generate = createRemoteTryOn({
    apiUrl: API,
    confirmedRoute,
    accessToken: async () => TOKEN,
    prepare: async (uri) => {
      decoded.push(uri);
      stop.abort();
      return PICTURE;
    },
    keep: async () => 'result',
    fetchImpl: async (url) => {
      if (url === `${API}/api/status`) return statusResponse();
      sends++;
      return json(200, { imageDataUrl: PICTURE, simulated: false });
    },
  });
  const results = await Promise.allSettled(
    ['one', 'two'].map((id) => generate(input(id), stop.signal)),
  );
  assert.ok(
    results.every(
      (result) =>
        result.status === 'rejected' && result.reason.code === 'aborted',
    ),
  );
  assert.equal(decoded.length, 1);
  assert.equal(sends, 0);
  await generate(input('retry'), new AbortController().signal);
  assert.equal(sends, 1);
});
