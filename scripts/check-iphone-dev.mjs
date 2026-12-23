// Local preflight only. Actual devices and signing are chosen interactively in EAS.
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const require = createRequire(import.meta.url);
const root = fileURLToPath(new URL('../', import.meta.url));
const profile = JSON.parse(readFileSync(root + 'eas.json', 'utf8')).build
  .development;
const ios = { ...profile, ...profile.ios };
assert.equal(ios.distribution, 'internal', 'Se requiere distribución interna');
assert.equal(ios.developmentClient, true, 'Falta el cliente de desarrollo');
assert(!ios.simulator, 'Este perfil es para un iPhone físico');
assert.equal(
  ios.buildConfiguration ?? 'Debug',
  'Debug',
  'El lector requiere Debug',
);
assert.equal(ios.env.APP_VARIANT, 'development');

function expoJSON(bin, args) {
  const output = execFileSync(
    process.execPath,
    [require.resolve(bin), ...args],
    {
      cwd: root,
      encoding: 'utf8',
      env: {
        ...process.env,
        ...ios.env,
        EXPO_NO_DOTENV: '1',
        EXPO_NO_TELEMETRY: '1',
        EXPO_OFFLINE: '1',
      },
    },
  );
  return JSON.parse(output);
}

const config = expoJSON('expo/bin/cli', ['config', '--json']);
assert.equal(config.ios.bundleIdentifier, 'mx.rafaleon.outfit.dev');
assert.equal(config.name, 'Tenue (dev)');
const { modules } = expoJSON('expo/bin/autolinking', [
  'resolve',
  '--platform',
  'apple',
  '--json',
]);
assert(
  modules.some((pkg) =>
    pkg.modules?.some((m) => m.class === 'GarmentLabelModule'),
  ),
  'Expo no detectó el lector de prendas y etiquetas',
);
console.log(
  'Tenue (dev) · iPhone físico · perfil interno · lector detectado por Expo.',
);
console.log(
  'En EAS, verifica que el perfil incluya únicamente tu iPhone antes de compilar.',
);
