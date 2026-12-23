// The tab, from the store screenshot to the piece in the closet, with the app's own source.
// Every picture of the person was prepared beforehand: no account, no service, nothing is sent.
import { buildReview } from './native-app.mjs';
import { journey } from './native-session.mjs';
import { nativeFrame } from './native-frame.mjs';
import { stage, fps } from './film.mjs';

const first = '01   /   La primera vez';
const decide = '02   /   Lo pienso';
const next = '03   /   La siguiente prenda';
const bought = '04   /   Ya la compré';
const keep = 'Guardar y pensarlo';
function shot(label, heading, caption, expect, actions = [], seconds = 2.8) {
  return { label, heading, caption, expect, actions, seconds };
}
export const appSteps = [
  shot(
    first,
    'Una pestaña propia',
    '¿Lo compro? abre con dos caminos: tomar una foto o usar una captura.',
    'Antes de pagar, póntela.',
  ),
  shot(
    first,
    'La captura de la tienda',
    'Ficha de ejemplo. El reconocimiento de la prenda está simulado.',
    'Usar esta foto',
    ['Usar captura'],
  ),
  shot(
    first,
    'Un aviso, una sola vez',
    'La foto del Espejo ya estaba guardada en este ejemplo. Aquí no sale ninguna foto.',
    'Solo te preguntamos esta vez',
    ['Usar esta foto'],
    3.6,
  ),
  shot(
    first,
    'Te la pone',
    'Tenue lleva el estilo que elegiste. La espera está acortada para el video.',
    'Te la estoy poniendo',
    ['Probarme 3 outfits'],
  ),
  shot(
    first,
    'La respuesta es verte',
    'Tres vistas con tu ropa. Son imágenes preparadas, no una generación en vivo.',
    keep,
    [{ until: keep }],
    3.6,
  ),
  shot(
    first,
    'La siguiente',
    'Deslizar o tocar la flecha cambia de outfit.',
    'Con tu vestido blanco',
    ['Siguiente'],
  ),
  shot(
    decide,
    'Dos a la vez',
    'Comparar pone dos vistas juntas. Se elige tocando una.',
    '¿Cuál te gusta más?',
    ['Comparar'],
    3.2,
  ),
  shot(
    decide,
    'Se queda en su lugar',
    'La idea abre la pestaña. Sigue fuera de tu clóset.',
    'Te la guardé hoy',
    ['Atrás', keep],
  ),
  shot(
    decide,
    'La idea, como la dejaste',
    'Se abre con sus vistas, sin generar nada otra vez.',
    'Ya te la viste',
    ['Abrir Chamarra Índigo'],
    3.2,
  ),
  shot(
    next,
    'Ya no pregunta',
    'Con otra prenda se pasa de la foto a las vistas. El permiso se retira en Ajustes.',
    'Te la estoy poniendo',
    ['Atrás', 'Usar captura', 'Usar esta foto'],
    3.2,
  ),
  shot(
    bought,
    'Entra a tu clóset',
    'Con sus datos ya puestos. Solo pasa si lo confirmas.',
    '¿La sumamos a tu clóset?',
    [
      { until: 'Guardar y pensarlo' },
      'Atrás',
      'Abrir Chamarra Índigo',
      'Ya la compré',
    ],
  ),
  shot(
    bought,
    'Lista para combinar',
    'La idea se va y la prenda se puede usar en un outfit.',
    'Ya es tuya',
    ['Agregar a mi clóset', { until: 'Ya es tuya' }],
    3.4,
  ),
];

export async function* appScenes(fonts) {
  const run = await journey(await buildReview('fit'), {
    worn: '1',
    look: 'coffee',
    pace: '1500',
  });
  let from = 0;
  try {
    for (const [i, step] of appSteps.entries()) {
      for (const a of step.actions) {
        if (typeof a === 'string') await run.click(a);
        else await run.until(a.until);
      }
      await run.until(step.expect);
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
