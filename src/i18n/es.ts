import { purchaseFittingEs } from './purchaseFitting.es';
import { marketReview } from './marketReview.es';
import { listing } from './listing.es';
import { purchase } from './purchase.es';
import { sale } from './sale.es';
import { hairCatalogEs } from './hairCatalogEs';
import { photoEditorEs } from './photoEditorEs';
import { hairWelcomeEs } from './hairWelcomeEs';
import type {
  Category,
  ColorTone,
  Fit,
  GarmentKind,
  MissingPiece,
  Pattern,
  Occasion,
  RecommendationProblem,
  StyleId,
  SwapProblem,
} from '../domain/types';
import type { ActivityId } from '../domain/activities';

const MISSING: Record<MissingPiece, string> = {
  shoes: 'calzado',
  top: 'una parte de arriba',
  bottom: 'una parte de abajo',
};

function missingBase(missing: MissingPiece[], onePieceWouldDo: boolean) {
  if (!onePieceWouldDo) return MISSING.shoes;
  if (missing.includes('top') && missing.includes('bottom'))
    return 'una parte de arriba y una de abajo, o una prenda completa';
  return `${MISSING[missing.includes('top') ? 'top' : 'bottom']} o una prenda completa`;
}

/**
 * Spanish, the source catalog: every other language has this same shape. Text follows the tone
 * guide in docs/diseno-personalizacion.md; functions receive what changes in a sentence.
 */
