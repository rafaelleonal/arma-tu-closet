export const listing = {
  collapse: 'Ocultar comparación',
  example: 'Publicación de ejemplo',
  shortTitle: 'Chamarra',
  amount: '$420 MXN',
  title: 'Chamarra de mezclilla',
  photo: 'Chamarra de mezclilla azul de ejemplo',
  details: 'Talla M',
  condition: 'Puños desgastados. Incluye botón de repuesto.',
  measurements: 'Medidas en plano',
  width: (cm: number) => `${cm} cm de axila a axila`,
  length: (cm: number) => `${cm} cm de largo`,
  price: '$350 MXN + $70 MXN de envío',
  total: 'Total $420 MXN',
  compare: 'Ver con mi ropa',
  expand: 'Comparar medidas',
  heading: 'Compárala con tu chamarra',
  hint: 'Mide una chamarra que te quede bien. Extiéndela sin estirarla.',
  widthLabel: 'Ancho de axila a axila (cm)',
  lengthLabel: 'Largo desde el hombro (cm)',
  invalid: 'Escribe una medida mayor que 0 y hasta 200 cm.',
  difference: (axis: 'width' | 'length', differenceCm: number): string => {
    const value = Math.round(Math.abs(differenceCm) * 100) / 100;
    if (value === 0)
      return axis === 'width'
        ? 'La de ejemplo tiene el mismo ancho.'
        : 'La de ejemplo tiene el mismo largo.';
    const direction =
      axis === 'width'
        ? differenceCm > 0
          ? 'más ancha'
          : 'más estrecha'
        : differenceCm > 0
          ? 'más larga'
          : 'más corta';
    return `La de ejemplo es ${value} cm ${direction}.`;
  },
  privacy: 'Estas medidas se borran al cerrar. No garantizan talla ni ajuste.',
  simulation: 'Ejemplo · No está en venta.',
};
