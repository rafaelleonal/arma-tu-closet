# ADR-013 — Estilista con IA sobre la ropa propia

- Fecha: 14/11/2026.
- Estado: aceptada para evaluación en desarrollo.
- Alcance: contrato, cliente, proxy local y validación del estilista. La interfaz llega en una entrega aparte.
- Amplía [ADR-008](0008-eleccion-opcional-con-ia.md).

## Contexto

El recomendador local ([ADR-003](0003-recomendador-local.md)) combina prendas por etiquetas fijas, y la elección con IA de ADR-008 solo ordena conjuntos que las reglas ya armaron. Una petición en palabras propias («old money», «rockstar», «con mi camiseta de banda») no cabe en esas etiquetas. Además, la persona quiere saber qué prendas suyas ya sostienen ese look y qué pieza le falta.

## Decisión

- **La IA compone, el cliente valida.** El modelo ya no elige un índice entre conjuntos hechos: propone hasta tres looks como listas de índices de las prendas enviadas, hasta ocho prendas clave y un resumen. `resolveStylistProposal` (`src/domain/stylist.ts`) descarta índices fuera de rango, prendas no elegibles, looks sin base válida (`isValidOutfit`), looks sin la prenda fija y duplicados. Cada look se convierte en un `Outfit` con `composeOutfit`, con el mismo id, puntuación, motivos y advertencias que daría la regla local, así que guardar y registrar uso no cambian.
- **Qué se envía.** El texto del look (hasta 60 caracteres), el idioma, la ocasión, la temperatura, la lluvia y, por prenda, categoría, nombre, colores, estilos, abrigo, lluvia, si encaja con la ocasión y, si existen, tipo, estampado y corte. Solo viajan prendas actuales, disponibles y sin colores excluidos (`isItemEligible`), como mucho 80, recortadas por turnos entre categorías empezando por calzado y base, y siempre con la prenda fija. El nombre es texto que escribe la persona: el modelo lo recibe como dato, nunca como instrucción. No viajan fotos, URIs, identificadores, ciudad ni historial de uso.
- **Ninguna foto de la persona.** [ADR-010](0010-colorimetria-en-el-dispositivo.md) queda intacto; el tono de la colorimetría tampoco se envía.
- **Lo que falta va aparte.** `missing` describe hasta tres piezas genéricas que no están en el clóset, separadas del inventario, sin marcas, tiendas ni enlaces de compra. Nunca se convierten en prendas.
- **Sin tendencias.** Las instrucciones prohíben afirmar que algo está de moda ahora: el modelo no conoce la actualidad. Tampoco infiere género, cuerpo, edad ni rasgos de la persona.
- **Solo loopback en desarrollo.** `POST /api/stylist` vive en el proxy local con las protecciones de Host y Origen, cuerpo de 32 KiB, concurrencia y cuotas compartidas con el análisis y la elección, 45 s para el proveedor y 50 s en el cliente. El proxy valida entrada y salida con el contrato y responde 502 si algún índice sale de la lista.
- **Proveedor.** OpenRouter con `anthropic/claude-opus-5.5` por defecto (`OPENROUTER_STYLIST_MODEL`), salida estructurada estricta y `data_collection: 'deny'`.

## Alternativas

| Alternativa | Motivo de descarte |
|---|---|
| Enviar fotos de las prendas | Unos 0.012 USD por foto con Opus antes de la salida, según la [estimación del backend](../backend-publico.md#costo-de-ia), multiplicado por decenas de prendas en cada consulta. Además, las fotos pueden mostrar a la persona o su casa. Nombre y atributos bastan para combinar. |
| Una lista fija de estilos en lugar de texto libre | Ya existe con `styleIds` y no cubre lo que la persona pide con sus palabras. |
| Que el modelo describa prendas libres | No se pueden comprobar contra el clóset ni guardar como conjunto, y mezclaría lo que falta con lo que existe. Los índices permiten validar todo en el cliente. |

## Consecuencias

- El estilista funciona con nombres poco descriptivos, pero sale mejor cuando la persona rellena tipo, estampado y corte.
- Un look descartado se pierde en silencio; la interfaz recibe solo los válidos y puede quedarse sin ninguno.
- Costo, latencia y calidad con el proveedor real **no se han medido**: las pruebas usan proveedores simulados ([tests/stylist.test.ts](../../tests/stylist.test.ts)).
- `/health` todavía no informa si el estilista está configurado; la app lo sabe por el 503.

## Revisar

Revisar cuando haya consultas reales: proporción de looks descartados, si la persona usa los looks propuestos, el tiempo de respuesta y el costo por consulta. Un despliegue público necesita antes autenticación y límites por persona ([ADR-011](0011-backend-publico-con-cuentas-opcionales.md)). Código: [`src/ai/stylistContract.ts`](../../src/ai/stylistContract.ts), [`src/ai/stylist.ts`](../../src/ai/stylist.ts), [`src/domain/stylist.ts`](../../src/domain/stylist.ts), [`server/stylist.ts`](../../server/stylist.ts).
