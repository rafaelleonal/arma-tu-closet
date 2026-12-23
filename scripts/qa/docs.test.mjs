import assert from 'node:assert/strict';
import { mkdtempSync, writeFileSync, mkdirSync, rmSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { anchors, checkDocs, links } from './docs.mjs';

test('anclas españolas, duplicadas, setext y HTML', () => {
  assert.ok(anchors('# Ejecutar `pnpm test`').has('ejecutar-pnpm-test'));
  assert.deepEqual(
    [
      ...anchors(
        '# Mi clóset\n# Mi clóset\nOtra revisión\n---\n<a id="manual"></a>',
      ),
    ],
    ['mi-clóset', 'mi-clóset-1', 'otra-revisión', 'manual'],
  );
});

test('no interpreta ejemplos de código, comentarios ni URLs como rutas', () => {
  const source =
    '```md\n[x](missing.md)\n```\n`[x](missing.md)`\n<!-- [x](missing.md) -->\n[x](https://example.com/x)\n[x][guía]\n[guía]: <con espacio.md>\n';
  assert.deepEqual(
    links(source).map((link) => link.destination),
    ['https://example.com/x', 'con espacio.md'],
  );
});

test('detecta rutas y anclas rotas sin modificar documentos reales', () => {
  const root = mkdtempSync(path.join(os.tmpdir(), 'tenue-docs-'));
  try {
    mkdirSync(path.join(root, 'docs'));
    writeFileSync(
      path.join(root, 'docs', 'destino.md'),
      '# Mi clóset\n# Mi clóset\n',
    );
    writeFileSync(path.join(root, 'imagen (1).png'), 'fixture');
    writeFileSync(
      path.join(root, 'README.md'),
      '[a](docs/destino.md#mi-cl%C3%B3set)\n[b](docs/destino.md#mi-clóset-1)\n[c](imagen%20(1).png)\n[d](docs/no.md)\n[e](docs/destino.md#no)\n[f](https://example.com/no.md)\n',
    );
    const errors = checkDocs(root, ['README.md', 'docs/destino.md']);
    assert.equal(errors.length, 2);
    assert.match(errors[0], /README.md:4: destino inexistente/);
    assert.match(errors[1], /README.md:5: ancla inexistente/);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test('un archivo privado local no debe ser necesario para entender la guía pública', () => {
  const root = mkdtempSync(path.join(os.tmpdir(), 'tenue-docs-'));
  try {
    writeFileSync(
      path.join(root, 'README.md'),
      '[público](docs/)\n[privado](privado.md)',
    );
    mkdirSync(path.join(root, 'docs'));
    writeFileSync(path.join(root, 'docs/guia.md'), '# Guía');
    writeFileSync(path.join(root, 'privado.md'), '# Solo en este equipo');
    const errors = checkDocs(
      root,
      ['README.md'],
      ['README.md', 'docs/guia.md'],
    );
    assert.equal(errors.length, 1);
    assert.match(errors[0], /privado fuera de Git/);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});
