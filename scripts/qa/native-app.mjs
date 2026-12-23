import sharp from 'sharp';
import { samplePhotos } from './fit-fixtures.mjs';
// Runs the real RN web UI offline in JSDOM. This does not verify native APIs or layout.
import { execFileSync } from 'node:child_process';
import { mkdtemp, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { JSDOM, VirtualConsole } from 'jsdom';

const root = fileURLToPath(new URL('../../', import.meta.url));
export async function buildReview(kind = 'purchase') {
  const fit = kind === 'fit';
  const temp = await mkdtemp(join(tmpdir(), 'tenue-native-qa-'));
  try {
    const bundle = join(temp, 'review.js');
    execFileSync(
      'pnpm',
      [
        'exec',
        'expo',
        'export:embed',
        '--entry-file',
        fit ? 'scripts/qa/fit-entry.jsx' : 'scripts/qa/native-entry.jsx',
        '--bundle-output',
        bundle,
        '--platform',
        'web',
        '--max-workers',
        '2',
        '--dev',
        'false',
      ],
      {
        cwd: root,
        stdio: 'pipe',
        env: {
          ...Object.fromEntries(
            Object.entries(process.env).filter(
              ([key]) => !key.startsWith('EXPO_PUBLIC_'),
            ),
          ),
          EXPO_NO_TELEMETRY: '1',
          EXPO_OFFLINE: '1',
          EXPO_NO_DOTENV: '1',
        },
      },
    );
    let js = await readFile(bundle, 'utf8');
    const matches = [
      ...js.matchAll(
        /uri:"\/assets\/(assets\/[\w/-]+)\.[a-f0-9]{32}\.(png|jpg|jpeg|webp)"/g,
      ),
    ];
    const compact = async (filename) =>
      /market-(dress|jeans)-pair/.test(filename)
        ? sharp(filename)
            .resize({ width: 980, withoutEnlargement: true })
            .png({ palette: true, colors: 240 })
            .toBuffer()
        : sharp(filename)
            .resize({
              width: 360,
              height: 360,
              fit: 'inside',
              withoutEnlargement: true,
            })
            .png({ palette: true, colors: 96 })
            .toBuffer();
    if (fit) {
      const samples = await samplePhotos();
      for (const [name, uri] of Object.entries(samples))
        js = js.replaceAll(name, uri);
    }
    for (const [match, path, ext] of matches) {
      if (fit) {
        const data = await compact(join(root, `${path}.${ext}`));
        js = js.replaceAll(
          match,
          'uri:"data:image/png;base64,' + data.toString('base64') + '"',
        );
        continue;
      }
      const data = await readFile(join(root, `${path}.${ext}`), 'base64');
      js = js.replaceAll(
        match,
        `uri:"data:image/${ext === 'jpg' ? 'jpeg' : ext};base64,${data}"`,
      );
    }
    for (const [key, name] of [
      ['__QA_DRESS__', 'vestido-blanco'],
      ['__QA_SHOES__', 'zapatos-rojos'],
      ['__QA_TEE__', 'playera-blanca'],
      ['__QA_JEANS__', 'jeans-azules'],
    ]) {
      if (fit) {
        const data = await compact(join(root, 'assets/demo/' + name + '.png'));
        js = js.replaceAll(
          key,
          'data:image/png;base64,' + data.toString('base64'),
        );
        continue;
      }
      const data = await readFile(
        join(root, 'assets/demo/' + name + '.png'),
        'base64',
      );
      js = js.replaceAll(key, 'data:image/png;base64,' + data);
    }
    if (js.includes('uri:"/assets/'))
      throw new Error('Unresolved Metro asset URL');
    return `<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Tenue · Private QA</title><style>html,body,#root{height:100%;margin:0}body{overflow:hidden}#root{display:flex}</style></head><body><div id="root"></div><script>${js.replace(/<\/script/gi, '<\\/script')}</script></body></html>`;
  } finally {
    await rm(temp, { recursive: true, force: true });
  }
}

export async function mountReview(
  html,
  {
    width = 390,
    lang = 'es',
    dark = false,
    demo = false,
    fixtures = false,
    localFile = false,
    fault = '',
    worn = '',
    look = '',
    pace = '',
  } = {},
) {
  const errors = [];
  const console = new VirtualConsole();
  console.on('jsdomError', (error) => errors.push(error));
  console.on('error', (...args) =>
    errors.push(new Error(args.map(String).join(' '))),
  );
  const params = new URLSearchParams({
    lang,
    fault,
    worn,
    look,
    pace,
    theme: dark ? 'midnight' : 'mist',
    fixtures: fixtures ? '1' : '0',
    demo: demo ? '1' : '0',
  });
  const dom = new JSDOM(html, {
    url: localFile
      ? 'file:///local-review/index.html'
      : `https://tenue.invalid/?${params}`,
    pretendToBeVisual: true,
    runScripts: 'dangerously',
    virtualConsole: console,
    beforeParse(window) {
      const height = width <= 320 ? 568 : 844;
      Object.assign(window, {
        TextEncoder,
        TextDecoder,
        innerWidth: width,
        innerHeight: height,
        __reviewErrors: errors,
        matchMedia: (query) => ({
          matches:
            query.includes('reduced-motion') ||
            (dark && query.includes('prefers-color-scheme: dark')),
          media: query,
          addEventListener() {},
          removeEventListener() {},
          addListener() {},
          removeListener() {},
        }),
        ResizeObserver: class {
          observe() {}
          unobserve() {}
          disconnect() {}
        },
      });
      const blocked = () => {
        const error = new Error('External request blocked by private QA');
        errors.push(error);
        throw error;
      };
      window.fetch = blocked;
      window.XMLHttpRequest.prototype.open = blocked;
      window.WebSocket = class {
        constructor() {
          blocked();
        }
      };
      window.HTMLElement.prototype.scrollTo = function () {};
      Object.defineProperty(window.HTMLElement.prototype, 'clientWidth', {
        value: width,
      });
      Object.defineProperty(window.HTMLElement.prototype, 'clientHeight', {
        value: height,
      });
      window.addEventListener('error', (event) => {
        if (event.error) errors.push(event.error);
      });
      window.addEventListener('unhandledrejection', (event) =>
        errors.push(event.reason),
      );
    },
  });
  const mounted = () =>
    dom.window.document.querySelector('[data-testid="native-review"]');
  for (let i = 0; i < 4 || (i < 40 && !errors.length && !mounted()); i++)
    await new Promise((resolve) => setTimeout(resolve, 40));
  if (errors.length) {
    dom.window.close();
    throw new AggregateError(errors, 'Native review failed to mount');
  }
  if (!mounted()) {
    dom.window.close();
    throw new Error('Native review root did not render');
  }
  return { window: dom.window, close: () => dom.window.close() };
}
