# Fábrica de software de Tenue

El director elige qué resultado merece la siguiente inversión. El agente principal organiza el trabajo, integra los cambios y presenta una única entrega. Los agentes se convocan por iteración y terminan al entregar su parte. La continuidad entre sesiones queda en el [tablero](README.md), las pruebas y el registro de decisiones.

## Equipo de la primera entrega

| Responsabilidad | Encargo y límites | Entrega revisable |
|---|---|---|
| Dirección de producto · Rafael | Priorizar el problema, evaluar el recorrido y decidir cuándo abrir una beta o asumir gastos. | Decisión y cambio solicitado en el tablero. |
| Integración y marca · agente principal | Definir la tarea, conservar el lenguaje visual de Tenue, integrar en Mi clóset y revisar el resultado completo. Coordina los archivos compartidos. | Demostración privada, resultado de las comprobaciones y pendientes. |
| Experiencia de compra y reventa · agente de diseño | Ficha, comparación de medidas y prueba de valor. Revisa como contraparte la venta preparada por móvil. | Experiencia comprensible con y sin medidas y [guion de observación](prueba.md). |
| Móvil y privacidad · agente de captura | Permisos, imágenes temporales, cancelación y borrador de venta. Revisa qué archivos pueden eliminarse con seguridad. | Flujo reversible y datos que pueden aparecer en la vista previa. |
| Recomendaciones y operación · agente de dominio | Comparación con el clóset, exclusiones y alternativas válidas. Documentar qué implica operar un pedido. | Casos límite reproducibles y [operación propuesta](operacion.md). |

En la fase de pedidos, separar operación y pagos del motor de recomendaciones. Antes de una beta, asignar a alguien que no haya implementado el recorrido la revisión en dispositivo. La persona responsable de soporte real debe estar identificada antes del piloto.

## Responsabilidades de revisión

| Revisión | Comprobación concreta |
|---|---|
| UX, con criterio independiente de quien implementó | Empezar desde la necesidad; completar ambas entradas sin explicación; buscar precargas ocultas, salida, cancelación, error y vacío. |
| Arte y referencias | Comparar con la marca de Tenue y las referencias identificadas; explicar qué se conserva y qué se adapta, sin copiar una interfaz ajena. |
| Copy | Justificar cada botón y texto por la decisión que ayuda a tomar; revisar procedencia, simulación, privacidad y términos de guardado. |
| Integración, agente principal | Reproducir los hallazgos sobre la versión entregada y revisar el conjunto. Separar controles de prueba de acciones del producto. |

Estos son roles, no autorización permanente para convocar agentes. Si no hay revisión independiente disponible, declarar ese límite; la autorrevisión no se presenta como independencia. El [contrato común](../design-review.md) evita repetir listas y establece la evidencia en el mismo canal de revisión.

## Cómo se organiza cada iteración

1. **Una decisión.** Elegir una fila del tablero. Escribir una historia de cliente, el caso que podría refutarla y lo que queda fuera. Acordar qué verá dirección al terminar.
2. **Trabajo paralelo.** El agente principal reparte archivos, ejemplos y casos límite. Un responsable por archivo. Diseño define estados y texto, móvil integra la interacción y dominio se ocupa de las reglas y sus pruebas. Todo cambio a fotos, persistencia o servicios se revisa antes de conectar las partes.
3. **Revisión cruzada.** Rotar revisores. Diseño intenta completar la tarea sin explicación, móvil revisa cancelación y privacidad, dominio busca contraejemplos. El principal reproduce los hallazgos y comprueba el resultado integrado. Un informe de un agente por sí solo no cierra una prueba.
4. **Entrega privada.** Presentar una demostración, una decisión recomendada y evidencia separada por plataforma. Marcar cada parte como disponible, simulada, pendiente o bloqueada. No mezclar una exportación con una prueba en teléfono.
5. **Decisión.** Registrar la respuesta de dirección y el primer trabajo de la próxima entrega. Una revisión local no publica nada. Para publicar una versión, contactar participantes, pagar servicios o mover dinero hace falta el alcance correspondiente.

## Próxima asignación

| Responsable | Trabajo listo para tomar | Criterio de revisión |
|---|---|---|
| Calidad móvil | En iPhone, probar selección y cancelación, permisos denegados, cierre durante la selección, volver a abrir y comparar con un clóset pequeño. | Ni fotos residuales accesibles en el flujo ni cambios a prendas, historial o guardados. Verificar foco, teclado, texto grande y VoiceOver. |
| Diseño e investigación | Observar una compra en tienda y una con captura. Pedir una decisión antes y después con el mismo conjunto. | La persona identifica algo que cambió o confirmó su decisión. Registrar también las veces que Tenue estorba. |
| Dominio y tallas | Preparar casos de dos modelos de la misma marca, misma etiqueta entre marcas, medidas de cuerpo frente a prenda, corte amplio, medidas faltantes y unidades distintas. | Solo comparar recorridos de medición equivalentes. Mostrar referencia, fuente y diferencia. Ante ambigüedad, indicar qué pedir a la tienda. |
| Integración de producto | Proponer un recorrido de talla con una referencia elegida de manera voluntaria. Mantener la comparación utilizable sin datos de talla. | Dirección puede reproducir un caso útil y otro donde Tenue se abstiene. No hay deducción de estatura a partir de selfies. |

## Lista de salida

- La [visión](../vision.md) y la [guía de diseño](../diseno-personalizacion.md) orientan el contenido. Hay una acción principal, una salida clara y el mismo trato visual para reutilizar. Diferenciar dibujo, foto, muestra y prenda propia.
- Probar un clóset vacío y otro pequeño, exclusiones, cancelación, error y reintento. Revisar Niebla, Medianoche, pantalla estrecha, inglés, texto grande y lector de pantalla según el alcance.
- Ejecutar tipos, lint, formato, pruebas y la [matriz de comprobaciones](../../CONTRIBUTING.md). Adjuntar evidencia reproducible sin datos privados. Identificar fallos del entorno y pruebas pendientes.
- Revisar que ninguna vista de ejemplo escriba en el clóset o pueda iniciar una transacción. Documentar costos y reversión si en otra etapa se propone un servicio.
- Entregar el resultado, el riesgo principal, el enlace para revisarlo y la siguiente decisión. Si hay riesgo de pérdida de datos, exposición, cobro doble o una afirmación de ajuste engañosa, corregirlo antes de ampliar la prueba.
