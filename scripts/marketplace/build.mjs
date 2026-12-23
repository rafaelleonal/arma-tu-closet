// One offline file for product review, with the app's own sheet and demo assets.
import { execFileSync } from 'node:child_process';
import {
  readFileSync,
  writeFileSync,
  mkdirSync,
  mkdtempSync,
  rmSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../../', import.meta.url));
const dest = join(root, 'output/marketplace');
const temp = mkdtempSync(join(tmpdir(), 'tenue-review-'));
try {
  const bundle = join(temp, 'review.js');
  execFileSync(
    'pnpm',
    [
      'exec',
      'expo',
      'export:embed',
      '--entry-file',
      'scripts/marketplace/review.jsx',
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
      stdio: 'inherit',
      env: {
        ...process.env,
        EXPO_NO_TELEMETRY: '1',
        EXPO_OFFLINE: '1',
        EXPO_NO_DOTENV: '1',
      },
    },
  );
  const js = readFileSync(bundle, 'utf8').replace(
    /uri:"\/assets\/(assets\/[\w/-]+)\.[a-f0-9]{32}\.(png|jpg|webp)"/g,
    (_, path, ext) => {
      const data = readFileSync(join(root, path + '.' + ext), 'base64');
      return (
        'uri:"data:image/' +
        (ext === 'jpg' ? 'jpeg' : ext) +
        ';base64,' +
        data +
        '"'
      );
    },
  );
  if (
    js.includes('uri:"/assets/') ||
    !js.includes('uri:"data:image/png;base64,')
  )
    throw Error('Revisar rutas de imágenes de Metro');
  const html = readFileSync(
    new URL('./revision.html', import.meta.url),
    'utf8',
  );
  const marker = '/* MARKETPLACE_BUNDLE */';
  if (!html.includes(marker))
    throw Error('Falta el marcador para el paquete de revisión');
  mkdirSync(dest, { recursive: true });
  const review = html.replace(marker, () =>
    js.replace(/<\/script/gi, '<\\/script'),
  );
  // Keep the existing local review link working as well as the named example.
  for (const name of [
    'revision.html',
    'tenue-ejemplo.html',
    'tenue-espejo.html',
  ]) {
    writeFileSync(join(dest, name), review);
    console.log('output/marketplace/' + name);
  }
} finally {
  rmSync(temp, { recursive: true, force: true });
}
