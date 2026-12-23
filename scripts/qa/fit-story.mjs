import assert from 'node:assert/strict';
import { buildReview } from './native-app.mjs';
import { journey } from './native-session.mjs';
import { nativeFrame } from './native-frame.mjs';
import { stage, fps } from './film.mjs';

const online = '01   /   Tienda en línea';
const shop = '02   /   Tienda física';
const note = '03   /   Después de probarla';
const start = '¿Lo compro?',
  pick = 'Usar esta foto',
  compare = 'Ver con mi ropa',
  tried = 'Me la probé en tienda';
function shot(label, heading, caption, expect, actions = []) {
  return { label, heading, caption, expect, actions, seconds: 3 };
}
const fallback = '04   /   Lectura incompleta';
const camera = 'Tomar una foto';
export const fitSteps = [
  shot(
    online,
    '¿Va con mi vestido?',
    'Vi una chamarra en internet. En este clóset de ejemplo ya están el vestido y los zapatos.',
    start,
  ),
  shot(
    online,
    'Desde Mi clóset',
    'Toco ¿Lo compro? y elijo una captura de la tienda.',
    'Elegir foto o captura',
    [start],
  ),
  shot(
    online,
    'La ficha de la tienda',
    'Uso la captura completa. La selección de fotos y el reconocimiento están simulados.',
    'Galería de ejemplo',
    ['Elegir foto o captura'],
  ),
  {
    ...shot(
      online,
      'Directo al conjunto',
      'La chamarra es de la tienda. Al lado veo qué prendas del clóset estoy usando.',
      'Chamarra Índigo',
      [pick],
    ),
    coat: true,
  },
  {
    ...shot(
      online,
      'Con o sin chamarra',
      'Comparo sobre la misma modelo. Las dos fotos están preparadas para este ejemplo.',
      'Modelo de ejemplo',
      ['Sin chamarra'],
    ),
    coat: false,
  },
  shot(
    online,
    'Si quiero corregir',
    'Editar me permite cambiar la prenda o su color. También puedo agregar el enlace.',
    'Capa exterior',
    ['Con chamarra', 'Editar prenda'],
  ),
  shot(
    online,
    'Lo guardo para después',
    'La idea dura mientras siga en Mi clóset. Puedo guardarla sin elegir talla.',
    'Para después',
    [compare, 'Guardar idea'],
  ),
  {
    ...shot(
      shop,
      'En una tienda',
      'En otra sesión, tomo una foto. Aquí se simulan el recorte, la categoría y el color.',
      'Cámara de ejemplo',
      [start, camera],
    ),
    fresh: true,
  },
  {
    ...shot(
      shop,
      'Una foto basta',
      'Si se reconoce la chamarra, veo el conjunto enseguida. Esta comparación usa recortes.',
      tried,
      [pick],
    ),
    flat: true,
  },
  {
    ...shot(
      shop,
      '¿La usaría así?',
      'Quito la chamarra y veo qué cambia. La ropa del clóset sigue intacta.',
      'Poner',
      ['Quitar'],
    ),
    flat: false,
  },
  shot(
    note,
    'Solo si me la probé',
    'Puedo tocar la talla que me probé o usar la cámara para leer la etiqueta.',
    '¿Qué talla te probaste?',
    ['Poner', tried],
  ),
  shot(
    note,
    'La etiqueta dice M',
    'En esta prueba, la cámara muestra una etiqueta de ejemplo con marca y referencia.',
    'Cámara de ejemplo',
    ['Leer etiqueta con la cámara'],
  ),
  shot(
    note,
    '¿Cómo me quedó?',
    'Al aceptar la foto ya aparece la M. Si la lectura falla, puedo corregirla.',
    '¿Cómo te quedó la M?',
    [pick],
  ),
  {
    ...shot(
      note,
      'El ajuste lo sé yo',
      'Elijo cómo la sentí. Todavía puedo volver sin guardar.',
      'Guardar en mis tallas',
      ['Como me gusta'],
    ),
    checked: true,
  },
  {
    ...shot(
      note,
      'De vuelta al conjunto',
      'La talla queda junto a la prenda. En la demo los datos se borran al recargar.',
      'M · Como me gusta · Editar',
      ['Guardar en mis tallas'],
    ),
    flat: true,
  },
  {
    ...shot(
      fallback,
      'Si solo se ve el color',
      'Repito la foto simulando una lectura parcial. Tenue solo necesita saber qué prenda es.',
      '¿Qué prenda es?',
      [start, camera, pick],
    ),
    fresh: true,
    fault: 'unknown',
  },
  {
    ...shot(
      fallback,
      'Un toque y listo',
      'Toco Chamarra. Se conserva el azul y veo la combinación sin confirmar otra pantalla.',
      'En tienda · Azul',
      ['Chamarra'],
    ),
    flat: true,
  },
];

export async function* fitScenes(fonts) {
  const html = await buildReview('fit');
  let run = await journey(html);
  let from = 0;
  try {
    for (const [i, step] of fitSteps.entries()) {
      if (step.fresh) {
        run.close();
        run = await journey(html, { dark: !step.fault, fault: step.fault });
      }
      for (const a of step.actions) await run.click(a);
      run.expect(step.expect);
      if (step.coat !== undefined) run.portrait(0, step.coat);
      if (step.flat !== undefined) {
        assert(!run.root().querySelector('[data-testid^=portrait]'));
        assert.equal(
          !!run.root().querySelector('[data-testid=candidate] img'),
          step.flat,
        );
      }
      if (step.checked)
        assert.equal(
          run.find('Como me gusta').getAttribute('aria-checked'),
          'true',
        );
      if (step.expect === '¿Qué talla te probaste?')
        assert.equal(
          run.root().querySelectorAll('[aria-checked=true]').length,
          0,
        );
      const png = await nativeFrame(run.window, fonts);
      const frames = Math.round(step.seconds * fps);
      console.log(i + 1, step.heading);
      yield {
        from,
        frames,
        ...(await stage({ png, tap: null }, step, fonts, 'app')),
      };
      from += frames;
    }
  } finally {
    run.close();
  }
}
