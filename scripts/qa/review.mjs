import assert from 'node:assert/strict';
import sharp from 'sharp';
import { html, session } from './session.mjs';
import { steps } from './story.mjs';
let failed = 0;

async function test(name, run) {
  let current;
  try {
    current = session();
    current.check('tienda');
    await run(current);
    assert.equal(current.window.localStorage.length, 0);
    console.log(`PASS ${name}`);
  } catch (error) {
    failed += 1;
    console.error(`FAIL ${name}\n${error.stack}`);
  } finally {
    current?.close();
  }
}

await test('Recursos locales decodificables e identificadores sin colisiones', async ({
  all,
  one,
}) => {
  const images = [
    ...html.matchAll(/data:image\/webp;base64,([a-zA-Z0-9+/=]+)/g),
  ];
  assert.equal(images.length, 8);
  for (const [, encoded] of images) {
    const bytes = Buffer.from(encoded, 'base64');
    const metadata = await sharp(bytes).metadata();
    assert.ok(metadata.width > 25 && metadata.height > 25);
    await sharp(bytes).raw().toBuffer();
  }
  const ids = all('[id]').map((element) => element.id);
  assert.equal(ids.length, new Set(ids).size);
  for (const use of all('use')) one(use.getAttribute('href'));
});

await test('Cancelar cámara, galería y nueva foto conserva la selección anterior', ({
  go,
  key,
  check,
  one,
  button,
  physical,
}) => {
  physical();
  go('escogerJeans', 'outfits');
  go('fotoEspejo', 'retrato');
  go('tomarRetrato', 'retrato');
  key('Escape');
  check('outfits');
  assert.equal(button('escogerJeans').getAttribute('aria-pressed'), 'true');
  go('volver', 'foto');
  go('repetir', 'camara');
  go('galeria', 'galeria');
  key('Escape');
  check('camara');
  go('volver', 'inicio');
  assert.equal(button('recuperar'), undefined);
  assert.equal(one('[data-guardada]').hidden, true);
});

await test('Guardar y recuperar conserva outfit, capa y foto nueva, sin uso ni persistencia', ({
  physical,
  go,
  photo,
  button,
}) => {
  physical();
  go('escogerJeans', 'outfits');
  go('fotoEspejo', 'retrato');
  go('tomarRetrato', 'retrato');
  go('usarRetrato', 'outfits');
  go('probar', 'espejo');
  go('sin', 'espejo');
  assert.equal(photo(), 'foto azul');
  go('guardar', 'fin');
  go('terminar', 'inicio');
  go('recuperar', 'espejo');
  assert.equal(photo(), 'foto azul');
  assert.equal(button('sin').getAttribute('aria-pressed'), 'true');
  go('cambiar', 'outfits');
  go('escogerJeans', 'outfits');
  assert.match(button('fotoEspejo').textContent, /Repetir/);
  go('volver', 'espejo');
  go('volver', 'inicio');
  go('quitar', 'inicio');
  assert.equal(button('recuperar'), undefined);
});

await test('Enlace: validación, diferencias de medidas y limpieza al abandonar', ({
  online,
  go,
  input,
  button,
  all,
  one,
  states,
}) => {
  online();
  go('probar', 'espejo');
  go('verFicha', 'datos');
  go('medidas', 'medidas');
  go('comparar', 'comparar');
  for (const invalid of ['0', '-1', '201', 'abc']) {
    input('ancho', invalid);
    assert.equal(button('listo').disabled, true);
    assert.equal(one('#tt-ancho').getAttribute('aria-invalid'), 'true');
  }
  input('ancho', '52,5');
  assert.equal(button('listo').disabled, false);
  assert.equal(one('.campo output').textContent, '1.5 cm más ancha');
  input('ancho', '52');
  input('largo', '63');
  go('listo', 'medidas');
  assert.deepEqual(
    all('.dato output').map((element) => element.textContent),
    ['2 cm más ancha', '1 cm más corta'],
  );
  go('volver', 'datos');
  assert.deepEqual(
    all('input').map((element) => element.value),
    ['', ''],
  );
  assert.deepEqual(JSON.parse(JSON.stringify(states)), [
    { modelContent: null, privateContent: { route: 'online' } },
  ]);
});

