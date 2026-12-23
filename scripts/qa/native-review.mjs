import assert from 'node:assert/strict';
import { buildReview } from './native-app.mjs';
import { journey } from './native-session.mjs';
import {
  mkdir,
  mkdtemp,
  writeFile,
  rm,
  rename,
  readFile,
} from 'node:fs/promises';
import { execFileSync } from 'node:child_process';
import { join } from 'node:path';
import { tmpdir } from 'node:os';

const html = await buildReview();
let passed = 0;
async function test(name, opts, run) {
  const s = await journey(html, opts);
  try {
    await run(s);
    s.check();
    console.log(++passed, name);
  } finally {
    s.close();
  }
}
async function open(s) {
  await s.click('¿Lo compro?');
  assert(s.root().querySelector('[data-testid="purchase-01e-flow"]'));
  for (const label of [
    'Tomar una foto',
    'Elegir foto o captura',
    'Elegir sin foto',
  ])
    s.find(label);
  assert.doesNotMatch(
    s.root().textContent,
    /English|Preparar venta|Tema oscuro/,
  );
}
async function select(s) {
  assert.doesNotMatch(s.root().textContent, /Ver con mi ropa/);
  await s.click(
    s.root().textContent.includes('Otra prenda') ? 'Chamarra' : 'Capa exterior',
  );
  s.expect('¿De qué color es?');
  await s.click('Azul');
  s.find('Editar prenda');
}
await test(
  'Cámara, cancelación, foto temporal y dibujo sin servicio',
  { fixtures: true },
  async (s) => {
    await open(s);
    await s.click('Tomar una foto');
    await s.pick('cancel');
    await s.click('Tomar una foto');
    await s.pick('camera');
    await select(s);
    s.expect('En tienda');
    s.expect('Dibujo de referencia');
    assert.doesNotMatch(s.root().textContent, /Probar en el Espejo/);
    await s.click('Guardar idea');
    s.expect('Para después');
    await s.click('Para después');
    s.expect('Dibujo de referencia');
    s.find('Guardar cambios');
    await s.click('Dejar pasar');
    s.expect('se quita de Para después');
    await s.click('Volver a mi clóset');
    assert(!s.root().textContent.includes('Para después'));
  },
);
await test(
  'Captura, validación de enlace, antes y después y recuperación de la idea',
  { fixtures: true, width: 320, dark: true },
  async (s) => {
    await open(s);
    await s.click('Elegir foto');
    await s.pick('library');
    await s.click('Cambiar foto');
    await s.click('Elegir foto');
    await s.pick('library');
    await s.click(
      s.root().textContent.includes('Otra prenda')
        ? 'Chamarra'
        : 'Capa exterior',
    );
    await s.click('Azul');
    await s.click('Editar prenda');
    await s.click('Agregar enlace');
    await s.type('http://tienda.example');
    await s.click('Guardar enlace');
    s.expect('Usa un enlace https://');
    await s.type('https://tienda.example/prenda');
    await s.click('Guardar enlace');
    await s.click('Ver con mi ropa');
    s.find('Abrir tienda.example');
    await s.click('Quitar');
    assert(!s.root().querySelector('[data-testid="candidate"]'));
    await s.click('Poner');
    assert(s.root().querySelector('[data-testid="candidate"]'));
    await s.click('Guardar idea');
    await s.click('Para después');
    s.find('Abrir tienda.example');
    await s.click('Dejar pasar');
    await s.click('Deshacer');
    s.find('Abrir tienda.example');
    await s.click('Dejar pasar');
    await s.click('Volver a mi clóset');
    assert(!s.root().textContent.includes('Para después'));
  },
);
await test(
  'Medidas voluntarias, error recuperable y limpieza al salir',
  {},
  async (s) => {
    await open(s);
    await s.click('Chamarra de mezclilla');
    await s.click('Talla M');
    await s.click('Comparar con la mía');
    await s.type('0');
    s.expect('mayor que 0');
    await s.type('51');
    await s.type('62', 1);
    s.expect('3 cm más ancha');
    s.expect('Mismo largo');
    await s.click('Listo');
    await s.click('Comparar con la mía');
    assert.deepEqual(
      [...s.root().querySelectorAll('input')].map((i) => i.value),
      ['', ''],
    );
    await s.click('Cerrar');
  },
);
await test(
  'Clóset vacío, ejemplo explícito, dos outfits, decisión y restauración',
  {},
  async (s) => {
    await open(s);
    await s.click('Chamarra de mezclilla');
    await s.click('Ver con mi ropa');
    s.expect('Tu clóset está vacío');
    assert(!s.root().querySelector('[data-testid^=portrait]'));
    await s.click('Probar con ropa');
    s.portrait(0, true);
    s.expect('Modelo de ejemplo');
    await s.click('Sin chamarra');
    s.portrait(0, false);
    await s.click('Siguiente idea');
    s.portrait(1, false);
    await s.click('Con chamarra');
    s.portrait(1, true);
    await s.click('Detalles y medidas');
    await s.click('Atrás');
    s.portrait(1, true);
    await s.click('Guardar idea');
    s.expect('Chamarra');
    await open(s);
    await s.click('Elegir sin foto');
    await select(s);
    await s.click('Probar con ropa');
    await s.click('Dejar pasar');
    await s.click('Volver a mi clóset');
    await s.click('Para después');
    s.portrait(1, true);
    await s.click('Sin chamarra');
    await s.click('Guardar cambios');
    await s.click('Para después');
    s.portrait(1, false);
    await s.click('Dejar pasar');
    await s.click('Deshacer');
    s.portrait(1, false);
    await s.click('Dejar pasar');
    await s.click('Cerrar');
    assert(!s.root().textContent.includes('Para después'));
  },
);
await test(
  'Sin foto, clóset precargado y dibujo identificado',
  { demo: true },
  async (s) => {
    await open(s);
    await s.click('Elegir sin foto');
    await select(s);
    s.expect('Dibujo de referencia');
    assert(!s.root().textContent.includes('Probar en el Espejo'));
    await s.click('Atrás');
    s.expect('Tomar una foto');
  },
);
await test(
  'Varias ideas conviven y cada una abre la suya',
  { fixtures: true },
  async (s) => {
    for (const [kind, color] of [
      ['Bolsa', 'Negro'],
      ['Chamarra', 'Azul'],
    ]) {
      await s.click('¿Lo compro?');
      await s.click('Tomar una foto');
      await s.pick('camera');
      await s.click(kind);
      await s.click(color);
      await s.click('Guardar idea');
    }
    s.expect('Para después 2');
    await s.click('Para después: Bolsa');
    s.expect('Negro');
    await s.click('Dejar pasar');
    await s.click('Volver a mi clóset');
    s.expect('Para después 1');
    s.find('Para después: Chamarra');
  },
);
await test(
  'Inglés y Medianoche a 320 px',
  { width: 320, lang: 'en', dark: true },
  async (s) => {
    await s.click('Should I buy');
    s.expect('Take a photo');
    await s.click('Choose without a photo');
    s.expect('What is it?');
  },
);
if (process.argv.includes('--zip')) {
  const folder = await mkdtemp(join(tmpdir(), 'tenue-qa-zip-'));
  try {
    const file = join(folder, 'index.html');
    const archive = join(folder, 'Tenue-tienda.zip');
    await writeFile(file, html);
    execFileSync('zip', ['-q', '-X', '-j', archive, file]);
    const restored = execFileSync('unzip', ['-p', archive, 'index.html'], {
      maxBuffer: 28 * 1024 * 1024,
    });
    assert(restored.equals(await readFile(file)));
    const local = await journey(restored.toString(), { localFile: true });
    try {
      await open(local);
      await local.click('Chamarra de mezclilla');
      await local.click('Ver con mi ropa');
      await local.click('Probar con ropa');
      local.portrait(0, true);
      console.log(
        'ZIP · La copia extraída abre el ejemplo desde un origen local en JSDOM.',
      );
    } finally {
      local.close();
    }
    await mkdir('output/qa', { recursive: true });
    await rename(archive, 'output/qa/Tenue-tienda.zip');
  } finally {
    await rm(folder, { recursive: true, force: true });
  }
}