export const es = {
  listing,
  purchase,
  purchaseFitting: purchaseFittingEs,
  marketReview,
  sale,
  hair: {
    catalog: hairCatalogEs,
    editor: photoEditorEs,
    welcome: hairWelcomeEs,

    eyes: 'Para acercar la cara, toca entre los ojos.',
    chin: 'Ahora toca la barbilla.',
    reset: 'Ajustar de nuevo',
    framed: 'Foto encuadrada',
    missed: 'Vuelve a tocar entre los ojos y luego en la barbilla.',
    reuse: 'Seguir con mi foto',

    title: 'Cortes y peinados',
    drawings: 'Prueba un dibujo',
    saving: 'Guardando el cambio…',
    reading: 'Abriendo Mis versiones…',
    ready: 'Guardé la referencia en Mis versiones.',
    seeAll: 'Explorar cortes y peinados',
    entry: 'Probar cortes',
    versions: 'Mis versiones',
    first: 'Me lo pruebo primero.',
    choose: 'Elegir mi foto',
    demo: 'Ver con una foto de ejemplo',
    advice: 'Elige una foto de frente, con el pelo recogido.',
    before: 'Antes de probar',
    local:
      'El corte es una ilustración que puedes ajustar. Tu foto no se envía ni se guarda con la idea.',
    example: 'Ejemplo con IA · Vista aproximada',
    test: 'Probar el corte',

    detail: 'Detalle',
    move: 'Arrastra el corte para ajustarlo.',
    sticker: 'Ilustración sobre tu foto',
    smaller: 'Reducir el corte',
    larger: 'Ampliar el corte',
    up: 'Mover arriba',
    down: 'Mover abajo',
    left: 'Mover a la izquierda',
    right: 'Mover a la derecha',
    long: 'Largo',
    tee: 'Playera',
    blazer: 'Saco',
    mirror: 'Usar foto del Espejo',
    change: 'Cambiar foto',
    save: 'Guardar idea',
    saved: 'Guardé la referencia en Mis versiones.',
    savedTitle: 'Mi idea de corte',
    show: 'Mostrar en la estética',
    remove: 'Quitar de Mis versiones',
    empty: 'Aquí verás las ideas que guardes.',
    note: 'Solo se guarda la referencia del corte.',
    another: 'Probar otro corte',
    open: 'Ver idea guardada',
    failed: 'No se pudo actualizar Mis versiones. Intenta de nuevo.',
    unreadable:
      'No pudimos abrir Mis versiones. No hemos cambiado los datos guardados.',
    cuts: {
      layers: {
        name: 'Capas',
        description: 'A la clavícula, con capas suaves alrededor de la cara.',
        question: '¿Podría seguir recogiéndome el pelo?',
      },
      bob: {
        name: 'Bob con fleco',
        description: 'A la mandíbula, con ondas y fleco ligero.',
        question: '¿Cómo quedaría al secarse al aire?',
      },
      pixie: {
        name: 'Pixie',
        description: 'Corto a los lados, con textura arriba y fleco de lado.',
        question: '¿Cada cuánto tendría que retocarlo?',
      },
    },
  },
  localFitting: {
    title: 'Probador personal',
    person: 'Tu foto',
    jacket: 'Chamarra',
    demo: 'Usar la de mezclilla',
    guide:
      'Elige una foto de frente y de cuerpo completo. Usa una foto de la chamarra sola, con buena luz.',
    local: 'Las fotos se preparan en tu Mac. Solo se envían cuando confirmas.',
    consent: (processors: string, days: number) =>
      `Confirmo que soy mayor de edad y solo aparezco yo. Autorizo enviar estas dos fotos a ${processors} para esta prueba. Google puede guardar solicitudes marcadas por seguridad hasta ${days} días.`,
    send: 'Enviar y probar',
    note: 'La prueba anterior costó USD 0.046. El precio puede variar.',
    reset: 'Borrar y empezar de nuevo',
    wait: 'Generando tu prueba…',
    result: 'Vista aproximada',
    invalid: 'Prueba con una foto JPG o PNG más pequeña.',
    failed:
      'No se pudo generar. Borra la prueba para volver a elegir las fotos. La sesión admite tres intentos.',
    choose: 'Elegir foto',
    join: ' y ',
  },
  common: {
    appName: 'Tenue',
    retry: 'Intentar de nuevo',
    retryShort: 'Reintentar',
    tapToClose: 'Toca para cerrar',
    optional: 'opcional',
    save: 'Guardar',
    back: 'Atrás',
    close: 'Cerrar',
    comingSoon: 'Ya casi…',
  },
  /** "a, b y c". */
  list: (items: string[]) =>
    items.length > 1
      ? `${items.slice(0, -1).join(', ')} y ${items[items.length - 1]}`
      : (items[0] ?? ''),
  categories: {
    top: 'Parte de arriba',
    bottom: 'Parte de abajo',
    'one-piece': 'Prenda completa',
    shoes: 'Calzado',
    layer: 'Capa exterior',
    accessory: 'Accesorio',
  } satisfies Record<Category, string> as Record<Category, string>,
  /** What a garment is inside its category; optional and never scored. */
  kinds: {
    tee: 'Playera',
    shirt: 'Camisa',
    polo: 'Polo',
    sweater: 'Suéter',
    hoodie: 'Sudadera',
    tank: 'Playera sin mangas',
    blouse: 'Blusa',
    jeans: 'Jeans',
    chinos: 'Chinos',
    trousers: 'Pantalón',
    shorts: 'Shorts',
    skirt: 'Falda',
    joggers: 'Joggers',
    leggings: 'Leggings',
    dress: 'Vestido',
    jumpsuit: 'Enterizo',
    sneakers: 'Tenis',
    boots: 'Botas',
    loafers: 'Mocasines',
    'dress-shoes': 'Zapatos de vestir',
    sandals: 'Sandalias',
    heels: 'Tacones',
    jacket: 'Chamarra',
    blazer: 'Blazer',
    coat: 'Abrigo',
    cardigan: 'Cárdigan',
    vest: 'Chaleco',
    hat: 'Gorra o sombrero',
    belt: 'Cinturón',
    scarf: 'Bufanda',
    bag: 'Bolsa',
    watch: 'Reloj',
    jewelry: 'Joyería',
    sunglasses: 'Lentes de sol',
  } satisfies Record<GarmentKind, string> as Record<GarmentKind, string>,
  patterns: {
    solid: 'Liso',
    graphic: 'Gráfico o logo',
    stripes: 'Rayas',
    checks: 'Cuadros',
    print: 'Estampado completo',
  } satisfies Record<Pattern, string> as Record<Pattern, string>,
  fits: {
    slim: 'Ajustado',
    regular: 'Regular',
    loose: 'Holgado',
  } satisfies Record<Fit, string> as Record<Fit, string>,
  activities: {
    home: { label: 'En casa', hint: 'Trabajo remoto o un día tranquilo' },
    work: {
      label: 'Trabajo',
      hint: 'Oficina, reuniones o atención a clientes',
    },
    study: { label: 'Estudio', hint: 'Escuela, universidad o cursos' },
    exercise: { label: 'Ejercicio', hint: 'Gym, entrenamiento o deporte' },
    errands: {
      label: 'Pendientes',
      hint: 'Compras, citas y vueltas por la ciudad',
    },
    leisure: {
      label: 'Tiempo libre',
      hint: 'Hobbies, paseos y planes tranquilos',
    },
    social: { label: 'Salidas', hint: 'Cafés, cenas o reuniones con amigos' },
    events: { label: 'Eventos', hint: 'Celebraciones y ocasiones especiales' },
  } satisfies Record<ActivityId, { label: string; hint: string }> as Record<
    ActivityId,
    { label: string; hint: string }
  >,
  plans: {
    title: 'El plan de hoy',
    question: '¿Qué tienes en mente?',
    everyday: 'Día a día',
    seeAll: 'Más',
    seeLess: 'Ver menos',
    manual: 'Clima manual',
    rain: 'Con lluvia',
    dry: 'Sin lluvia',
    apply: 'Ver outfits',
  },
  occasions: {
    casual: 'Día a día',
    work: 'Trabajo',
    formal: 'Evento formal',
    sport: 'Actividad física',
    outing: 'Salida',
  } satisfies Record<Occasion, string> as Record<Occasion, string>,
  styles: {
    minimal: {
      label: 'Minimal',
      description: 'Líneas simples y combinaciones discretas.',
    },
    classic: {
      label: 'Clásico',
      description: 'Prendas de siempre y detalles sobrios.',
    },
    street: {
      label: 'Urbano',
      description: 'Inspiración de calle y contrastes casuales.',
    },
    relaxed: {
      label: 'Relajado',
      description: 'Comodidad y un aire despreocupado.',
    },
    creative: {
      label: 'Creativo',
      description: 'Colores, mezclas y detalles con personalidad.',
    },
    sport: {
      label: 'Deportivo',
      description: 'Prendas con inspiración deportiva.',
    },
    girly: {
      label: 'Girly',
      description: 'Tonos suaves, moños y detalles juguetones.',
    },
    feminine: {
      label: 'Femenino',
      description: 'Siluetas definidas y detalles delicados.',
    },
  } as Record<StyleId, { label: string; description: string }>,
  /** Keyed by the stored color id, which stays in Spanish. */
  colors: {
    negro: 'Negro',
    blanco: 'Blanco',
    gris: 'Gris',
    beige: 'Beige',
    azul: 'Azul',
    verde: 'Verde',
    cafe: 'Café',
    rojo: 'Rojo',
    rosa: 'Rosa',
    amarillo: 'Amarillo',
    morado: 'Morado',
    naranja: 'Naranja',
  },
  /** In the garments' voice; they reword a reason and never add a claim. */
  reasons: {
    style: (styles: string) => `Hoy vamos en plan ${styles}.`,
    lightlyUsed: 'Incluí una prenda con pocos usos registrados.',
    occasion: {
      casual: 'Vamos bien para tu día a día.',
      work: 'Vamos bien para el trabajo.',
      formal: 'Vamos bien para un evento formal.',
      sport: 'Vamos bien para moverte.',
      outing: 'Vamos bien para salir.',
    } as Record<Occasion, string>,
    warmth: (degrees: number) => `Elegí el nivel de abrigo para ${degrees} °C.`,
    favoriteColor: 'Incluí uno de tus colores favoritos.',
    rotation: (days: number) => `Llevamos ${days} días sin uso registrado.`,
    rainReady: 'Calzado y capa van marcados para lluvia.',
    oneColor: 'Vamos en un solo color.',
  },
  warnings: {
    occasionUntagged: 'Hay prendas sin etiqueta para esta ocasión',
    warmth: (degrees: number) => `Revisa el abrigo para ${degrees} °C`,
    wornRecently: 'Incluye prendas usadas recientemente',
    shoesNotRainReady: 'Calzado sin marcar para lluvia',
    noRainLayer: 'Sin capa marcada para lluvia',
  },
  problems: {
    recommendation: (problem: RecommendationProblem): string => {
      switch (problem.kind) {
        case 'empty':
          return 'Empieza con una prenda que uses mucho. Puedes tomarle una foto o agregarla por nombre.';
        case 'pinned-gone':
          return 'La prenda ya no está en tu clóset.';
        case 'pinned-unavailable':
          return 'Marca esta prenda como disponible para combinarla.';
        case 'pinned-excluded':
          return 'Esta prenda tiene un color excluido. Puedes cambiarlo en tus preferencias.';
        case 'pinned-missing':
          return `Para combinar esta prenda, agrega ${problem.missing.map((piece) => MISSING[piece]).join(' y ')} o revisa la disponibilidad y los colores excluidos.`;
        case 'missing':
          return `Falta ${missingBase(problem.missing, problem.onePieceWouldDo)} disponible que respete tus colores excluidos. Agrega prendas o revisa disponibilidad y preferencias.`;
      }
    },
    swap: (problem: SwapProblem | undefined, category: Category): string => {
      switch (problem) {
        case 'outfit-changed':
          return 'La combinación cambió o contiene prendas no disponibles. Genera opciones nuevas.';
        case 'slot-missing':
          return 'Esta combinación no tiene ese tipo de prenda para cambiar.';
        case 'no-option':
          return `No hay otra opción disponible de ${es.categories[category].toLowerCase()} que respete tus preferencias.`;
        default:
          return '';
      }
    },
  },
  /** Names given to the example garments when they are added. */
  demoNames: {
    'demo2-tee-white': 'Playera blanca',
    'demo2-tee-gray': 'Playera gris',
    'demo2-shirt-denim': 'Camisa de mezclilla',
    'demo2-sweater-navy': 'Suéter azul marino',
    'demo2-top-black': 'Top negro',
    'demo2-jacket-denim': 'Chamarra de mezclilla',
    'demo2-jeans-blue': 'Jeans azules',
    'demo2-dress-white': 'Vestido blanco',
    'demo2-shoes-red': 'Zapatos rojos',
    'demo2-boots-brown': 'Botines café',
  } as Record<string, string>,
  storage: {
    opening: 'Abriendo tu clóset…',
    loadFailed:
      'No pudimos abrir tus datos locales. No los reemplazamos. Intenta de nuevo; si persiste, conserva los datos del navegador o la app para poder recuperarlos.',
    saveFailedBecause: (reason: string) =>
      `${reason} Los últimos cambios siguen en esta pantalla. Reintenta antes de cerrarla.`,
    saveFailed:
      'No se guardaron los últimos cambios. Revisa el espacio disponible y vuelve a intentar. Mantén esta pantalla abierta.',
    errors: {
      incompatible:
        'El formato guardado no es compatible. Tus datos no se reemplazaron.',
      incomplete: 'No se guardó el cambio porque contiene datos incompletos.',
      'web-limit':
        'Se alcanzó el límite de fotos de la vista web. Reduce o quita una foto y vuelve a guardar. Los datos guardados anteriormente se conservan.',
    },
  },
  today: {
    outfitDetails: 'Ver detalles del outfit',
    dismissIdea: 'Descartar esta idea',
    colorPair: (a: string, b: string) => a + ' y ' + b,
    singleTone: (color: string) => 'Todo en ' + color,
    title: 'Hoy',
    aiChosen: 'Propuesta principal elegida con IA.',
    aiPending: 'Estoy comparando tus outfits…',
    aiChoose: 'Elegir con IA',
    aiFailed: 'La IA no pudo elegir esta vez. Tus outfits siguen aquí.',
    firstOutfit: 'Abrimos tu clóset',
    firstHint: 'Empieza con esa prenda que siempre eliges.',
    addFirst: 'Agregar mi primera prenda',
    emptyTitle: 'Veamos qué podemos combinar',
    noMoreIdeas: 'Ya no tengo más ideas para hoy.',
    goToCloset: 'Ir a mi clóset',
    showPrevious: 'Ver las anteriores',
    reviewStyle: 'Revisar mi estilo',
  },
  closet: {
    addLabel: 'Agregar',
    garments: 'Prendas',
    outfits: 'Outfits',
    stock: (available: number, total: number) =>
      `${available}${available === total ? '' : ` de ${total}`} ${available === 1 ? 'disponible' : 'disponibles'}`,
    noItems: 'Aún no hay prendas en este estante.',
    shelves: {
      top: 'Arriba',
      bottom: 'Abajo',
      layer: 'Capas',
      shoes: 'Calzado',
      'one-piece': 'Enteras',
      accessory: 'Accesorios',
    },
    itemCount: (count: number) =>
      `${count} ${count === 1 ? 'prenda' : 'prendas'}`,
    all: 'Todo',
    edit: (name: string) => `Editar ${name}`,
    title: 'Mi clóset',
    addShort: '+ Agregar prenda',
    add: 'Agregar prenda',
    build: 'Armar outfit',
    emptyHint:
      'Primer paso: agrega una prenda. Con una de arriba y una de abajo ya te armo tu primer outfit.',
    emptySlots: ['Arriba', 'Abajo', 'Calzado (opcional)'],
    emptyProgress: '0 de 2 para tu primer outfit',
    showDemo: 'Ver el clóset de ejemplo',
    cutoutAll: (count: number) =>
      `Quitar el fondo a ${count} ${count === 1 ? 'prenda' : 'prendas'}`,
    cutoutProgress: (done: number, total: number) =>
      `Quitando el fondo… ${done} de ${total}`,
    cutoutLocal: 'Se hace en tu teléfono. Tus fotos originales se quedan.',
  },
  companion: {
    title: 'Tu Tenue',
    hint: 'Elige cómo aparece al explicarte un outfit en Hoy.',
    looks: {
      headphones: 'Audífonos',
      scarf: 'Bufanda',
      classic: 'Clásico',
      matcha: 'Matcha',
      bow: 'Moño',
      sun: 'Lentes',
      coffee: 'Café',
    },
  },
  style: {
    title: 'Mi estilo',
    colors: 'Colores',
    routine: 'Mi rutina',
    routineHint: 'Elige los planes que forman parte de tu semana.',
  },
  combine: {
    title: 'Combínala',
    stays: (name: string) => `${name} se queda.`,
  },
  analytics: {
    title: 'Estadísticas de uso',
    body: 'Si aceptas, Tenue enviará a PostHog las secciones que visitas, acciones y errores, junto con un identificador aleatorio y la versión de la app. No incluye fotos, nombres ni grabaciones de pantalla.',
    change: 'Es opcional. Puedes cambiarlo en Ajustes.',
    enable: 'Compartir estadísticas',
    disable: 'Dejar de compartir',
    decline: 'No compartir',
    error:
      'El envío está pausado. No pudimos guardar tu elección para la próxima vez.',
    retry: 'Reintentar sin compartir',
  },
  settings: {
    title: 'Ajustes',
    theme: 'Tema',
    language: 'Idioma',
    languageAuto: 'Automático',
    rotation: 'Esperar para repetir una prenda',
    days: (days: number) => `${days} días`,
    noWait: 'Nada',
    personalize: 'Volver a personalizar',
    dataTitle: 'Tus datos',
    dataPrivacy:
      'Tu clóset se guarda en este dispositivo. Tenue no crea una copia en la nube. Si borras la app, perderás tus prendas y fotos guardadas.',
    dataPrivacyAnalysis:
      'Al tocar Analizar foto, envías la foto de la prenda a la inteligencia artificial de OpenAI.',
    forgetTryOnPhoto: 'Borrar mi foto y mis pruebas',
    tryOnPhotoDeleted: 'Borramos tu foto del probador de este teléfono.',
    dataPrivacyAnalysisCloud:
      'Al tocar Analizar foto, envías las fotos de prendas pendientes a Claude, la inteligencia artificial de Anthropic, a través de OpenRouter. Estos servicios no las conservan después de responder.',
    dataPrivacyStylist:
      'El estilista envía a la IA nombres y detalles de prendas, sin fotos.',
    wears: (count: number) => `${count} ${count === 1 ? 'uso' : 'usos'}`,
    rotationHint:
      'Tomo en cuenta lo que usaste para variar tus próximos outfits.',
    favoriteHint: 'Conserva la idea para otro día.',
    wearHint: 'Suma un uso. Puedes deshacerlo en Hoy.',
    understood: 'Entendido',
    dataCounts: (own: number, worn: number) =>
      `${own} ${own === 1 ? 'prenda propia' : 'prendas propias'} · ${worn} ${worn === 1 ? 'uso registrado' : 'usos registrados'}`,
    weatherCredit: 'Clima automático: datos de Open-Meteo',
    dataPrivacyTryOn:
      'El probador solo envía las fotos que confirmas. Antes de enviarlas puedes consultar quién las recibe y cuánto tiempo puede conservarlas.',
    accountTitle: 'Cuenta',
    accountSignedIn:
      'Sesión iniciada con Apple. Iniciar sesión no envía tus fotos.',
    signOut: 'Cerrar sesión',
    deleteAccount: 'Eliminar cuenta',
    deleteTitle: '¿Eliminar tu cuenta?',
    deleteBody:
      'Se borra tu cuenta del servidor. Tu clóset y tus fotos siguen en este teléfono.',
    deleteConfirm: 'Eliminar',
    deleteCancel: 'Cancelar',
    accountDeleted: 'Tu cuenta se eliminó.',
    accountFailed:
      'No se pudo completar. Revisa tu conexión e inténtalo de nuevo.',
  },
  notices: {
    goalSaved: 'Guardé tu objetivo.',
    stylesSaved: 'Guardé tus estilos.',
    itemSaved: 'Listo, quedó guardada.',
    itemDeleted: 'Listo, la quité de tu clóset.',
    allSet: (name: string) => (name ? `Todo listo, ${name}.` : 'Todo listo.'),
    unsaved: 'Lo quité de guardados.',
    outfitSaved: 'Outfit guardado.',
    wearFailed:
      'No se pudo registrar: revisa la fecha y que las prendas sigan disponibles.',
    alreadyWorn: 'Ya lo registraste hoy.',
    worn: 'Anotado: te lo pusiste hoy.',
    demoReady: 'Listo, este es el clóset de ejemplo.',
    swapped: 'Prenda cambiada con una opción de tu guardarropa.',
  },
  christmas: {
    title: 'Navidad automática',
    dates: 'Del 1 al 25 de diciembre. Después vuelve tu tema.',
    icon: 'Ícono Nochebuena',
    alert:
      'Sigue las mismas fechas al abrir Tenue. El iPhone avisa al cambiar el ícono.',
    failed:
      'No se pudo cambiar el ícono. Vuelve a abrir Tenue para reintentar.',
    hello: '¡Felices fiestas!',
    replay: 'Repetir saludo',
  },
  appearance: {
    layout: 'Vista',
    wide: 'Amplia',
    compact: 'Compacta',
    reasons: 'Explicaciones',
    warningsStay: 'Las advertencias siguen visibles.',
    reasonsToggle: 'Mostrar explicaciones de conjuntos',
    haptics: 'Vibración',
    themeLabel: (name: string) => `Tema ${name}`,
  },
  themes: {
    mist: 'Niebla',
    linen: 'Lino',
    paper: 'Papel',
    midnight: 'Medianoche',
    sage: 'Salvia',
    bubblegum: 'Chicle',
    mauve: 'Malva',
  },
  demo: {
    banner: 'CLÓSET DE EJEMPLO',
    useMine: 'Usar mi ropa',
  },
  outfit: {
    save: 'Guardar outfit',
    unsave: 'Quitar outfit de guardados',
    wore: 'Hoy me lo puse',
    another: 'Ver otra idea',
    title: 'Tu outfit',
    savedNote: 'Guardado tal como estaba; no considera el clima de hoy.',
    page: (page: number, total: number) => `Idea ${page} de ${total}`,
    pageCount: (page: number, total: number) => `${page} de ${total}`,
  },
  swap: {
    title: (category: string) => `Cambiar · ${category}`,
    insteadOf: (name: string) => `En lugar de ${name}.`,
    swapFor: (name: string) => `Cambiar por ${name}`,
    none: (excludedColors: boolean) =>
      `No hay otra disponible${excludedColors ? ' sin los colores que evitas' : ''}. Agrega una en Mi clóset.`,
  },
  art: {
    photo: 'Foto',
    demoPhoto: 'Foto de ejemplo',
    drawing: 'Ilustración genérica',
    laundry: 'Lavandería',
    inLaundrySuffix: ', en lavandería',
    colorsSuffix: (colors: string) => `. Colores: ${colors}`,
    ofName: (name: string) => ` de ${name}`,
    pinned: (name: string) => `${name}, prenda elegida`,
    change: (name: string) => `Cambiar ${name}`,
  },
  wearMore: {
    eyebrow: 'Otra vuelta',
    label: (name: string) => `Otra vuelta: ver ideas con ${name}`,
  },
  weather: {
    automatic: 'Automático',
    manual: 'Manual',
    manualShort: 'manual',
    pillLabel: (degrees: number, automatic: boolean, occasion: string) =>
      `Cambiar el plan y el clima. ${degrees} grados${automatic ? '' : ', clima manual'}, ${occasion}`,
    loading: 'Consultando el clima. Mientras, se usa el manual.',
    usingManual: (error: string) =>
      `${error || 'Sin clima reciente.'} Se usa el clima manual.`,
    missingCity: 'Falta tu ciudad. Se usa el clima manual.',
    chooseCity: 'Elegir ciudad',
    refreshLabel: 'Actualizar clima',
    refresh: 'Actualizar',
    errors: {
      network: 'No se pudo conectar con el servicio de clima.',
      http: 'El servicio de clima no está disponible.',
      invalid: 'El servicio devolvió datos de clima incompletos.',
      timeout: 'El clima tardó demasiado. Vuelve a intentar.',
      aborted: 'Consulta cancelada.',
    },
  },
  context: {
    title: 'Clima y ocasión',
    apply: 'Aplicar',
    occasion: 'Ocasión',
    weather: 'Clima',
    changeCity: 'Cambiar de ciudad',
    change: 'Cambiar',
    backup: (degrees: number, raining: boolean) =>
      `Sin dato reciente se usa el clima manual: ${degrees}°, ${raining ? 'con lluvia' : 'sin lluvia'}.`,
    changeBackup: 'Cambiar el clima manual de respaldo',
    backupTitle: 'Clima manual, para cuando no hay dato reciente',
  },
  city: {
    selected: 'Seleccionada:',
    locating: 'Buscando tu ciudad…',
    updateWithLocation: 'Actualizar con mi ubicación',
    useLocation: 'Usar mi ubicación',
    locationPrivacy:
      'Solo para encontrar tu ciudad. No guardamos tu ubicación exacta.',
    denied: 'Sin permiso de ubicación. Busca tu ciudad por nombre.',
    blocked:
      'La ubicación está bloqueada para esta app. Actívala en Ajustes o busca tu ciudad.',
    openSettings: 'Abrir Ajustes',
    openSettingsFailed: 'Abre Ajustes y activa Ubicación para esta app.',
    searchByName: 'Buscar por nombre',
    search: 'Buscar ciudad',
    placeholder: 'Nombre de la ciudad',
    searching: 'Buscando…',
    notFound: 'No encontramos esa ciudad. Prueba otro nombre.',
    searchFailed: 'No pudimos buscar la ciudad.',
    failures: {
      'services-off':
        'La ubicación del dispositivo está desactivada. Actívala o busca tu ciudad por nombre.',
      position: 'No pudimos obtener tu ubicación. Busca tu ciudad por nombre.',
      'not-found': 'No pudimos identificar tu ciudad. Búscala por nombre.',
      network: 'No se pudo conectar con el servicio de clima.',
      http: 'El servicio de clima no está disponible.',
      invalid: 'Escribe una ciudad de hasta 120 caracteres.',
      timeout: 'El clima tardó demasiado. Vuelve a intentar.',
      aborted: 'Consulta cancelada.',
    },
  },
  manualWeather: {
    temperature: 'Temperatura',
    lower: 'Bajar la temperatura',
    raise: 'Subir la temperatura',
    degrees: (degrees: number) => `${degrees} grados Celsius`,
    rain: 'Lluvia',
    raining: 'Hay lluvia',
  },
  itemForm: {
    colorsRequired: 'Elige al menos un color.',
    occasionsRequired: 'Elige al menos una ocasión.',
    /** Neutral wording avoids gender agreement with the category. */
    suggestedName: (category: string, colors: string[], more: boolean) =>
      `${category} · ${colors.join(' y ')}${more ? ' y más' : ''}`,
  },
  itemEditor: {
    editTitle: 'Editar prenda',
    saveChanges: 'Guardar cambios',
    noOccasion: 'Sin ocasión',
    warmth: ['Muy ligera', 'Ligera', 'Abrigadora', 'Muy abrigadora'],
    forRain: 'Para lluvia',
    styleCount: (count: number) =>
      `${count} ${count === 1 ? 'estilo' : 'estilos'}`,
    moreDetails: 'Más detalles',
    usedFor: '¿Para qué la usas?',
    warmthTitle: 'Qué tanto abriga',
    rainUse: 'La uso cuando llueve',
    rainReady: 'Apta para lluvia',
    stylesTitle: 'Estilos · opcional',
    upToThree: 'Hasta 3.',
    tooManyStyles: 'Elige hasta tres estilos. Quita uno para probar otro.',
    discardQuestion: '¿Descartar cambios?',
    keepEditing: 'Seguir editando',
    discard: 'Descartar cambios',
    delete: 'Eliminar prenda',
    deleteQuestion: (name: string) => `¿Eliminar ${name}?`,
    deleteNote: (saved: number) =>
      saved
        ? `También se ${saved === 1 ? 'quita 1 outfit guardado que la usa' : `quitan ${saved} outfits guardados que la usan`}. No se puede deshacer.`
        : 'No se puede deshacer.',
    keepItem: 'Conservarla',
    nameTitle: 'Nombre · opcional',
    nameLabel: 'Nombre de la prenda, opcional',
    nameHint: (suggested: string) =>
      `Si lo dejas vacío se llamará ${suggested}`,
    namePlaceholder: 'Ej. La camisa de las bodas',
    available: 'Disponible para usar',
    availableHint: 'Desactívala si está en la lavandería.',
    wearMore: 'Quiero usarla más',
    whatIsIt: '¿Qué es?',
    whichColor: '¿De qué color?',
    kindTitle: 'Tipo · opcional',
    patternTitle: 'Estampado · opcional',
    fitTitle: 'Corte · opcional',
  },
  capture: {
    choosePhotos: 'Elegir fotos',
    batchLimit: 'Elige hasta 12 fotos por tanda, una prenda en cada foto.',
    batchPosition: (current: number, total: number) =>
      `Foto ${current} de ${total}`,
    pending: 'Por revisar',
    removeFromBatch: 'Quitar',
    name: 'Nombre · opcional',
    suggested: 'Datos sugeridos. Corrige lo que haga falta antes de guardar.',
    reviewRemaining: (count: number) =>
      `Falta revisar ${count} ${count === 1 ? 'foto' : 'fotos'}.`,
    analyzePhotos: (count: number) =>
      count === 1 ? 'Analizar foto' : `Analizar ${count} fotos`,
    analysisPrivacy: (count: number) =>
      `Al analizar, envías ${count === 1 ? 'la foto pendiente' : `las ${count} fotos pendientes`} a la inteligencia artificial de OpenAI para identificar la prenda y sus colores. Usa una foto por prenda, sin personas.`,
    analysisPrivacyCloud: (count: number) =>
      `Al analizar, OpenRouter envía ${count === 1 ? 'la foto pendiente' : `las ${count} fotos pendientes`} a Claude, la inteligencia artificial de Anthropic, para identificar la prenda y sus colores. No se conservan después del análisis. Usa una foto por prenda, sin personas. Requiere iniciar sesión con Apple.`,
    saveBatch: (count: number) =>
      count === 1 ? 'Guardar en el clóset' : `Guardar ${count} prendas`,
    batchSaving: 'Guardando prendas',
    batchProgress: (current: number, total: number) =>
      `Prenda ${current} de ${total}`,
    batchWriting: 'Terminando de guardar…',
    batchDone: 'En tu clóset',
    batchSaved: (count: number) => `${count} prendas guardadas`,
    hint: 'Ponla sobre un fondo liso',
    withoutPhoto: 'Sin foto',
    photoFailed: 'No pudimos abrir esa foto. Prueba con otra.',
    noCamera:
      'No encontramos una cámara en este dispositivo. Elige una foto o agrega la prenda sin foto.',
    allowHint:
      'Permite la cámara para fotografiar tu prenda. También puedes elegir una foto.',
    allow: 'Permitir cámara',
    retake: 'Repetir foto',
    photoLabel: 'Foto de la prenda',
    iAm: '¿Qué prenda es?',
    myColor: 'Color',
    categoryRequired: 'Elige qué prenda es.',
    save: 'Guardar en el clóset',
    saved: 'Ya está en tu clóset',
    combineHint: '¿Vemos con qué combina?',
    another: 'Agregar otra prenda',
    editDetails: 'Editar detalles',
  },
  photo: {
    preparingPreview: 'Preparando tu foto…',
    previewFailed:
      'No pude mostrar la foto. Toca «Repetir foto» para elegir otra.',
    saving: 'Guardando foto…',
    choose: 'Elegir foto',
    take: 'Tomar foto',
    openSettingsFailed: 'Abre Ajustes y activa Cámara para esta app.',
    remove: 'Quitar foto',
    keepBackground: 'Usar la foto con fondo',
    cutting: 'Quitando fondo…',
    cut: 'Quitar fondo',
    cutLocal: 'Se hace en este teléfono; la foto no se envía.',
    analyzing: 'Estoy revisando tu prenda…',
    retryAnalysis: 'Reintentar análisis',
    analyzeAgain: 'Analizar de nuevo',
    analyze: 'Analizar foto',
    analyzeWithAi: 'Analizar foto con IA',
    analysisPrivacy:
      'Al analizar, envías esta foto a la inteligencia artificial de OpenAI para sugerir nombre, categoría, colores, tipo, estampado y corte. Incluye solo la prenda, sin personas.',
    cancelAnalysis: 'Cancelar análisis',
    cameraDenied: 'Permite la cámara para tomar una foto.',
    cameraBlocked:
      'La cámara está bloqueada. Actívala en Ajustes o elige una foto.',
    saveFailed:
      'No pudimos guardar la foto. Revisa el permiso o usa una imagen más pequeña; también puedes continuar sin foto.',
    cutoutFailed: 'No pudimos quitar el fondo. Puedes usar la foto original.',
    analysisFailed:
      'No pudimos analizar la foto. Puedes completar los datos manualmente.',
    applied: 'Datos aplicados. Revisa los demás campos y guarda la prenda.',
    rejections: {
      multiple_garments:
        'Hay varias prendas en la foto. Usa una foto de una sola prenda.',
      unclear:
        'No se distingue una sola prenda con claridad. Prueba otra foto o completa los datos a mano.',
      not_garment:
        'No identificamos una prenda en la foto. Elige otra foto o completa los datos a mano.',
    },
    aiErrors: {
      configuration:
        'El análisis no está configurado. Puedes completar la prenda manualmente.',
      image: 'Usa una foto JPEG, PNG o WebP de hasta 4 MiB.',
      network:
        'No pudimos conectar con el análisis. Puedes reintentar o completar la prenda manualmente.',
      timeout:
        'El análisis tardó demasiado. Puedes reintentar o completar la prenda manualmente.',
      aborted: 'Análisis cancelado.',
      response:
        'El análisis devolvió datos incompletos. No cambiamos tu formulario.',
      server:
        'No pudimos analizar la foto. Puedes reintentar o completar la prenda manualmente.',
    },
  },
  suggestionReview: {
    title: 'Revisar análisis',
    hint: 'Corrige lo que haga falta antes de aplicarlo.',
    name: 'Nombre propuesto',
    nameLabel: 'Nombre propuesto por el análisis',
    category: 'Categoría propuesta',
    colors: 'Colores propuestos',
    kind: 'Tipo propuesto',
    pattern: 'Estampado propuesto',
    fit: 'Corte propuesto',
    apply: 'Aplicar estos datos',
    nameRequired: 'Escribe un nombre.',
    invalid: 'Revisa el nombre, la categoría y los colores.',
    dismiss: 'Descartar análisis',
  },
  builder: {
    missing: (pieces: string) => `Falta elegir ${pieces}.`,
    separates: 'Arriba + abajo',
    stage: (names: string) => `Tu outfit: ${names}.`,
    empty: 'Tu outfit, vacío.',
    stageMissing: (pieces: string) => `Falta: ${pieces}.`,
    noneAvailable: 'Aún no hay prendas disponibles en esta categoría.',
  },
  colorPicker: {
    favorite: 'Me gustan',
    avoid: 'Prefiero evitar',
    favoriteHint: 'Los uso primero en tus outfits.',
    avoidHint: 'No te propongo prendas con estos colores.',
    tileLabel: (
      name: string,
      selected: boolean,
      inOther: boolean,
      mode: 'favorite' | 'avoid',
    ) =>
      `${name}${selected ? ', seleccionado' : ''}${inOther ? `, actualmente ${mode === 'favorite' ? 'evitado' : 'favorito'}` : ''}`,
    youAvoid: 'Lo evitas',
    youLike: 'Te gusta',
  },
  saved: {
    title: 'Guardados',
    open: (names: string) => `Ver outfit guardado: ${names}`,
    byYou: 'Creado por ti',
    saved: 'Guardado',
    items: (count: number) => `${count} prendas`,
    empty:
      '¿Un outfit que quieras repetir? Toca el corazón en Hoy y te lo guardo aquí.',
  },
  styleBoard: {
    week: 'Mi semana',
    routine: 'Rutina',
    colors: 'Mis colores',
    stylist: 'Estilista',
    request: 'Pedir un look',
    outfits: (count: number) =>
      `${count} ${count === 1 ? 'conjunto' : 'conjuntos'}`,
    counter: (count: number, max: number) => `${count} de ${max}`,
    save: 'Guardar estilos',
    removeOne: 'Quita uno para elegir otro.',
    current: 'Así me visto',
    currentEmpty: 'Elige tus estilos',
    goal: 'Quiero probar',
    goalEmpty: 'Elige cómo quieres verte',
    edit: 'Editar',
    choose: 'Elegir',
    full: 'Máximo 3. Quita uno para elegir otro.',
    stylePrefix: 'Estilo',
  },
  explore: {
    label: 'Hoy me animo a algo nuevo',
    toggle: 'Algo nuevo',
    gaps: (pieces: string) =>
      `Para ese look te falta: ${pieces}. Etiqueta tus prendas o agrega alguna.`,
  },
  stylist: {
    title: 'Estilista',
    entry: 'Estilista · IA',
    entryEmpty: 'Pide un look con tus palabras',
    ask: 'Pedir',
    fromCombine: 'Pedir un look al estilista',
    lookLabel: '¿Qué look buscas?',
    lookPlaceholder: 'Por ejemplo, old money',
    examples: ['old money', 'rock', 'minimal'],
    withItem: (name: string) => `Con ${name}.`,
    privacy:
      'Se envían a la IA el nombre y los detalles de tus prendas disponibles. No se envían fotos.',
    submit: 'Pedir opinión',
    pending: 'La IA está armando tu look. Puede tardar hasta un minuto.',
    cancel: 'Cancelar',
    fromAi: 'Opinión de la IA',
    haveIt: 'Ya lo tienes',
    looks: 'Looks con tu ropa',
    noLooks: 'Ninguna combinación de la IA pasó las reglas de tu clóset.',
    missing: 'Te falta',
    missingHint: 'No está en tu clóset. Es solo una idea.',
    missingItem: (category: string, description: string) =>
      `${category}, no está en tu clóset: ${description}`,
    problems: {
      'invalid-look': 'Escribe el look que buscas, en 60 caracteres o menos.',
      'anchor-unavailable':
        'Esta prenda no está disponible o tiene un color que evitas, así que no puede ir en el look.',
      'too-few-garments':
        'Hacen falta al menos 2 prendas disponibles para pedir un look.',
    },
    errors: {
      configuration:
        'El estilista no está configurado en esta versión. No se envió nada.',
      'invalid-input': 'No se pudo preparar la consulta. No se envió nada.',
      'not-configured': 'El estilista no está activo en el servidor local.',
      'rate-limited':
        'Se alcanzó el límite de consultas. Espera un momento y vuelve a intentar.',
      timeout: 'El estilista tardó demasiado. Puedes intentar de nuevo.',
      aborted: 'Consulta cancelada.',
      network:
        'No pudimos conectar con el estilista. Revisa que el servidor local esté encendido.',
      response:
        'El estilista devolvió una respuesta inválida. Puedes intentar de nuevo.',
      server: 'El servidor rechazó la consulta. Puedes intentar de nuevo.',
      empty: 'La respuesta no trajo nada útil. Puedes intentar de nuevo.',
    },
  },
  styleGoal: {
    colorTest: 'Colorimetría',
    title: 'Cambiar mi estilo',
    wantMore: 'Me gustaría verme más…',
    toneTitle: 'Tu colorimetría · opcional',
    testHint: 'Compara colores junto a tu cara. Tu foto no sale del teléfono.',
    repeatTest: 'Repetir la prueba',
    takeTest: 'Hacer la prueba',
    removeResult: 'Quitar resultado',
    yourColors: 'Tus colores',
    yourColorsHint: 'Los que elijas se suman a tus favoritos.',
  },
  colorTest: {
    introSay: 'Comparemos colores junto a tu cara.',
    introTitle: 'Tu colorimetría',
    steps: (count: number) => `Son ${count} comparaciones rápidas.`,
    tips: [
      'Luz natural, de frente a una ventana.',
      'Sin filtros y con poco maquillaje.',
      'Acércate: que tu cara llene la foto, con el cabello hacia atrás.',
    ],
    privacy: 'Tu foto no sale del teléfono y no se guarda.',
    takeSelfie: 'Tomar selfie',
    choosePhoto: 'Elegir una foto',
    resultSay: 'Según lo que elegiste, eres…',
    lowConfidence: 'Salió muy parejo. Si puedes, repítela con mejor luz.',
    simulation: 'Es una simulación: depende de la luz, la foto y tu pantalla.',
    useColors: 'Usar mis colores',
    rounds: [
      'Primero, la temperatura',
      'Ahora, la intensidad',
      'Último ajuste',
    ],
    question: '¿Con cuál se ve tu piel más uniforme?',
    questionHint: 'Fíjate en ojeras, sombras y rojeces. Toca tu favorita.',
    left: 'izquierda',
    right: 'derecha',
    chooseSide: (side: string, name: string) => `Elegir ${side}: ${name}`,
    tie: 'No noto diferencia',
    cameraDenied: 'Permite la cámara para tomar tu selfie.',
    photoFailed: 'No pudimos abrir esa foto. Prueba con otra.',
  },
  tones: {
    'spring-light': {
      label: 'Primavera clara',
      description: 'Colores cálidos, luminosos y suaves.',
    },
    'spring-bright': {
      label: 'Primavera brillante',
      description: 'Colores cálidos, vivos y alegres.',
    },
    'summer-light': {
      label: 'Verano claro',
      description: 'Colores fríos, claros y delicados.',
    },
    'summer-mute': {
      label: 'Verano suave',
      description: 'Colores fríos, grisáceos y serenos.',
    },
    'autumn-mute': {
      label: 'Otoño suave',
      description: 'Colores cálidos, terrosos y apagados.',
    },
    'autumn-deep': {
      label: 'Otoño profundo',
      description: 'Colores cálidos, intensos y oscuros.',
    },
    'winter-bright': {
      label: 'Invierno brillante',
      description: 'Colores fríos, puros y de alto contraste.',
    },
    'winter-deep': {
      label: 'Invierno profundo',
      description: 'Colores fríos, oscuros y elegantes.',
    },
  } as Record<ColorTone, { label: string; description: string }>,
  drapes: {
    coral: 'Coral',
    fuchsia: 'Fucsia',
    gold: 'Dorado',
    silver: 'Plateado',
    olive: 'Oliva',
    teal: 'Azul verdoso',
    peach: 'Durazno',
    terracotta: 'Terracota',
    'apple-green': 'Verde manzana',
    moss: 'Musgo',
    turquoise: 'Turquesa',
    petrol: 'Petróleo',
    lavender: 'Lavanda',
    violet: 'Violeta',
    'dusty-pink': 'Rosa empolvado',
    magenta: 'Magenta',
    'gray-blue': 'Azul grisáceo',
    'royal-blue': 'Azul rey',
    apricot: 'Melocotón',
    'bright-orange': 'Naranja vivo',
    'soft-green': 'Verde tierno',
    'bright-green': 'Verde vivo',
    vanilla: 'Vainilla',
    'bright-yellow': 'Amarillo vivo',
    'light-lilac': 'Lila claro',
    'gray-mauve': 'Malva gris',
    'pale-blue': 'Azul pálido',
    'smoke-blue': 'Azul humo',
    'pale-pink': 'Rosa pálido',
    'old-rose': 'Rosa viejo',
    camel: 'Camel',
    chocolate: 'Chocolate',
    sage: 'Salvia',
    'forest-green': 'Verde bosque',
    'soft-tile': 'Teja suave',
    'burnt-wine': 'Vino tostado',
    'bright-fuchsia': 'Fucsia vivo',
    'cool-wine': 'Vino frío',
    'electric-blue': 'Azul eléctrico',
    navy: 'Marino',
    emerald: 'Esmeralda',
    pine: 'Pino',
  },
  tryOn: {
    wearNow: 'Me pongo este',
    addMyPhoto: 'Poner mi foto',
    emptyMirror: 'Aquí vas tú',
    untried: 'Aún no te lo pruebas',
    triedOn: 'Así te queda',
    partialMirror: 'No todo se puede probar',
    needsClothesPhotos: 'Pruébate tu ropa con fotos',
    placeOf: (i: number, total: number) => `${i}\u00a0de\u00a0${total}`,
    notNow: 'Ahora no',
    undone: 'Uso deshecho',
    undo: 'Deshacer',
    done: (name: string) => (name ? 'Listo, ' + name + '.' : 'Listo.'),
    recorded: 'Uso registrado hoy',
    seeClothes: 'Ver prendas',
    seePhoto: 'Ver foto',
    tryHere: 'Probar en Espejo',
    showToday: 'Ver prendas en Hoy',
    backOutfit: 'Volver al outfit',
    compareWith: 'Comparar con',
    pickPhoto: 'Toca una foto para volver al Espejo.',
    missingPhotos: 'Solo puedes probarte las prendas con foto.',
    preparing: 'Preparando tu outfit…',
    lens: 'Mi foto',
    tapPiece: 'Toca una prenda para cambiarla',
    photoAlbum: 'Fotos del Espejo',
    previewAI: 'Vista aproximada · IA',
    details: 'Detalles de hoy',
    testChosen: 'Probar este outfit',
    seeMirror: 'Ver en el espejo',
    buildTitle: 'Arma tu outfit',
    more: 'Más opciones',
    memory: 'Recordar mis pruebas',
    memoryInfo:
      'Guarda hasta 20 pruebas en este iPhone para verlas sin reenviar fotos.',
    memoryPaused: 'Las pruebas nuevas se borran al salir del probador.',
    memoryReadFailed:
      'No se pudo leer la preferencia del probador. Vuelve a abrir Ajustes.',
    memoryWriteFailed: 'No se pudo cambiar la preferencia. Inténtalo de nuevo.',
    device: 'En tu iPhone',
    reuse: 'En tu iPhone · Sin gastar otra prueba',
    forget: 'Borrar mis pruebas',
    erased: 'Borramos las pruebas de este iPhone.',
    deletionFailed: 'No se pudo borrar. Inténtalo otra vez.',
    notKept: 'No se pudo guardar la imagen en el iPhone.',
    localOnly: 'Conéctate para generar otra prueba.',
    openSaved: 'Ver guardados',
    shortlist: 'Mis guardados',
    savedAt: 'Guardado en Mi estilo',
    newTrial: 'Revisar envío',
    pickSaved: 'Elige uno para ver las prendas y registrar su uso.',
    nextPhoto: (i: number, n: number) => `Revisar foto ${i} de ${n}`,
    albumTitle: 'Revisa tus fotos',
    albumHint: 'Toca una foto para ajustar los detalles.',
    albumMissing: 'Completa el tipo y el color',
    albumType: 'Categoría',
    albumColor: 'Color',
    outfits: 'Ver mis pruebas',
    closet: 'Clóset',
    swipe: 'Desliza sobre la ropa',
    previousOutfit: 'Outfit anterior',
    nextOutfit: 'Siguiente outfit',
    position: (i: number, total: number) =>
      total === 1 ? 'Tu outfit' : `Outfit ${i} de ${total}`,
    tryNext: 'Probar otro outfit',
    autoFrame: 'Centrar mi cuerpo',
    framing: 'Centrando tu foto…',
    undoFrame: 'Ver sin recorte',
    noBody: 'Conservamos tu foto sin recortar.',
    chooseClothes: 'Elegir prendas',
    swipeLooks: 'Desliza para comparar',
    swipeRows: 'Desliza cada fila',
    mix: 'Mezclar',
    compare: 'Comparar',
    favorite: '¿Cuál te gusta más?',
    addOption: 'Otra opción',
    removeOption: 'Quitar esta opción',
    option: (index: number) => `Opción ${index}`,
    review: (count: number) =>
      count > 1 ? `Probar ${count} con IA` : 'Probar con IA',
    localPreview: 'Vista previa',
    choosePart: 'Elige una prenda',
    clearPart: 'Quitar prenda',
    saveMissing: {
      top: 'Elige una prenda de arriba o un vestido.',
      bottom: 'Elige una prenda de abajo.',
      temporary: 'Solo puedes guardar prendas de tu clóset.',
    },
    compareMore: 'Cambia una prenda para comparar.',
    asBase: 'Usar como base',
    newBase: 'Foto base',
    pendingOption: 'En proceso…',
    sameMix: 'No encontré otra combinación.',
    retryOption: 'Revisar y reintentar',
    restore: 'Ver original',
    returnMirror: 'Volver',

    seeFirst: 'Ver el primero',
    startTitle: '¿Qué te pruebas hoy?',
    autoLook: 'Tenue te arma un outfit',
    changeMyPhoto: 'Cambiar mi foto',
    photoSaved:
      'Al continuar, Tenue guarda tu foto en este teléfono para la próxima prueba. Puedes borrarla en Ajustes. Solo se envía si lo confirmas.',
    autoNone:
      'Para armarte un look necesito fotos de una prenda de arriba y una de abajo, o de un vestido.',
    pickMine: 'Yo elijo mis prendas',
    lookName: (index: number) => `Opción ${index}`,
    slots: { top: 'Arriba', bottom: 'Abajo', shoes: 'Calzado', layer: 'Capa' },
    optional: 'opcional',
    chooseSlot: (part: string) => `Elegir ${part.toLowerCase()}`,
    tryLooks: (count: number) =>
      count === 1 ? 'Probar este look' : `Probar ${count} looks`,
    noneForSlot:
      'Aún no tienes prendas de esta parte con foto. Puedes fotografiar una.',
    continueLook: 'Cambiar prendas',
    currentBase: 'Base actual',
    usingResult: 'Seguimos desde el resultado que elegiste.',
    resetBase: 'Volver a mi foto original',
    compareHint:
      'Cada opción se prueba por separado. Después puedes seguir cambiando prendas sobre un resultado.',
    allCategories: 'Todas',
    cropCancel: 'Conservar foto',
    carousel: 'Carrusel',
    mirror: 'Espejo',
    previousLayer: 'Vista anterior',
    nextLayer: 'Vista siguiente',
    seeGenerated: 'Ver ejemplo con IA',
    generatedExample: 'Ejemplo con IA',
    seeExample: 'Ver ejemplo del probador',
    example: 'Ejemplo',
    original: 'Foto original',
    denim: 'Chamarra de mezclilla',
    blazer: 'Blazer negro',
    play: 'Ver animación',
    pause: 'Pausar',
    mirrorHint: 'Desliza sobre el torso o usa las flechas.',
    carouselHint: 'Toca una miniatura o desliza la foto.',
    title: 'Probador',
    cardHint: 'Mira cómo te queda',
    cardWhich: '¿Cuál te pones hoy?',
    cardQuestion: (first: string, second: string) => `¿${first} o ${second}?`,
    cardLabel: 'Abrir el probador',
    seeOnMe: 'Ver cómo me queda',
    welcomeAction: 'Probar con mi ropa',
    photoTitle: 'Tu foto',
    photoSay: 'Usa una foto tuya de cuerpo completo, con ropa y buena luz.',
    photoFrame: 'De pies a cabeza',
    choosePhoto: 'Elegir de mis fotos',
    photoPrivacy:
      'Solo para mayores de edad. Asegúrate de que no se vean otras personas ni datos privados. Elegir la foto no la envía.',
    usePhoto: 'Usar esta foto',
    changePhoto: 'Cambiar foto',
    personLabel: 'Tu foto',
    pickTitle: 'Elige hasta dos',
    pickCount: (count: number, max: number) => `${count} de ${max}`,
    noGarments:
      'Fotografía una prenda para probarla. Solo se usa en esta prueba; no se agrega a tu clóset.',
    addGarment: 'Otra',
    photographGarment: 'Fotografiar otra prenda',
    sessionGarment: (count: number) =>
      count > 1 ? `Prenda de prueba ${count}` : 'Prenda de prueba',
    selectGarment: (name: string) => `Probar ${name}`,
    pickFirst: 'Elige una prenda',
    tryOne: 'Probar esta',
    tryBoth: 'Probar las dos',
    confirmBody: (count: number, names: readonly string[], days: number) =>
      `Enviaremos ${count} fotos a ${names.join(' y ')} para crear la imagen con IA. ${
        days
          ? `Pueden conservarlas hasta ${days} ${days === 1 ? 'día' : 'días'}.`
          : 'Las borran después de responder.'
      }`,
    editPhotos: 'Editar',
    sessionPhoto:
      'Esta imagen se usa solo en esta sesión. Elegirla no la envía.',
    send: (looks: number) =>
      looks > 1 ? `Probarme ${looks} outfits` : 'Enviar y ver cómo me queda',
    simulatedTitle: 'Modo de prueba',
    simulatedBody:
      'Nada sale de este teléfono. Verás una simulación, no una imagen generada.',
    simulatedSend: 'Simular resultado',
    serverSimulatedBody:
      'Las fotos van al servidor de la app, que no las guarda ni las reenvía. Verás tu propia foto, no una imagen generada.',
    signInNeeded: 'Inicia sesión y después confirma el envío.',
    signInFailed: 'No se pudo iniciar sesión. Inténtalo de nuevo.',
    waitingSay: 'Preparando tu outfit',
    generating: 'Probando…',
    generatingHint: 'Cada opción puede tardar cerca de un minuto.',
    progress: (ready: number, total: number) => `${ready} de ${total} listas`,
    ready: 'Lista',
    cancel: 'Cancelar',
    errors: {
      'not-configured': 'El probador no está disponible en esta versión.',
      image:
        'No pudimos leer una de las fotos. Elige otra y vuelve a intentar.',
      quota:
        'Llegaste al límite de pruebas por ahora. Tu clóset sigue funcionando igual.',
      rejected: 'No se pudo generar una imagen con esta foto. Prueba con otra.',
      timeout: 'Tardó demasiado. Puedes intentar de nuevo.',
      network: 'No hay conexión. Revisa tu red y vuelve a intentar.',
      aborted: 'Prueba cancelada.',
      response: 'Llegó un resultado que no pudimos usar. Intenta de nuevo.',
      server: 'No pudimos generar la imagen. Intenta más tarde.',
      auth: 'Tu sesión terminó. Vuelve a iniciar sesión.',
      lost: 'La imagen se hizo, pero no llegó. Inténtalo de nuevo.',
    },
    approximate: 'Vista aproximada',
    simulated: 'Simulación',
    fitNote:
      'Compara color y estilo. El ajuste y la talla se ven con la prenda puesta.',
    myPhoto: 'Mi foto',
    another: 'Probar otra',
    sideBySide: 'Lado a lado',
    oneByOne: 'Una a una',
    holdOriginal: 'Mantén para comparar',
    wearThis: 'Combinar esta prenda',
    viewing: (name: string) => `Viendo: ${name}`,
    resultLabel: (name: string) => `Vista aproximada con ${name}`,
    simulatedLabel: (name: string) =>
      `Simulación: ${name} encima de tu foto, sin generar una imagen`,
  },
  onboarding: {
    welcomeTitle: 'Hola, soy Tenue.',
    welcome: 'Te ayudo a elegir qué ponerte con la ropa que ya tienes.',
    welcomeStart: 'Empezar',
    welcomePrivacy:
      'Tu clóset se guarda en tu dispositivo, sin cuenta ni respaldo en la nube.',
    welcomePrivacyTryOn:
      'Tu clóset se guarda en tu teléfono. Solo se envían las fotos que autorizas.',
    nameTitle: '¿Cómo te llamo?',
    nameLabel: 'Tu nombre, opcional',
    namePlaceholder: 'Tu nombre · opcional',
    nameHint: 'Lo verás en Hoy, junto a la fecha.',
    themeSay: (name: string) =>
      name ? `¿Qué color me queda, ${name}?` : '¿Qué color me queda?',
    themeTitle: 'Elige un tema',
    routineTitle: '¿Cómo es tu semana?',
    routineHint: 'Elige tus actividades y me visto para cada una.',
    routineNext: 'Así es mi semana',
    routineContinue: 'Continuar',
    colorsTitle: 'Tus colores',
    startWith: (name: string) =>
      name ? `¿Con qué ropa empezamos, ${name}?` : '¿Con qué ropa empezamos?',
    ownClothes: 'Con mi ropa',
    ownClothesHint: 'Agrega tu primera prenda.',
    demoClothes: 'Con el clóset de ejemplo',
    demoClothesHint: (count: number) => `${count} prendas que puedes quitar.`,
    editSay: 'Tu ropa y tus outfits siguen en su lugar.',
    done: '¡Listo!',
    closeLabel: 'Cerrar personalización',
    stepLabel: (step: number, total: number) => `Paso ${step} de ${total}`,
    later: 'Lo hago después',
    next: ['Seguimos', 'Este me gusta', 'Ahora los colores', 'Seguimos'],
  },
};

export type Copy = typeof es;
