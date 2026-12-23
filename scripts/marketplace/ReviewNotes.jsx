import React from 'react';
const phases = [
  [
    '01',
    'Comparar en tienda',
    'En revisión',
    'Foto, captura o selección manual. La persona elige categoría y colores. Queremos saber si identifica una combinación útil o descubre que ya tiene una alternativa.',
  ],
  [
    '02',
    'Tallas y marcas',
    'En pausa',
    'Validar el flujo en iPhone y comparar una prenda conocida con la guía del modelo exacto. Si faltan medidas comparables, explicar qué dato falta.',
  ],
  [
    '03',
    'Segunda mano',
    'Simulación disponible',
    'Hay una ficha y un borrador privados. Antes de construir un catálogo, observar a cinco personas por lado y buscar dos posibles coincidencias de prenda, talla, zona y precio.',
  ],
  [
    '04',
    'Pedido y entrega',
    'Pendiente',
    'Probar con dinero ficticio la reserva de una pieza única, un pago repetido, cancelación, entrega, reembolso y soporte.',
  ],
  [
    '05',
    'Piloto cerrado',
    'Requiere autorización',
    'Acordar alcance, costos, protección de datos, moderación y responsables de operación antes de aceptar operaciones reales.',
  ],
];

export function ReviewNotes() {
  return (
    <details className="notes" lang="es">
      <summary>Plan de entregas</summary>
      <div className="phases">
        {phases.map(([n, name, state, description]) => (
          <div key={n}>
            <strong>
              {n} · {name}
            </strong>
            <small>{state}</small>
            <p>{description}</p>
          </div>
        ))}
      </div>
    </details>
  );
}
