import assert from 'node:assert/strict';
import { buildReview } from './native-app.mjs';
import { journey } from './native-session.mjs';
import { runJourneys } from './pool.mjs';
import { mkdir, mkdtemp, writeFile, rm, rename } from 'node:fs/promises';
import { execFileSync } from 'node:child_process';
import { join } from 'node:path';
import { tmpdir } from 'node:os';

const html = await buildReview('fit');
const inputs = (s) =>
  [...s.root().querySelectorAll('input:not([type=file]),textarea')].map(
    (n) => n.value,
  );
const disabled = (s, label) =>
  assert.equal(s.find(label).getAttribute('aria-disabled'), 'true', label);
async function click(s, ...steps) {
  for (const label of steps) await s.click(label);
}
const jobs = [];
function test(name, opts, run, source = html) {
  jobs.push({
    name,
    async run() {
      const s = await journey(source, opts);
      try {
        await run(s);
        s.check();
      } finally {
        s.close();
      }
    },
  });
}
// From the tab; the other two are the ones for changing the photo inside the sheet.
const snap = 'Tomar foto',
  grab = 'Usar captura',
  gallery = 'Elegir foto o captura',
  camera = 'Tomar una foto',
  choose = 'Usar esta foto',
  see = 'Ver con mi ropa',
  tried = 'Me la probé en tienda',
  list = 'Mis tallas',
  inlineLabel = 'Leer etiqueta con la cámara',
  edit = 'Editar prenda',
  good = 'Como me gusta',
  other = 'Agregar otra prenda';
const checked = (s, key) =>
  assert.equal(s.find(key).getAttribute('aria-checked'), 'true', key);
const absent = (s, pattern) =>
  assert.doesNotMatch(s.root().textContent, pattern);
