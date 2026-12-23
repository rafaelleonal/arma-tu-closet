import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { spawnSync } from 'node:child_process';
import { mkdtemp, readdir, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../../', import.meta.url));
const markers = ['purchase-01e-flow', 'market-dress-pair', 'market-jeans-pair'];
const fitNotesSources = [
  ['src/components/purchase/ShoppingHome.tsx', 'purchase-home'],
  ['src/storage/purchaseConsent.ts', '@tenue/purchase-consent/v1'],
  ['src/i18n/purchaseViews.es.ts', 'Antes de pagar, póntela.'],
  ['src/i18n/purchaseViews.en.ts', 'Which one do you like more?'],
  ['src/components/fit-notes/InlineFit.tsx', 'inline-fit-flow'],
  ['src/components/purchase/PurchaseEditor.tsx', 'isolated-piece'],
  ['src/i18n/shop.es.ts', 'Me la probé en tienda'],
  ['src/i18n/inlineFit.es.ts', 'Corregir talla'],
  ['src/domain/visualCategory.ts', 'lifejacket'],
  ['src/components/fit-notes/FitEntry.tsx', 'fit-notes-02-flow'],
  ['src/storage/fitNotes.ts', '@tenue/fit-notes/v1'],
  ['src/i18n/fitNotes.es.ts', 'Guardar en mis tallas'],
  ['src/i18n/fitNotes.en.ts', 'Save to my sizes'],
];
const fitNotesMarkers = fitNotesSources.map(([, marker]) => marker);
const platforms = process.argv.slice(2);
if (!platforms.length) platforms.push('ios', 'android', 'web');
assert(
  platforms.every((platform) => ['ios', 'android', 'web'].includes(platform)),
);
const source = await readFile(
  path.join(root, 'src/components/purchase/ComparisonSheet.tsx'),
  'utf8',
);
assert(
  source.includes(markers[0]),
  'Missing flow marker: release check cannot verify isolation',
);
for (const [filename, marker] of fitNotesSources) {
  const content = await readFile(path.join(root, filename), 'utf8');
  assert(
    content.includes(marker),
    `Missing phase 02 source marker in ${filename}: ${marker}`,
  );
}
const sampleHashes = new Set(
  await Promise.all(
    markers.slice(1).map(async (name) =>
      createHash('sha256')
        .update(await readFile(path.join(root, 'assets/demo', `${name}.png`)))
        .digest('hex'),
    ),
  ),
);
const temporary = await mkdtemp(path.join(tmpdir(), 'tenue-qa-release-'));
// Do not load local .env files or propagate public service configuration into QA bundles.
const env = Object.fromEntries(
  Object.entries(process.env).filter(
    ([key]) =>
      !key.startsWith('EXPO_PUBLIC_') &&
      ![
        'TENUE_SHOPPING_BETA',
        'EAS_BUILD_PROFILE',
        'TENUE_REQUIRE_TRY_ON',
      ].includes(key),
  ),
);
Object.assign(env, {
  EXPO_NO_DOTENV: '1',
  EXPO_OFFLINE: '1',
  CI: '1',
  NODE_ENV: 'production',
  EXPO_PUBLIC_PURCHASE_PREVIEW: '1',
});

async function inspect(directory, beta = false, found = new Set()) {
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    const filename = path.join(directory, entry.name);
    if (entry.isDirectory()) await inspect(filename, beta, found);
    else {
      const content = await readFile(filename);
      assert(
        !sampleHashes.has(createHash('sha256').update(content).digest('hex')),
        'Experimental sample image leaked into distribution (SHA-256 match)',
      );
      for (const marker of beta ? markers.slice(1) : markers) {
        assert(
          !entry.name.includes(marker) &&
            !content.includes(Buffer.from(marker)),
          `Experimental flow leaked into distribution: ${marker}`,
        );
      }
      if (/\.(?:js|jsbundle)$/.test(entry.name)) {
        // Metro may escape accents; Hermes may store non-ASCII strings as UTF-16.
        const hasMarker = (marker) =>
          javascript.includes(marker) ||
          content.includes(Buffer.from(marker, 'utf16le'));
        // Metro can serialize catalog accents as Unicode escape sequences.
        const javascript = content
          .toString('utf8')
          .replace(/\\(?:u([0-9a-f]{4})|x([0-9a-f]{2}))/gi, (_, unicode, hex) =>
            String.fromCharCode(Number.parseInt(unicode ?? hex, 16)),
          );
        if (beta) {
          for (const marker of [
            markers[0],
            'GarmentLabel',
            'readLabel',
            'purchaseCutout',
          ]) {
            if (hasMarker(marker)) found.add(marker);
          }
        }
        for (const marker of fitNotesMarkers) {
          if (beta && hasMarker(marker)) found.add(marker);
          if (!beta) {
            assert(
              !hasMarker(marker),
              `Phase 02 flow leaked into distribution JavaScript: ${marker}`,
            );
          }
        }
      }
    }
  }
  return found;
}