await test('Captura sin datos comerciales inventados y recuperación del enlace sin imagen', ({
  go,
  button,
  photo,
}) => {
  go('online', 'web');
  go('compartir', 'compartir');
  go('volver', 'web');
  go('compartir', 'compartir');
  go('tenue', 'enlace');
  go('sinImagen', 'enlaceSolo');
  go('regresarCaptura', 'web');
  go('pantallazo', 'captura');
  go('guardarCaptura', 'inicio');
  go('comprar', 'camara');
  go('galeria', 'galeria');
  go('elegirCaptura', 'recorte');
  go('usarRecorte', 'outfits');
  go('escogerJeans', 'outfits');
  go('probar', 'espejo');
  assert.equal(photo(), 'foto azul puesta');
  go('verFicha', 'datos');
  assert.equal(button('medidas'), undefined);
  go('volver', 'espejo');
  go('volverWeb', 'web');
});

await test('Guardados separados por entrada y temporales al abrir una sesión nueva', ({
  physical,
  go,
  button,
}) => {
  physical();
  go('probar', 'espejo');
  go('guardar', 'fin');
  go('online', 'web');
  go('pantallazo', 'captura');
  go('guardarCaptura', 'inicio');
  assert.equal(button('recuperar'), undefined);
  go('fisica', 'tienda');
  go('abrir', 'inicio');
  assert.ok(button('recuperar'));
  const fresh = session();
  try {
    fresh.go('abrir', 'inicio');
    assert.equal(fresh.button('recuperar'), undefined);
  } finally {
    fresh.close();
  }
});

await test('Descartar una prueba no elimina el guardado anterior', ({
  physical,
  go,
  button,
  photo,
}) => {
  physical();
  go('escogerJeans', 'outfits');
  go('probar', 'espejo');
  go('guardar', 'fin');
  go('terminar', 'inicio');
  go('recuperar', 'espejo');
  go('sin', 'espejo');
  go('pasar', 'fin');
  go('deshacer', 'espejo');
  assert.equal(photo(), 'foto azul');
  go('pasar', 'fin');
  go('terminar', 'inicio');
  assert.ok(
    button('recuperar'),
    'Dejar pasar eliminó lo que ya estaba guardado',
  );
  go('recuperar', 'espejo');
  assert.equal(photo(), 'foto azul puesta');
});

await test('Quitar elimina solo la idea y deja el foco en una acción visible', ({
  physical,
  go,
  button,
  window,
}) => {
  physical();
  go('probar', 'espejo');
  go('guardar', 'fin');
  go('terminar', 'inicio');
  go('cerrar', 'tienda');
  go('abrir', 'inicio');
  button('quitar').focus();
  go('quitar', 'inicio');
  assert.equal(button('recuperar'), undefined);
  assert.equal(
    window.document.activeElement.closest('[hidden]') === null,
    true,
    'El foco quedó en una acción oculta',
  );
  assert.equal(window.document.activeElement === button('comprar'), true);
});

await test('Compartir una captura sin enlace, cambiar de outfit y volver al clóset', ({
  go,
  photo,
  button,
  key,
  check,
}) => {
  go('online', 'web');
  go('pantallazo', 'captura');
  go('mandarCaptura', 'compartir');
  go('tenue', 'recorte');
  go('usarRecorte', 'outfits');
  go('probar', 'espejo');
  assert.equal(photo(), 'foto blanco puesta');
  go('sin', 'espejo');
  assert.equal(photo(), 'foto blanco');
  go('con', 'espejo');
  assert.equal(photo(), 'foto blanco puesta');
  go('cambiar', 'outfits');
  go('probar', 'espejo');
  assert.equal(photo(), 'foto azul puesta');
  key('ArrowLeft');
  check('espejo');
  assert.equal(photo(), 'foto blanco puesta');
  assert.equal(button('volverWeb'), undefined);
  go('pasar', 'fin');
  go('terminar', 'inicio');
  assert.equal(button('recuperar'), undefined);
});

await test('El guion de vídeo recorre ambas tiendas y termina en la página de origen', ({
  go,
  check,
  input,
  one,
}) => {
  for (const [i, { screen, next, seconds }] of steps.entries()) {
    check(screen);
    assert.ok(Number.isFinite(seconds) && seconds > 0);
    if (i === steps.length - 1) {
      assert.equal(next, null);
      break;
    }
    if (typeof next === 'string') go(next, steps[i + 1].screen);
    else {
      assert.ok(!one('#tt-' + next.field).closest('[hidden]'));
      input(next.field, next.value);
    }
  }
  check('web');
});

console.log(
  'Alcance: DOM simulado y decodificación de recursos; sin navegador real, CSS visual, iPhone ni integraciones nativas. Error/vacío no implementados no se acreditan.',
);
process.exitCode = failed ? 1 : 0;
