import type { Category, Occasion } from '../domain/types';

/** A garment as it is said in a sentence. `short` keeps only the noun when two share a line. */
export type SaidGarment = { name: string; short?: boolean };

function your({ name, short }: SaidGarment) {
  const words = name
    .trim()
    .replace(/^(?:mis?|el|la|los|las|una?|tus?)\s+/i, '')
    .split(/\s+/);
  // «Levi's» is a name, not a plural.
  const brand = /['’]/.test(words[0]);
  const plural = !brand && /s$/i.test(words[0]);
  // «Parte de arriba · azul» is the name Tenue suggests: its noun is everything before the dot.
  const noun = name.includes(' · ') ? name.split(' · ')[0].trim() : words[0];
  const said = short ? noun : words.filter((word) => word !== '·').join(' ');
  // «MNG» and «Levi's 501» keep their capitals; a common noun loses the one it had as a title.
  const plain =
    !brand && /^\p{Lu}\p{Ll}/u.test(said)
      ? said[0].toLowerCase() + said.slice(1)
      : said;
  return `${plural ? 'tus' : 'tu'} ${plain}`;
}

export const purchaseViews = {
  cover: {
    say: 'Antes de pagar, póntela.',
    hint: 'Una foto y te la ves puesta.',
    photo: 'Tomar foto',
    capture: 'Usar captura',
    without: 'Elegir sin foto',
    example: 'Ejemplo con IA de una persona con chamarra de mezclilla',
    saved: (days: number) =>
      days <= 0
        ? 'Te la guardé hoy'
        : days === 1
          ? 'Te la guardé ayer'
          : `Te la guardé hace ${days} días`,
    open: (name: string) => `Abrir ${name}`,
  },
  camera: {
    say: 'A ver, enséñamela.',
    hint: 'Que se vea completa.',
    gallery: 'Elegir foto o captura',
  },
  wait: {
    reading: 'La estoy viendo…',
    readingHint: 'Todavía no sale nada de tu iPhone.',
    start: 'Te la estoy poniendo…',
    outfits: (count: number) =>
      count === 1
        ? 'Con un outfit de tu clóset.'
        : `Con ${count} outfits de tu clóset.`,
    alone: 'Con la ropa de tu foto.',
    first: (ready: number): string =>
      ready === 1 ? 'Ya quedó la primera.' : 'Ya casi…',
    left: (count: number) => (count === 1 ? 'Falta una.' : `Faltan ${count}.`),
  },
  look: {
    with: (garments: SaidGarment[]) =>
      garments.length
        ? 'Con ' + garments.map(your).join(' y ')
        : 'Con la ropa de tu foto',
    occasion: {
      casual: 'Este es para diario.',
      work: 'Este es para el trabajo.',
      formal: 'Este es para un evento formal.',
      sport: 'Este es para moverte.',
      outing: 'Este es para salir.',
    } satisfies Record<Occasion, string> as Record<Occasion, string>,
    over: 'Te la pones encima y listo.',
    rest: 'Lo demás es lo que ya traes.',
    excluded: 'Es de un color que prefieres evitar.',
    yours: (name: string) => `De tu clóset: ${name}`,
    more: 'Con otra ropa',
    compare: 'Comparar',
    save: 'Guardar y pensarlo',
    myPhoto: 'Cambiar mi foto',
  },
  compare: {
    title: 'Comparar',
    ask: '¿Cuál te gusta más?',
    hint: 'Toca una foto para elegir.',
  },
  partial: 'No pude hacer las demás. Estas ya quedaron.',
  stopped: {
    quota: 'Hoy ya no puedo ponértela',
    other: 'Ahorita no puedo ponértela',
    meanwhile: 'Mientras, mira con qué combina.',
    retry: 'Volver a intentar',
    save: 'Guardar para mañana',
  },
  consent: {
    title: 'Fotos en ¿Lo compro?',
    allowed: 'Con tu permiso',
    asking: 'Se pregunta antes',
    once: 'Solo te preguntamos esta vez. Después, al elegir una prenda en ¿Lo compro?, se envían tu foto, la de la prenda y las de tu ropa que combinan con ella. Puedes cambiarlo en Ajustes.',
    photo:
      'Al continuar, Tenue guarda tu foto en este teléfono para la próxima prueba. Puedes borrarla en Ajustes.',
    sends: 'Después la envía para ponerte la prenda.',
    asks: 'Antes de enviarla te preguntamos.',
    given:
      'En ¿Lo compro? aceptaste enviar tu foto, la de la prenda y las de tu ropa que combinan con ella cada vez que eliges una prenda.',
    withdraw: 'Volver a preguntar',
    withdrawn: 'La próxima vez se pregunta antes de enviar.',
    failed: 'No se pudo cambiar. Inténtalo otra vez.',
  },
  idea: {
    seen: 'Ya te la viste. ¿Te la llevas?',
    unseen: '¿Te la pones?',
    wear: 'Verme con ella',
    bought: 'Ya la compré',
    drop: 'Mejor no',
    dropAsk: '¿La quito de tus ideas?',
    dropBody: 'Se borran sus fotos y tus vistas. No se puede deshacer.',
    dropYes: 'Sí, quitarla',
    dropNo: 'Conservarla',
    store: 'Ver tienda',
    storePhoto: 'Foto de la tienda',
    others: 'Tus otras ideas',
  },
  buy: {
    title: '¿La sumamos a tu clóset?',
    piece: 'Prenda',
    color: 'Color',
    size: 'Talla',
    addSize: 'Agregar',
    add: 'Agregar a mi clóset',
    adding: 'Agregando…',
    notYet: 'Todavía no',
    failed: 'No se pudo agregar. Tu idea sigue guardada.',
    done: 'Ya es tuya',
    place: {
      top: 'La puse en tu clóset, con lo de arriba.',
      bottom: 'La puse en tu clóset, con lo de abajo.',
      'one-piece': 'La puse en tu clóset, con las prendas completas.',
      shoes: 'La puse en tu clóset, con el calzado.',
      layer: 'La puse en tu clóset, con las capas.',
      accessory: 'La puse en tu clóset, con los accesorios.',
    } satisfies Record<Category, string> as Record<Category, string>,
    outfit: 'Armar su primer outfit',
    close: 'Listo',
  },
};