async function checkBetaProfile() {
  const eas = JSON.parse(await readFile(path.join(root, 'eas.json'), 'utf8'));
  const profile = eas.build['testflight-shop'];
  assert.equal(profile?.ios?.buildConfiguration, 'Release');
  assert.equal(eas.build['testflight-photos'].env.TENUE_REQUIRE_TRY_ON, '1');
  assert.equal(eas.submit.testflight.ios.ascAppId, '6843105228');
  assert.equal(
    profile?.extends,
    'testflight-photos',
    'Shopping beta must inherit the photos profile',
  );
  for (const key of [
    'EXPO_PUBLIC_TENUE_SHOPPING_BETA',
    'TENUE_SHOPPING_BETA',
  ]) {
    assert.equal(profile.env?.[key], '1', `Shopping beta must enable ${key}`);
    for (const [name, other] of Object.entries(eas.build)) {
      if (name !== 'testflight-shop') {
        assert.notEqual(other.extends, 'testflight-shop');
        assert.equal(
          other.env?.[key],
          undefined,
          `${name} must not enable ${key}`,
        );
      }
    }
  }
}

try {
  await checkBetaProfile();
  for (const platform of [...platforms, 'ios-beta']) {
    const beta = platform === 'ios-beta';
    const target = beta ? 'ios' : platform;
    const output = path.join(temporary, platform);
    const args =
      platform === 'web'
        ? [
            'exec',
            'expo',
            'export',
            '--platform',
            'web',
            '--output-dir',
            output,
            '--max-workers',
            '2',
          ]
        : [
            'exec',
            'expo',
            'export:embed',
            '--platform',
            target,
            '--dev',
            'false',
            '--entry-file',
            'index.ts',
            '--bundle-output',
            path.join(output, 'main.jsbundle'),
            '--assets-dest',
            path.join(output, 'assets'),
            '--max-workers',
            '2',
          ];
    console.log(`Checking ${platform} distribution bundle…`);
    const result = spawnSync('pnpm', args, {
      cwd: root,
      env: beta
        ? {
            ...env,
            EAS_BUILD_PROFILE: 'testflight-shop',
            EXPO_PUBLIC_TENUE_SHOPPING_BETA: '1',
            TENUE_SHOPPING_BETA: '1',
          }
        : env,
      encoding: 'utf8',
      timeout: 240_000,
      maxBuffer: 8 * 1024 * 1024,
    });
    // Bundler output can contain configuration; keep it private and report only status.
    assert(
      !result.error && result.status === 0,
      `${platform} export failed (${result.error?.code ?? result.status}); rerun the offline export locally to inspect diagnostics`,
    );
    const found = await inspect(output, beta);
    if (beta) {
      for (const marker of [
        markers[0],
        ...fitNotesMarkers,
        'GarmentLabel',
        'readLabel',
        'purchaseCutout',
      ]) {
        assert(
          found.has(marker),
          `Shopping beta is missing required bundle marker: ${marker}`,
        );
      }
      console.log(
        'ios-beta: purchase, sizes and native reader bridge present; synthetic samples absent.',
      );
    } else {
      console.log(`${platform}: experimental UI and sample assets absent.`);
    }
  }
} finally {
  await rm(temporary, { recursive: true, force: true });
}
