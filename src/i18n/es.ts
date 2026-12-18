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
    title: '¿Qué tienes planeado?',
    everyday: 'Día a día',
    seeAll: 'Ver todos los planes',
    seeLess: 'Ver solo mis planes',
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
    all: 'Todo',
    edit: (name: string) => `Editar ${name}`,
    emptyCategory: 'No tienes prendas en esta categoría.',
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
      'Tu ropa y tus fotos se guardan solo en este dispositivo, sin copia en la nube. Si borras la app, se pierden.',
    dataPrivacyAnalysis:
      'Solo Analizar foto envía la foto de una prenda a OpenAI.',
    forgetTryOnPhoto: 'Borrar mi foto del probador',
    tryOnPhotoDeleted: 'Borramos tu foto del probador de este teléfono.',
    dataPrivacyAnalysisCloud:
      'Solo Analizar foto envía la foto de una prenda, a OpenRouter y a un modelo Claude de Anthropic, que no la conservan.',
    dataPrivacyStylist:
      'El estilista envía a la IA nombres y detalles de prendas, sin fotos.',
    dataCounts: (own: number, worn: number) =>
      `${own} ${own === 1 ? 'prenda propia' : 'prendas propias'} · ${worn} ${worn === 1 ? 'uso registrado' : 'usos registrados'}`,
    weatherCredit: 'Clima automático: datos de Open-Meteo',
    dataPrivacyTryOn:
      'El probador envía tu foto y la de la prenda solo cuando lo confirmas, con una sesión de Apple.',
    accountTitle: 'Cuenta',
    accountSignedIn:
      'Sesión iniciada con Apple. Solo la usa el probador para enviar tus fotos.',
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
    chooseCity: 'Elige una ciudad para el clima automático.',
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
    reviewed: 'Revisada',
    reviewPhoto: 'Confirmar esta prenda',
    removeFromBatch: 'Quitar',
    name: 'Nombre · opcional',
    suggested: 'Datos sugeridos. Corrige lo que haga falta antes de guardar.',
    reviewRemaining: (count: number) =>
      `Falta revisar ${count} ${count === 1 ? 'foto' : 'fotos'}.`,
    analyzePhotos: (count: number) =>
      count === 1 ? 'Analizar foto' : `Analizar ${count} fotos`,
    analysisPrivacy: (count: number) =>
      count === 1
        ? 'Al analizar, esta foto se envía a OpenAI para sugerir la prenda y sus colores.'
        : `Al analizar, las ${count} fotos pendientes se envían a OpenAI para sugerir cada prenda y sus colores.`,
    analysisPrivacyCloud: (count: number) =>
      `Al analizar, ${count === 1 ? 'esta foto va' : `las ${count} fotos pendientes van`} a OpenRouter, que usa un modelo Claude de Anthropic para sugerir la prenda y sus colores. No se conservan después de responder. Usa fotos de la prenda sola, sin personas. Te pedimos iniciar sesión con Apple.`,
    saveBatch: (count: number) =>
      count === 1 ? 'Guardar en el clóset' : `Guardar ${count} prendas`,
    batchSaved: (count: number) => `${count} prendas guardadas en tu clóset.`,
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
      'Se enviará esta foto a OpenAI para proponer nombre, categoría, colores, tipo, estampado y corte.',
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
    waitingPart: (name: string) => `Probándote ${name.toLowerCase()}…`,
    waitingSteps: [
      'Acomodando los detalles…',
      'Ajustando la luz del espejo…',
      'Un último vistazo…',
    ],
    seeFirst: 'Ver el primero',
    startTitle: '¿Qué te pruebas hoy?',
    autoLook: 'Tenue te arma un outfit',
    changeMyPhoto: 'Cambiar mi foto',
    photoSaved:
      'Tu foto se guarda solo en este teléfono. Puedes borrarla en Ajustes.',
    autoNone:
      'Para armarte un look necesito fotos de una prenda de arriba y una de abajo, o de un vestido.',
    pickMine: 'Yo elijo mis prendas',
    lookName: (index: number) => `Look ${index}`,
    addLook: 'Agregar otro look',
    slots: { top: 'Arriba', bottom: 'Abajo', shoes: 'Calzado', layer: 'Capa' },
    optional: 'opcional',
    included: 'Incluida',
    chooseSlot: (part: string) => `Elegir ${part.toLowerCase()}`,
    tryLooks: (count: number) =>
      count === 1 ? 'Probar este look' : `Probar ${count} looks`,
    noneForSlot:
      'Aún no tienes prendas de esta parte con foto. Puedes fotografiar una.',
    continueLook: 'Cambiar otra prenda sobre esta',
    currentBase: 'Base actual',
    usingResult: 'Seguimos desde el resultado que elegiste.',
    resetBase: 'Volver a mi foto original',
    compareHint:
      'Cada opción se prueba por separado. Después puedes seguir cambiando prendas sobre un resultado.',
    allCategories: 'Todas',
    cropPhoto: 'Ajustar encuadre',
    cropHint:
      'Acerca y mueve la foto para dejar fuera el marco. Conserva el cuerpo completo.',
    cropApply: 'Usar este encuadre',
    cropCancel: 'Conservar foto',
    cropReset: 'Restablecer',
    zoomIn: 'Acercar',
    zoomOut: 'Alejar',
    moveLeft: 'Mover encuadre a la izquierda',
    moveRight: 'Mover encuadre a la derecha',
    moveUp: 'Mover encuadre hacia arriba',
    moveDown: 'Mover encuadre hacia abajo',
    cropFailed: 'No pudimos recortar la foto. Conservamos la anterior.',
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
    photoSay: 'Busca buena luz y procura que se vea todo tu cuerpo.',
    photoFrame: 'De pies a cabeza',
    choosePhoto: 'Elegir de mis fotos',
    photoPrivacy:
      'Tu foto se queda en este teléfono hasta que tú la envíes. Usa una en la que solo aparezcas tú.',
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
    confirmTitle: (count: number) => `¿Enviamos estas ${count} fotos?`,
    confirmBody: (processors: readonly string[], days: number) =>
      `Para crear la imagen, van a ${processors.join(' y ')}, servicios de inteligencia artificial. ${
        days
          ? `Pueden conservarlas hasta ${days} días.`
          : 'No las conservan después de responder.'
      } Tu clóset sigue solo en este teléfono, y estas fotos se borran de aquí al cerrar el probador.`,
    send: 'Enviar y probar',
    notNow: 'Ahora no',
    simulatedTitle: 'Modo de prueba',
    simulatedBody:
      'Nada sale de este teléfono. Verás una simulación, no una imagen generada.',
    simulatedSend: 'Simular resultado',
    serverSimulatedBody:
      'Las fotos van al servidor de la app, que no las guarda ni las reenvía. Verás tu propia foto, no una imagen generada.',
    signInNeeded: 'Para generar la imagen necesitas iniciar sesión.',
    signInFailed: 'No se pudo iniciar sesión. Inténtalo de nuevo.',
    waitingSay: 'Estoy preparando la prueba…',
    generating: 'Probando…',
    generatingHint: 'Puede tardar cerca de un minuto.',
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
    holdOriginal: 'Mantén para ver la original',
    wearThis: 'Combinar esta prenda',
    viewing: (name: string) => `Viendo: ${name}`,
    resultLabel: (name: string) => `Vista aproximada con ${name}`,
    simulatedLabel: (name: string) =>
      `Simulación: ${name} encima de tu foto, sin generar una imagen`,
  },
  onboarding: {
    welcomeTitle: 'Qué bueno que llegaste.',
    welcome:
      'Soy Tenue. Te ayudo a decidir qué ponerte con la ropa que ya tienes.',
    welcomeSoon: '(Y pronto, mucho más. Palabra de fantasma.)',
    welcomeStart: 'Empezar',
    welcomePrivacy: 'Sin cuenta. Tus datos se quedan en tu teléfono.',
    welcomePrivacyTryOn:
      'Tu clóset no necesita cuenta. Tus fotos solo salen si las envías desde el probador.',
    nameSay: 'Antes de abrir tu clóset, conozcámonos.',
    nameTitle: '¿Cómo te llamo?',
    nameLabel: 'Tu nombre, opcional',
    namePlaceholder: 'Tu nombre · opcional',
    nameHint: 'Lo verás en Hoy, junto a la fecha.',
    themeSay: (name: string) =>
      name
        ? `Mucho gusto, ${name}. Ahora elige cómo me veo.`
        : 'Mucho gusto. Ahora elige cómo me veo.',
    themeTitle: 'Elige un tema',
    themeHint: 'Puedes cambiarlo cuando quieras en Ajustes.',
    routineSay: 'Quiero conocer un poquito tu rutina.',
    routineTitle: '¿Qué haces en una semana normal?',
    routineHint: 'Elige todas las que quieras.',
    routineNext: 'Así es mi semana',
    routineContinue: 'Continuar',
    colorsSay: 'Ya casi. ¿Qué colores te gustan?',
    colorsTitle: 'Tus colores',
    startSay: (name: string) =>
      name ? `Listo, ${name}. Último paso.` : 'Listo. Último paso.',
    startWith: '¿Con qué ropa empezamos?',
    ownClothes: 'Con mi ropa',
    ownClothesBadge: 'Recomendado',
    ownClothesHint:
      'Tu clóset con superpoderes: le tomas foto a tus prendas y yo las combino. Con dos ya hay outfit.',
    ownClothesGo: 'Que empiece la magia →',
    demoClothes: 'Con el clóset de ejemplo',
    demoClothesHint:
      'Pruebas la app con ropa de muestra y la quitas cuando quieras.',
    editSay: 'Todo quedó guardado. Tu ropa sigue en su lugar.',
    done: '¡Listo!',
    closeLabel: 'Cerrar personalización',
    stepLabel: (step: number, total: number) => `Paso ${step} de ${total}`,
    later: 'Lo hago después',
    next: ['Seguimos', 'Este me gusta', 'Ahora los colores', 'Seguimos'],
  },
};

export type Copy = typeof es;
