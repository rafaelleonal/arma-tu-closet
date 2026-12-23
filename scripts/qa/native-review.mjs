import assert from 'node:assert/strict';
import { buildReview } from './native-app.mjs';
import { journey } from './native-session.mjs';
import { runJourneys } from './pool.mjs';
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
const jobs = [];
function test(name, opts, run) {
  jobs.push({
    name,
    async run() {
      const s = await journey(html, opts);
      try {
        await run(s);
        s.check();
      } finally {
        s.close();
      }
    },
  });
}
function open(s) {
  s.expect('Antes de pagar, póntela.');
  for (const label of ['Tomar foto', 'Usar captura', 'Elegir sin foto'])
    s.find(label);
  assert.doesNotMatch(
    s.root().textContent,
    /English|Preparar venta|Tema oscuro/,
  );
}
const drop = async (s) => {
  await s.click('Mejor no');
  await s.click('Sí, quitarla');
  s.expect('Antes de pagar, póntela.');
};
async function select(s) {
  assert.doesNotMatch(s.root().textContent, /Ver con mi ropa/);
  await s.click(
    s.root().textContent.includes('Otra prenda') ? 'Chamarra' : 'Capa exterior',
  );
  s.expect('¿De qué color es?');
  await s.click('Azul');
  s.find('Editar prenda');
}
test(
  'Cámara, cancelación, foto temporal y dibujo sin servicio',
  { fixtures: true },
  async (s) => {
    open(s);
    await s.click('Tomar foto');
    await s.pick('cancel');
    await s.click('Tomar foto');
    await s.pick('camera');
    await select(s);
    s.expect('En tienda');
    s.expect('Dibujo de referencia');
    // Without a cut-out there is nothing to put on a person.
    assert.doesNotMatch(s.root().textContent, /Vista aproximada/);
    await s.click('Guardar idea');
    s.expect('Te la guardé hoy');
    await s.click('Abrir ');
    s.expect('¿Te la pones?');
    await s.click('Verme con ella');
    s.expect('Dibujo de referencia');
    s.find('Guardar cambios');
    await s.click('Cerrar');
    await s.click('Mejor no');
    s.expect('No se puede deshacer');
    await s.click('Conservarla');
    await drop(s);
  },
);
test(
  'Captura, validación de enlace, antes y después y recuperación de la idea',
  { fixtures: true, width: 320, dark: true },
  async (s) => {
    open(s);
    await s.click('Usar captura');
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
    await s.click('Abrir ');
    s.find('Ver tienda');
    await s.click('Verme con ella');
    await s.until('Abrir tienda.example');
    await s.click('Cerrar');
    await drop(s);
  },
);
test(
  'Medidas voluntarias, error recuperable y limpieza al salir',
  {},
  async (s) => {
    open(s);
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
test(
  'Clóset vacío, ejemplo explícito, dos outfits, decisión y restauración',
  {},
  async (s) => {
    open(s);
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
    await s.click('Elegir sin foto');
    await select(s);
    await s.click('Probar con ropa');
    await s.click('Dejar pasar');
    // The sample opens again as it was left, and correcting it does not make another.
    await s.click('Abrir ');
    await s.click('Editar prenda');
    s.portrait(1, true);
    await s.click('Sin chamarra');
    await s.click('Guardar cambios');
    // Back on the idea it came from.
    await s.click('Editar prenda');
    s.portrait(1, false);
    await s.click('Cerrar');
    await drop(s);
  },
);
test(
  'Sin foto, clóset precargado y dibujo identificado',
  { demo: true },
  async (s) => {
    open(s);
    await s.click('Elegir sin foto');
    await select(s);
    s.expect('Dibujo de referencia');
    await s.click('Cerrar');
    open(s);
  },
);
test(
  'Varias ideas conviven y cada una abre la suya',
  { fixtures: true },
  async (s) => {
    for (const [kind, color] of [
      ['Bolsa', 'Negro'],
      ['Chamarra', 'Azul'],
    ]) {
      await s.click('Tomar foto');
      await s.pick('camera');
      await s.click(kind);
      await s.click(color);
      await s.click('Guardar idea');
    }
    s.expect('Tus otras ideas 1');
    await s.click('Abrir Bolsa');
    await s.click('Mejor no');
    await s.click('Sí, quitarla');
    assert(!s.root().textContent.includes('Tus otras ideas'));
    s.find('Abrir Chamarra');
  },
);
test(
  'Inglés y Medianoche a 320 px',
  { width: 320, lang: 'en', dark: true },
  async (s) => {
    s.expect('Take photo');
    await s.click('Choose without a photo');
    s.expect('What is it?');
  },
);
await runJourneys(jobs);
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
      open(local);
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