const source = (s) => s.root().querySelector('img')?.getAttribute('src');
async function sample(s) {
  await click(s, grab);
  const raw = source(s);
  assert(raw?.startsWith('data:image/'));
  await s.click(choose);
  s.expect('Chamarra Índigo');
  absent(
    s,
    /Revisa la prenda|¿Qué prenda es\?|¿De qué color es\?|Ver con mi ropa/,
  );
  absent(s, /Cómo te quedó|Pega|BR-1420/);
  const art = source(s);
  assert(art && raw !== art, 'Store screenshot cannot be the garment');
  s.portrait(0, true);
  s.expect('Modelo de ejemplo');
  const photos = [...s.root().querySelectorAll('img')].map((e) =>
    e.getAttribute('src'),
  );
  assert(!photos.includes(raw) && photos.includes(art), 'Use only the cutout');
  await s.click('Sin chamarra');
  s.portrait(0, false);
  await click(s, 'Con chamarra', tried);
  s.expect('BR-1420');
  s.expect('Chamarra Índigo');
  const sizes = s.root().querySelector('[role=radiogroup]');
  assert.deepEqual(
    [...sizes.querySelectorAll('[role=radio]')].map((e) => e.textContent),
    ['S', 'M', 'L'],
  );
  assert.equal(s.root().querySelectorAll('[aria-checked=true]').length, 0);
  assert.deepEqual(inputs(s), []);
  absent(s, /¿Cómo te quedó|Guardar en mis tallas/);
  await s.click('L');
  disabled(s, 'Guardar en');
  await click(s, 'Más amplia', 'Guardar en');
  s.portrait(0, true);
  s.find('L · Más amplia · Editar');
  await s.click('L ·');
  s.expect('¿Cómo te quedó la L?');
  await s.click('Corregir talla');
  checked(s, 'Más amplia');
  await click(s, 'M', good, 'Guardar cambios');
  s.portrait(0, true);
  s.find('M · Como me gusta');
  await click(s, 'Guardar idea', 'Abrir Chamarra Índigo', 'Verme con ella');
  s.portrait(0, true);
  s.find('M · Como me gusta');
  await click(s, 'Cerrar', 'Mejor no', 'Sí, quitarla');
  s.expect('Antes de pagar, póntela.');
  await click(s, list);
  s.find('MBRUMAChamarra Índigo');
  absent(s, /LBRUMA/);
}
test(
  'Captura real de la demo aislada, antes y después, talla voluntaria, corrección y regreso',
  {},
  sample,
);
test(
  'Foto sin texto y etiqueta leída solo al confirmar',
  { dark: true },
  async (s) => {
    await click(s, snap, choose);
    absent(
      s,
      /BRUMA|BR-1420|¿Qué prenda es\?|¿De qué color es\?|Ver con mi ropa/,
    );
    await click(s, tried, inlineLabel, choose);
    s.expect('¿Cómo te quedó la M?');
    absent(s, /¿Qué talla te probaste\?/);
    s.find('Corregir talla');
    s.expect('BRUMA');
    s.expect('100% algodón');
    disabled(s, 'Guardar en');
    await click(s, good, 'Guardar en');
    assert(s.root().querySelector('[data-testid=candidate] img'));
    assert(!s.root().querySelector('[data-testid^=portrait]'));
    absent(s, /Modelo de ejemplo|Probar en el Espejo|Dibujo de referencia/);
    s.find('M · Como me gusta');
  },
);
test(
  'Cancelar selección y sustitución conserva la candidata y la combinación',
  {},
  async (s) => {
    await click(s, grab, 'Cancelar');
    s.find(snap);
    await click(s, grab, choose);
    s.portrait(0, true);
    await click(s, edit);
    s.find(see);
    await click(s, 'Cambiar foto', camera, 'Cancelar');
    s.expect('Chamarra Índigo');
    await s.click(see);
    s.portrait(0, true);
    await click(s, edit, 'Cambiar foto', camera, choose);
    absent(s, /BRUMA|Índigo/);
    assert(s.root().querySelector('[data-testid=candidate] img'));
    await click(s, 'Quitar', tried, 'Cerrar');
    assert(!s.root().querySelector('[data-testid=candidate]'));
    s.find('Poner');
    await click(s, 'Cerrar', list);
    absent(s, /BRUMA|Chamarra/);
  },
);
test(
  'Sin recorte se usa un dibujo, sin foto ni Espejo ficticio',
  { fault: 'cutout' },
  async (s) => {
    await click(s, grab);
    const raw = source(s);
    await s.click(choose);
    absent(s, /Ver con mi ropa/);
    assert(!s.root().querySelector('[data-testid=isolated-piece]'));
    s.expect('Dibujo de referencia');
    assert(!s.root().querySelector('[data-testid^=portrait]'));
    absent(s, /Probar en el Espejo/);
    assert(
      ![...s.root().querySelectorAll('img')].some(
        (e) => e.getAttribute('src') === raw,
      ),
    );
  },
);
for (const [fault, question, answer, unnecessary] of [
  ['unknown', '¿Qué prenda es?', 'Chamarra', /¿De qué color es\?/],
  ['color', '¿De qué color es?', 'Azul', /¿Qué prenda es\?/],
]) {
  test('Solo pide el faltante: ' + fault, { fault }, async (s) => {
    await click(s, snap, choose);
    s.expect(question);
    absent(s, unnecessary);
    absent(s, /Ver con mi ropa|Me la probé/);
    await s.click(answer);
    absent(s, /¿Qué prenda es\?|¿De qué color es\?|Ver con mi ropa/);
    assert(s.root().querySelector('[data-testid=candidate] img'));
    s.find(edit);
  });
}
test(
  'Lectura fallida permite completar solo categoría y corregir desde el resultado',
  { fault: 'reader' },
  async (s) => {
    await click(s, grab, choose);
    s.expect('¿Qué prenda es?');
    absent(s, /BRUMA|¿De qué color es\?/);
    await click(s, 'Chamarra', edit);
    await click(s, 'Azul', 'Negro', see);
    s.expect('Negro');
    assert(!s.root().querySelector('[data-testid^=portrait]'));
    assert(s.root().querySelector('[data-testid=candidate] img'));
    await click(s, edit, 'Capa exterior', 'Otra prenda', 'Parte de arriba');
    s.expect('Parte de arriba');
    await s.click(see);
  },
);
test(
  'Clóset propio, sin marca, talla distinta y eliminación reversible hasta confirmar',
  {},
  async (s) => {
    await click(s, list, 'Elegir de mi clóset', 'Vestido');
    s.expect('Vestido blanco');
    assert.deepEqual(inputs(s), []);
    await click(s, 'Atrás', 'Zapatos rojos', 'Otra talla');
    await s.type('24.5');
    await click(s, good, 'Guardar en', '24.5Zapatos rojos', 'Editar datos');
    assert.deepEqual(inputs(s), ['', 'Zapatos rojos', '24.5', '']);
    await s.type('25', 2);
    await click(
      s,
      'Continuar',
      'Guardar cambios',
      '25Zapatos',
      'Olvidar',
      'Conservar',
    );
    s.expect('Zapatos rojos');
    await click(s, 'Olvidar', 'Sí, olvidar');
    s.expect('Talla eliminada');
    absent(s, /Zapatos/);
  },
);
test(
  'Lectura de etiqueta fallida y reintento sin perder la foto',
  { fault: 'reader' },
  async (s) => {
    await click(s, list, inlineLabel, choose, 'Reintentar');
    s.expect('¿Cómo te quedó?');
  },
);
test(
  'La ficha de segunda mano no permite anotar una talla ficticia',
  {},
  async (s) => {
    await click(s, 'Chamarra de mezclilla', see);
    absent(s, /Me la probé|Cómo te quedó/);
  },
);
test('Carga fallida sin reemplazar datos', { fault: 'load' }, async (s) => {
  await click(s, list);
  s.expect('No se pudieron abrir tus tallas');
  await s.click('Reintentar');
  s.expect('¿Qué prenda te queda bien?');
});
test(
  'Entrada manual, fallo de escritura, reintento y duplicado',
  { fault: 'write' },
  async (s) => {
    await click(s, list, 'Escribir a mano');
    disabled(s, 'Continuar');
    await s.type('BRUMA');
    await s.type('BR-1420', 1);
    await s.type('M', 2);
    await click(s, 'Continuar', good, 'Guardar en');
    s.expect('No se pudo completar el cambio');
    absent(s, /Talla guardada/);
    await s.click('Guardar en');
    s.expect('Talla guardada');
    await click(s, other, inlineLabel, choose, 'Más amplia', 'Guardar en');
    s.expect('Ya guardaste una prenda con este nombre');
    await click(s, 'Es otra prenda');
    s.find('MBRUMABR-1420 · 2');
    await click(s, 'Cerrar', list, 'MBRUMABR-1420');
    checked(s, good);
  },
);
test(
  'Dos prendas de tienda sin nombre propio conservan cada una su ajuste',
  { fault: 'reader' },
  async (s) => {
    for (const [fit, again] of [
      [good, false],
      ['Más justa', true],
    ]) {
      await click(s, snap, choose, tried, 'M', fit, 'Guardar en');
      if (again) await s.click('Es otra prenda');
      await s.click('Cerrar');
    }
    await click(s, list);
    s.expect('Como me gusta');
    s.expect('Más justa');
    s.expect(' · 2');
  },
);
test(
  'Una escritura fallida mantiene el ajuste editable y no confirma la talla',
  { fault: 'write' },
  async (s) => {
    await click(s, grab, choose, tried, 'M', good, 'Guardar en');
    s.expect('No se pudo completar el cambio');
    checked(s, 'M');
    checked(s, good);
    await s.click('Guardar en');
    s.find('M · Como me gusta');
    await click(
      s,
      'Cerrar',
      grab,
      choose,
      tried,
      'M',
      'Más amplia',
      'Guardar en',
    );
    s.expect('Ya guardaste una prenda con este nombre y talla');
    s.find('Es otra prenda');
    await s.click('Es la misma, actualizar');
    s.find('M · Más amplia');
  },
);
test(
  'English, Midnight, 320 px',
  { width: 320, lang: 'en', dark: true },
  async (s) => {
    await click(
      s,
      'Use screenshot',
      'Use this photo',
      'I tried it in store',
      'M',
      'Just how I like it',
      'Save to my sizes',
    );
    s.portrait(0, true);
    s.find('M · Just how I like it');
    s.find('Save idea');
  },
);
test(
  'La etiqueta en la foto de cámara evita una segunda toma, la captura de tienda no elige por ti',
  { fault: 'tag' },
  async (s) => {
    await click(s, snap, choose);
    absent(s, /¿Cómo te quedó|Corregir talla|¿Qué talla/);
    await s.click(tried);
    await s.until('¿Cómo te quedó la M?');
    absent(s, /Leer etiqueta|¿Qué talla/);
    await click(s, good, 'Corregir talla', 'L');
    disabled(s, 'Guardar en');
    await click(s, good, 'Guardar en');
    s.find('L · Como me gusta');
    await click(s, 'Cerrar', grab, choose, tried);
    absent(s, /¿Cómo te quedó|Guardar en mis tallas/);
    assert.equal(s.root().querySelectorAll('[aria-checked=true]').length, 0);
  },
);
test(
  'Error de lectura adicional conserva la selección y permite repetir con la misma imagen',
  { fault: 'label' },
  async (s) => {
    await click(s, snap, choose, tried, 'S', good, inlineLabel, choose);
    s.expect('No pude leerla');
    checked(s, 'S');
    checked(s, good);
    await click(s, inlineLabel, choose);
    s.expect('¿Cómo te quedó la M?');
    disabled(s, 'Guardar en');
    await click(s, 'Cerrar', 'Cerrar', list);
    absent(s, /BRUMA/);
  },
);
test(
  'La idea conserva nombre y ajuste aunque falle la segunda lectura',
  { fault: 'restore' },
  async (s) => {
    await click(
      s,
      grab,
      choose,
      tried,
      'S',
      good,
      'Guardar en',
      'Guardar idea',
      'Abrir Chamarra Índigo',
      'Verme con ella',
    );
    s.expect('Chamarra Índigo');
    s.find('S · Como me gusta');
  },
);
test(
  'Cancelar la foto de etiqueta no borra la respuesta, un color adicional sigue disponible',
  {},
  async (s) => {
    await click(s, snap, choose, tried, 'S', good, inlineLabel, 'Cancelar');
    checked(s, 'S');
    checked(s, good);
    await click(
      s,
      'Cerrar',
      edit,
      'Azul',
      'Más de un color',
      'Negro',
      'Listo',
      see,
    );
    s.expect('Azul');
    s.expect('Negro');
  },
);
test(
  'Galería desde Mis tallas reutiliza el título y deja las tres tallas libres',
  {},
  async (s) => {
    await click(s, list, 'Leer desde una foto', choose);
    s.expect('Chamarra Índigo');
    s.expect('BR-1420');
    s.expect('¿Qué talla te probaste?');
    assert.deepEqual(inputs(s), []);
    for (const size of ['S', 'M', 'L']) s.find(size);
    disabled(s, 'Continuar');
    await click(s, 'S', 'Continuar', good, 'Guardar en');
    s.expect('Talla guardada');
  },
);
const pictures = (s) => s.window.__qaSent;
const save = 'Guardar y pensarlo';
test(
  'La primera vez pregunta; después elegir la prenda basta para verse con tres looks',
  { worn: '1', look: 'coffee' },
  async (s) => {
    await click(s, grab, choose);
    s.expect('Esta prenda con tu ropa');
    s.expect('OpenRouter');
    s.expect('Solo te preguntamos esta vez');
    assert.equal(pictures(s).length, 0, 'Nothing leaves before the answer');
    await s.click('Probarme 3 outfits');
    await s.until('Con tu');
    await s.until(save);
    assert.equal(pictures(s).length, 3);
    s.expect('Vista aproximada');
    s.find('Comparar');
    absent(s, /Con otra ropa|OpenRouter/);
    await s.click('Siguiente');
    await s.click('Siguiente');
    s.expect('Con la ropa de tu foto');
    await click(s, 'Comparar');
    s.expect('¿Cuál te gusta más?');
    await click(s, 'Atrás', save);
    s.expect('Te la guardé hoy');
    // The second piece goes straight to the pictures.
    await click(s, grab, choose);
    await s.until(save);
    assert.equal(pictures(s).length, 6);
  },
);
test(
  'Corregir la prenda conserva las vistas; la idea se abre sin generar otra vez',
  { worn: 'known' },
  async (s) => {
    await click(s, grab, choose);
    await s.until(save);
    await click(s, edit, 'Ver con mi ropa');
    s.find(save);
    assert.equal(pictures(s).length, 3);
    await click(s, save, 'Abrir Chamarra Índigo');
    s.expect('Ya te la viste');
    await click(s, 'Foto de la tienda');
    await click(s, 'Atrás', 'Abrir Chamarra', edit, 'Guardar cambios');
    s.expect('Ya te la viste');
    assert.equal(pictures(s).length, 3);
  },
);
test(
  'Sin foto propia la pide una sola vez y dice qué pasa con ella',
  { worn: '1', fault: 'person' },
  async (s) => {
    await click(s, grab, choose);
    s.expect('Antes de enviarla te preguntamos');
    assert.equal(pictures(s).length, 0);
  },
);
test(
  'Sin más pruebas por hoy quedan las combinaciones y se puede guardar para mañana',
  { worn: 'known', fault: 'quota' },
  async (s) => {
    await click(s, grab, choose);
    await s.until('Hoy ya no puedo ponértela');
    absent(s, /Volver a intentar/);
    await click(s, 'Guardar para mañana', 'Abrir Chamarra Índigo');
    s.find('Verme con ella');
  },
);
test(
  'Un fallo de red se reintenta sin volver a elegir la prenda',
  { worn: 'known', fault: 'network' },
  async (s) => {
    await click(s, grab, choose);
    await s.until('Ahorita no puedo ponértela');
    await click(s, 'Volver a intentar');
    await s.until(save);
  },
);
test(
  'Si solo sale una vista, esa se muestra y se puede guardar',
  { worn: 'known', fault: 'partial' },
  async (s) => {
    await click(s, grab, choose);
    await s.until('No pude hacer las demás');
    absent(s, /Comparar/);
    s.find(save);
  },
);
test(
  'Cancelar la espera cierra sin guardar nada',
  { worn: 'known', pace: '4000' },
  async (s) => {
    await click(s, grab, choose);
    await s.until('Te la estoy poniendo');
    await s.click('Cancelar');
    s.expect('Antes de pagar, póntela.');
  },
);
test(
  'Ya la compré: la prenda entra al clóset una vez y la idea se va',
  { worn: 'known', fault: 'add' },
  async (s) => {
    await click(s, grab, choose);
    await s.until(save);
    await click(s, save, 'Abrir Chamarra Índigo', 'Ya la compré');
    s.expect('¿La sumamos a tu clóset?');
    // Its own window over the idea: sharing it would push the button out of the screen.
    absent(s, /Mejor no/);
    await s.click('Agregar a mi clóset');
    s.expect('Tu idea sigue guardada');
    await s.click('Agregar a mi clóset');
    await s.until('Ya es tuya');
    await s.click('Armar su primer outfit');
    s.expect('Combinar: Chamarra Índigo');
    s.expect('Antes de pagar, póntela.');
    assert.equal(s.root().querySelectorAll('[data-testid=added]').length, 1);
  },
);
test(
  'English, Midnight, 320 px: the pictures and the comparison',
  { width: 320, lang: 'en', dark: true, worn: 'known' },
  async (s) => {
    await click(s, 'Use screenshot', 'Use this photo');
    await s.until('With your');
    await click(s, 'Compare');
    s.expect('Which one do you like more?');
  },
);
test(
  'Prenda puesta en un modelo: se usa solo su parte y el precio rebajado queda en la idea',
  { worn: 'known', fault: 'model' },
  async (s) => {
    await click(s, grab);
    const raw = source(s);
    await s.click(choose);
    await s.until(save);
    const sent = pictures(s).flat();
    assert.equal(pictures(s).length, 3);
    assert(!sent.includes(raw), 'The photo of the model never leaves');
    await s.click(save);
    s.expect('$1,299 · ');
    await s.click('Abrir Chamarra Índigo');
    s.expect('$1,299 · Ya te la viste');
    await click(s, edit, 'Precio: $1,299');
    await s.type('gratis');
    await s.click('Listo');
    s.expect('Escribe solo el precio');
    await s.type('1,150.50');
    await s.click('Guardar cambios');
    s.expect('$1,150.50 · Ya te la viste');
    await click(s, edit, 'Precio: $1,150.50');
    await s.type('');
    await click(s, 'Listo', 'Guardar cambios', edit);
    s.find('Agregar precio');
    assert.equal(pictures(s).length, 3);
  },
);
test(
  'Varias prendas en la foto: pregunta cuál y toma la parte que corresponde',
  { fault: 'model-unnamed' },
  async (s) => {
    await click(s, grab, choose);
    s.expect('Veo varias prendas en la foto');
    absent(s, /No pude separar/);
    await s.click('Chamarra');
    absent(s, /¿De qué color es\?/);
    await s.click(edit);
    const jacket = source(s);
    s.expect('Azul');
    s.find('Precio: $1,299');
    await click(s, 'Capa exterior', 'Pantalón');
    s.expect('Negro');
    assert.notEqual(source(s), jacket);
    await click(s, 'Parte de abajo', 'Vestido');
    s.expect('No pude separar la prenda');
  },
);
await runJourneys(jobs.splice(0));
if (process.argv.includes('--zip')) {
  const dir = await mkdtemp(join(tmpdir(), 'tenue-fit-zip-'));
  try {
    const file = join(dir, 'index.html'),
      archive = join(dir, 'Tenue-directo.zip');
    await writeFile(file, html);
    execFileSync('zip', ['-q', '-X', '-j', archive, file]);
    const restored = execFileSync('unzip', ['-p', archive, 'index.html'], {
      maxBuffer: 12 * 1024 * 1024,
    });
    assert(restored.equals(Buffer.from(html)));
    test(
      'ZIP extraído con origen local en JSDOM',
      { localFile: true },
      sample,
      restored.toString(),
    );
    await runJourneys(jobs);
    await mkdir('output/qa', { recursive: true });
    await rename(archive, 'output/qa/Tenue-directo.zip');
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
}
