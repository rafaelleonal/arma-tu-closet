// Execute actions against the same source as the private interactive review.
// Only the picker file and two closet photos are fixtures. No account or service.
import { buildReview } from './native-app.mjs';
import { journey } from './native-session.mjs';
import { nativeFrame } from './native-frame.mjs';
import { stage, fps } from './film.mjs';

const store = '01   /   Tienda física';
const online = '02   /   Tienda en línea';
const sample = '03   /   Ejemplo independiente';
function shot(label, heading, caption, expect, actions = [], seconds = 2.7) {
  return { label, heading, caption, expect, actions, seconds };
}
export const appSteps = [
  shot(
    store,
    'Veo una chamarra',
    'Abro ¿Lo compro? desde Mi clóset. Para la prueba ya hay un vestido y un par de zapatos.',
    '¿Lo compro?',
  ),
  shot(
    store,
    'Tomo una foto',
    'En esta prueba, el selector de cámara recibe una imagen de ejemplo.',
    'Tomar una foto',
    ['¿Lo compro?'],
  ),
  shot(
    store,
    'Elijo el color',
    'Sin lectura automática, toco Chamarra y luego Azul.',
    '¿De qué color es?',
    ['Tomar una foto', { pick: 'camera' }, 'Chamarra'],
  ),
  shot(
    store,
    '¿Va con mi ropa?',
    'En web no hay recorte local. El dibujo sustituye a la foto de tienda.',
    'Dibujo de referencia',
    ['Azul'],
  ),
  shot(
    store,
    'Sin la chamarra',
    'Puedo quitar la prenda para comparar y volver a ponerla.',
    'Poner',
    ['Quitar'],
  ),
  shot(
    store,
    'Sin conexión al Espejo',
    'Esta prueba no usa una cuenta ni envía fotos. El flujo se detiene antes de generar una imagen.',
    'Dibujo de referencia',
    ['Poner'],
    3.5,
  ),
  shot(
    store,
    'Lo pienso después',
    'Guardo una idea temporal. La chamarra sigue fuera de mi inventario.',
    'Para después',
    ['Guardar idea'],
  ),
  shot(
    online,
    'Veo otra prenda',
    'Desde la tienda hago una captura. En Tenue elijo la imagen de mi galería.',
    'Elegir foto o captura',
    ['¿Lo compro?'],
  ),
  shot(
    online,
    'Conservo el enlace',
    'Uso la misma foto de prueba y agrego la dirección de la tienda a mano.',
    'tienda.example',
    [
      'Elegir foto',
      { pick: 'library' },
      'Chamarra',
      'Azul',
      'Editar prenda',
      'Agregar enlace',
      { input: 'https://tienda.example/chamarra' },
      'Guardar enlace',
    ],
    3.3,
  ),
  shot(
    online,
    'Puedo volver a la tienda',
    'Tenue muestra el dominio antes de abrirlo. En esta prueba no visitamos la página.',
    'Abrir tienda.example',
    ['Ver con mi ropa'],
    3.1,
  ),
  shot(
    online,
    'Esta vez paso',
    'Puedo deshacerlo. La idea anterior se conserva.',
    'Deshacer',
    ['Dejar pasar'],
  ),
  {
    ...shot(
      sample,
      'Una ficha de ejemplo',
      'Aquí el clóset empieza vacío. La chamarra tiene precio y medidas de muestra.',
      'Talla M',
      ['¿Lo compro?', 'Chamarra de mezclilla'],
    ),
    fresh: true,
  },
  shot(
    sample,
    'Comparo medidas',
    'Si mi chamarra mide 51 cm de ancho, la de tienda es 3 cm más ancha. El largo coincide.',
    '3 cm más ancha',
    [
      'Talla M',
      'Comparar con la mía',
      { input: '51' },
      { input: '62', index: 1 },
    ],
    3.3,
  ),
  shot(
    sample,
    'Elijo usar el ejemplo',
    'Tenue pide permiso antes de usar la ropa de muestra.',
    'Tu clóset está vacío',
    ['Listo', 'Listo', 'Ver con mi ropa'],
  ),
  shot(
    sample,
    'Con vestido',
    'El modelo y las fotos se prepararon antes. Esta comparación no predice la talla.',
    'Modelo de ejemplo',
    ['Probar con ropa', { portrait: [0, true] }],
    3.2,
  ),
  shot(
    sample,
    'Sin chamarra',
    'La misma persona y el mismo vestido, sin la capa de tienda.',
    'Modelo de ejemplo',
    ['Sin chamarra', { portrait: [0, false] }],
  ),
  shot(
    sample,
    'Con jeans',
    'Cambio el conjunto y vuelvo a poner la chamarra. Solo esta pieza está en venta en el ejemplo.',
    'Modelo de ejemplo',
    ['Siguiente idea', 'Con chamarra', { portrait: [1, true] }],
    3.2,
  ),
  shot(
    sample,
    'Guardo la idea',
    'Al volver a abrirla, se recupera la combinación que elegí.',
    'Para después',
    ['Guardar idea'],
  ),
  shot(
    sample,
    'Así la dejé',
    'La comparación vuelve con jeans y chamarra. La idea dura mientras siga en Mi clóset.',
    'Modelo de ejemplo',
    ['Para después', { portrait: [1, true] }],
    3.2,
  ),
];

export async function* appScenes(fonts) {
  const html = await buildReview();
  let run = await journey(html, { fixtures: true });
  let from = 0;
  try {
    for (const [i, step] of appSteps.entries()) {
      if (step.fresh) {
        run.close();
        run = await journey(html);
      }
      for (const a of step.actions) {
        if (typeof a === 'string') await run.click(a);
        else if (a.pick) await run.pick(a.pick);
        else if (a.portrait) run.portrait(...a.portrait);
        else await run.type(a.input, a.index);
      }
      run.expect(step.expect);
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
