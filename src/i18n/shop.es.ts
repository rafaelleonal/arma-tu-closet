export const shop = {
  pieces: {
    top: 'Playera',
    bottom: 'Pantalón',
    'one-piece': 'Vestido',
    shoes: 'Zapatos',
    layer: 'Chamarra',
    accessory: 'Bolsa',
  },
  moreColors: 'Más de un color',
  other: 'Otra prenda',
  check: 'Editar prenda',
  usePhoto: 'Cambiar foto',
  piece: 'Prenda de tienda',
  what: '¿Qué prenda es?',
  whichColor: '¿De qué color es?',
  read: 'Preparando la prenda…',
  reference:
    'No pude separar la prenda y no te la puedo poner. Prueba con una foto donde salga completa, con una sola persona o sin nadie.',
  worn: 'Veo varias prendas en la foto.',
  price: 'Precio',
  addPrice: 'Agregar precio',
  priceDone: 'Listo',
  priceInvalid: 'Escribe solo el precio, por ejemplo 1,299.',
  sizes: 'Mis tallas',
  data: {
    clear: { sizes: 'Borrar mis tallas', ideas: 'Borrar mis ideas de compra' },
    confirm: {
      sizes: (count?: number) =>
        `${count === 1 ? 'Se borra 1 talla guardada' : count === undefined ? 'Se borran todas tus tallas guardadas' : `Se borran ${count} tallas guardadas`}. No se puede deshacer.`,
      ideas: (count?: number) =>
        `${count === 1 ? 'Se borra 1 idea con sus fotos' : count === undefined ? 'Se borran todas tus ideas con sus fotos' : `Se borran ${count} ideas con sus fotos`}. No se puede deshacer.`,
    },
    done: {
      sizes: 'Se borraron tus tallas.',
      ideas: 'Se borraron tus ideas y sus fotos.',
    },
  },
  save: 'Guardar idea',
  saveChanges: 'Guardar cambios',
  saving: 'Guardando…',
  keeps: 'La idea y su foto se guardan solo en este dispositivo.',
  saveErrors: {
    storage: 'No se pudo guardar la idea. Inténtalo otra vez.',
    limit: 'Ya tienes 30 ideas. Quita una para guardar esta.',
    'invalid-data':
      'No se pudieron abrir tus ideas, así que esta no se guardó. No se borró ninguna.',
  },
  tried: 'Me la probé en tienda',
  adjust: 'Editar',
  privacy:
    'El recorte y la lectura se hacen aquí. Solo se envían fotos si confirmas la prueba en el Espejo.',
  look: 'Tu combinación',
  another: 'Cambiar',
  titleCase: (part: string, color: string) => part + ' · ' + color,
};
