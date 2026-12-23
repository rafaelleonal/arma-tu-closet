# Revisión de diseño

Este contrato se aplica a cambios de interfaz; la profundidad depende del alcance de [CONTRIBUTING](../CONTRIBUTING.md). No exige reconstruir toda la app por un ajuste de texto. La [definición de terminado](definition-of-done.md) determina cómo declarar el resultado.

## Antes de construir

Describir la necesidad de la persona, el punto de entrada y la decisión final. Identificar la versión a revisar, datos precargados, comportamiento simulado y lo que queda fuera. En 01 E, la fuente aprobada es `scripts/marketplace/approved.html`; la aprobación de Rafael del 22/12/2026 conserva la UI de tienda física y online, captura, espejo y salida, sin publicación ni implementación nativa.

### Antes de la primera implementación

Empezar un paso antes de abrir la app. Identificar qué quiere resolver la persona, qué tiene a la mano y la acción que ya haría en su teléfono. Para cada dato, señalar su origen concreto, cuándo cambia la decisión y qué pasa si falta. Reutilizar con permiso lo disponible y eliminar peticiones que solo facilitan la programación. Probar un caso sin datos preparados y uno donde la persona decida omitir el paso.

Para la tienda, una captura puede presentar tres tallas sin que la persona haya elegido ninguna. La cámara puede mostrar solo la prenda. El clóset ya conoce su nombre. Ninguno de estos hechos dice que la persona se la haya probado. Si para atravesar la maqueta hay que inventar una ficha, la entrada requiere otra iteración.

### Cómo demostrar que ahorra trabajo

Comparar la versión previa y la propuesta desde el mismo punto de partida, con la misma tarea y los mismos datos. Registrar toques hasta el primer resultado útil, texto escrito, datos repetidos y acciones necesarias para corregir un error. Distinguir el selector del sistema de los pasos propios de Tenue. Documentar si se trasladó trabajo al inicio, al final o a la recuperación.

Recorrer tres variantes antes de dar una recomendación. Con datos suficientes se llega directo al resultado reversible. Si falta uno, se pide únicamente ese dato. Si la propuesta resulta equivocada, la persona puede corregirla o cancelar sin reconstruir lo demás. Verificar las decisiones que sí necesitan intervención, como recordar un ajuste o enviar una foto. Probar con personas si el resultado se entiende y comprobar tiempo, aciertos y correcciones en dispositivo antes de declarar que la alternativa es óptima.

## Qué revisar

| Criterio | Evidencia observable |
|---|---|
| Origen de los datos | La revisión demuestra cómo conseguir cada dato desde la situación anterior y por qué pedirlo. Se puede distinguir lo que la app ya sabe, lo que propone y lo que confirma la persona. |
| Recorrido desde la necesidad | La tarea se completa desde cada entrada acordada hasta una salida concreta, sin saltar pantallas difíciles. |
| Estados y datos | Se identifican las precargas; se recorren cancelar, volver, error/reintento, vacío y fin cuando correspondan. Un estado ausente queda pendiente. |
| Acciones y texto | Cada botón tiene una consecuencia comprensible y cada texto ayuda a decidir, orientarse o evitar un error; retirar repeticiones. |
| Marca y referencias | Comparar con la visión y guía de Tenue y señalar qué se adopta de una referencia y por qué. |
| Producto y prueba | Controles de tema, escenario o datos de QA se separan de las acciones de la persona. Etiquetar las simulaciones donde puedan confundirse. |
| Interacción | Revisar pantallas estrechas, Medianoche y foco/teclado; añadir idioma, texto grande y lector de pantalla según lo afectado. No inferir accesibilidad de un contraste aprobado. |

UX aporta criterio independiente; arte/referencias y copy revisan sus responsabilidades. El principal reproduce los hallazgos en la versión integrada. Véase la [asignación de roles](marketplace/equipo.md); convocar agentes requiere el alcance correspondiente.

## Evidencia para decidir

Entregar el recorrido y sus resultados en el mismo canal donde dirección revisa la UI. Si no puede mostrarse, declarar el bloqueo y ofrecer una alternativa concreta: archivo local reproducible, capturas o vídeo, indicando qué pierde esa alternativa. No dar una captura estática por evidencia táctil ni un DOM simulado por navegador real.

Para revisiones de recorrido, preparar un vídeo con Remotion a partir de capturas del código en ejecución. Conservar orden y estados de la tarea; rotular simulaciones, entorno y límites. Un montaje no puede inventar una función o esconder un error. Reutilizar una sola evidencia enlazada desde el tablero y la evaluación, sin duplicar vídeos ni informes. Si no puede producirse, registrar el bloqueo y la alternativa antes de declarar cerrada la revisión.

Los controles `pnpm qa:review` y `pnpm qa:docs` ayudan a detectar regresiones de la maqueta y contradicciones documentales. Solo su ejecución acredita su resultado; no prueban comprensión, marca ni comportamiento nativo.
