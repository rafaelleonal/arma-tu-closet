// A step names the visible state BEFORE the recorded click. Multiple frames
// can share a caption so people can read while the interface moves.
const steps = [];
function chapter(label, heading, caption, ...shots) {
  for (const [screen, next, seconds] of shots)
    steps.push({ label, heading, caption, screen, next, seconds });
}
const store = '01   /   Tienda física';
const save = '02   /   Para después';
const link = '03   /   Tienda en línea';
const crop = '04   /   Sin foto en el enlace';

chapter(
  store,
  '¿Me llevo esta chamarra?',
  'La ves en la tienda y quieres probarla con la ropa que ya tienes.',
  ['tienda', 'abrir', 2.8],
  ['inicio', 'comprar', 2.3],
);
chapter(
  store,
  'Una sola prenda',
  'Encuadra la chamarra y revisa la foto antes de usarla. La cámara es simulada.',
  ['camara', 'disparar', 2.2],
  ['foto', 'usarFoto', 1.9],
);
chapter(
  store,
  'Elige tu ropa',
  'Los dos outfits y sus fotos ya están en el clóset de ejemplo.',
  ['outfits', 'escogerJeans', 2.3],
  ['outfits', 'probar', 1.6],
);
chapter(
  store,
  'Con y sin chamarra',
  'La misma persona y el mismo outfit. Las dos imágenes están precargadas.',
  ['espejo', 'sin', 2.2],
  ['espejo', 'con', 1.9],
  ['espejo', 'guardar', 1.6],
);
chapter(
  save,
  'Vuelve a tu idea',
  'Solo se guarda en esta sesión. Puedes recuperarla desde tu clóset.',
  ['fin', 'terminar', 2.3],
  ['inicio', 'recuperar', 2.2],
);
chapter(
  save,
  '¿Y si cambio de opinión?',
  'Descartar esta prueba debe conservar lo que ya habías guardado.',
  ['espejo', 'sin', 1.2],
  ['espejo', 'pasar', 2.2],
  ['fin', 'terminar', 1.7],
);
chapter(
  save,
  'Tú eliges cuándo borrarla',
  'La idea se conservó. Ahora usa «Quitar» para eliminarla de «Para después».',
  ['inicio', 'quitar', 3],
  ['inicio', 'online', 1.7],
);
chapter(
  link,
  'De la tienda a Tenue',
  'En la ficha de la chamarra, toca «Compartir» y elige Tenue. Aquí se simula ese menú.',
  ['web', 'compartir', 2.5],
  ['compartir', 'tenue', 2.3],
  ['enlace', 'usarEnlace', 1.9],
);
chapter(
  link,
  'La misma chamarra',
  'Esta vez la pruebas con un vestido. Toca la prenda de la tienda para ver su ficha.',
  ['outfits', 'probar', 1.8],
  ['espejo', 'verFicha', 2.6],
  ['datos', 'medidas', 1.7],
);
chapter(
  link,
  '¿Me queda la M?',
  'Compara las medidas en plano con una chamarra tuya que te quede bien.',
  ['medidas', 'comparar', 2.4],
  ['comparar', { field: 'ancho', value: '52' }, 1.4],
  ['comparar', { field: 'largo', value: '63' }, 1.2],
);
chapter(
  link,
  '2 cm más ancha',
  'También es 1 cm más corta. Es una referencia para decidir, sin garantía de ajuste.',
  ['comparar', 'listo', 2.2],
  ['medidas', 'volver', 3.2],
);
chapter(
  link,
  'De vuelta a la tienda',
  'Al salir se borran las medidas. Puedes volver a la ficha sin hacer una compra.',
  ['datos', 'volver', 1.2],
  ['espejo', 'volverWeb', 2.1],
  ['web', 'compartir', 1.5],
);
chapter(
  crop,
  'Si falta la imagen',
  'Probamos un enlace sin foto. Tenue te propone volver a la tienda y hacer una captura.',
  ['compartir', 'tenue', 1.3],
  ['enlace', 'sinImagen', 1.9],
  ['enlaceSolo', 'regresarCaptura', 2.6],
);
chapter(
  crop,
  'Solo la chamarra',
  'Comparte la captura y confirma el recorte. El resto de la pantalla queda fuera del ejemplo.',
  ['web', 'pantallazo', 1.6],
  ['captura', 'mandarCaptura', 1.9],
  ['compartir', 'tenue', 1.4],
  ['recorte', 'usarRecorte', 2.6],
);
chapter(
  crop,
  'Sin inventar datos',
  'Con una captura puedes probar el look. La ficha no ofrece medidas que desconoce.',
  ['outfits', 'probar', 1.9],
  ['espejo', 'verFicha', 1.9],
  ['datos', 'volverEspejo', 2.6],
);
chapter(
  crop,
  'Tú decides',
  'Puedes dejarla pasar y regresar a la tienda. Tu ropa sigue igual.',
  ['espejo', 'pasar', 2],
  ['fin', 'terminar', 2],
  ['web', null, 2.4],
);
export { steps };
