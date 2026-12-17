// Development only. One short-lived loopback session, never mounted on the API.
import { createServer } from 'node:http';
import { randomUUID } from 'node:crypto';
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import { parseEnv } from 'node:util';
import { Buffer } from 'node:buffer';

const api = createRequire(
  new URL('../../arma-tu-outfit-api/dist/modules/ai/index.js', import.meta.url),
);
const { ImageSanitizer } = api('./image-sanitizer');
const { OpenRouterClient, OpenRouterTryOnProvider } = api(
  './providers/openrouter.provider',
);
const settings = {
  model: 'google/gemini-nano-banana-3',
  upstreamProvider: 'google-vertex/global',
  resolution: '1K',
  zeroDataRetention: true,
};
export const route = {
  simulated: false,
  processors: ['OpenRouter', 'Google Vertex AI'],
  retentionDays: 90,
};
const sanitizer = new ImageSanitizer();

async function generate(photos, signal) {
  const key = parseEnv(
    readFileSync(
      new URL('../../arma-tu-outfit-api/.env', import.meta.url),
      'utf8',
    ),
  ).OPENROUTER_API_KEY;
  if (!key) throw Error();
  const response = await fetch('https://openrouter.ai/api/v1/endpoints/zdr', {
    signal,
    redirect: 'error',
  });
  if (
    !response.ok ||
    !(await response.json()).data.some(
      (e) =>
        e.model_id === settings.model &&
        e.tag === settings.upstreamProvider &&
        e.safety_retention === true,
    )
  )
    throw Error();
  const client = new OpenRouterClient(key, (url, init) =>
    fetch(url, { ...init, redirect: 'error' }),
  );
  return new OpenRouterTryOnProvider(client, settings).generate(photos, signal);
}

async function clean(url) {
  if (
    typeof url !== 'string' ||
    !url.startsWith('data:image/jpeg;base64,') ||
    url.length > 4194304 + 23
  )
    throw Error();
  return sanitizer.sanitize(Buffer.from(url.slice(23), 'base64'), 1536);
}

export function session(page, send = generate) {
  let attempts = 3,
    busy = false;
  const tokens = new Set();
  return createServer({ requestTimeout: 15000 }, async (req, res) => {
    const host = '127.0.0.1:' + req.socket.localPort;
    const nonce = randomUUID();
    res.setHeader('Cache-Control', 'no-store');
    res.setHeader(
      'Content-Security-Policy',
      `default-src 'none'; frame-ancestors 'none'; base-uri 'none'; form-action 'none'; style-src 'unsafe-inline'; img-src 'self' data: blob:; connect-src 'self'; script-src 'nonce-${nonce}'`,
    );
    res.setHeader('Cross-Origin-Resource-Policy', 'same-origin');
    if (req.headers.host !== host) return res.writeHead(403).end();
    if (req.method === 'GET' && req.url === '/') {
      if (tokens.size >= 8) tokens.delete(tokens.values().next().value);
      const token = randomUUID();
      tokens.add(token);
      return res
        .writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' })
        .end(page(nonce, token, req.headers['accept-language']));
    }
    if (req.method === 'GET' && req.url === '/demo') {
      return res
        .writeHead(200, { 'Content-Type': 'image/png' })
        .end(
          readFileSync(
            new URL('../assets/demo/chamarra-mezclilla.png', import.meta.url),
          ),
        );
    }
    if (
      req.method !== 'POST' ||
      req.url !== '/generate' ||
      req.headers.origin !== 'http://' + host ||
      req.headers['content-type'] !== 'application/json' ||
      !tokens.delete(req.headers['x-confirm'])
    )
      return res.writeHead(403).end();
    if (busy || !attempts) return res.writeHead(429).end();
    busy = true;
    const cancel = new AbortController();
    res.once('close', () => cancel.abort());
    const signal = AbortSignal.any([cancel.signal, AbortSignal.timeout(90000)]);
    try {
      const chunks = [];
      let size = 0;
      for await (const chunk of req) {
        size += chunk.length;
        if (size > 8400000) throw Error();
        chunks.push(chunk);
      }
      const body = JSON.parse(Buffer.concat(chunks).toString());
      if (body.confirmed !== true) throw Error();
      const person = await clean(body.person);
      const garment = await clean(body.garment);
      signal.throwIfAborted();
      attempts--;
      const { output, costMicroUsd } = await send({ person, garment }, signal);
      if (output?.status !== 'image') throw Error();
      const result = await sanitizer.sanitize(output.bytes, 2048);
      res.writeHead(200, { 'Content-Type': 'application/json' }).end(
        JSON.stringify({
          image: 'data:image/jpeg;base64,' + result.bytes.toString('base64'),
          costMicroUsd,
        }),
      );
    } catch {
      res.writeHead(422).end();
    } finally {
      busy = false;
    }
  });
}
