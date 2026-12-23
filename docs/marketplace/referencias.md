# Referencias para ¿Lo compro?

Selección para iterar la entrega 01. La utilidad con clientes sigue pendiente de validación. Se contrastaron con [la visión](../vision.md), [la guía de diseño](../diseno-personalizacion.md), la captura histórica `entrega-01.png` y las revisiones del recorrido.

## 01 E · UI aprobada · 22/12/2026

La referencia vigente es la [maqueta aprobada](../../scripts/marketplace/approved.html): entrada en tienda física y online, captura y espejo. El recorrido sigue simulado. La aprobación de diseño no verifica su funcionamiento ni autoriza publicar. El [contrato de revisión](../design-review.md) y la [definición de terminado](../definition-of-done.md) fijan la evidencia requerida. Los controles se ejecutan con `pnpm qa:review` y `pnpm qa:docs`; sus resultados se registran por separado. El [tablero](README.md) conserva el alcance y el historial.

## 01 D · Una prenda a la venta · Antecedente

Consultamos [Veera en Dribbble](https://dribbble.com/shots/26972677-Veera-Smart-Outfit-Virtual-Mobile-App) para estudiar la relación entre la figura y las prendas y el [probador de Google Shopping](https://blog.google/products-and-platforms/products/shopping/back-to-school-ai-updates-try-on-price-alerts/) para estudiar el paso del producto a la prueba. En [el espejo de Tenue](espejo-01d.png), la foto ocupa el espacio principal. La columna lateral separa la chamarra de tienda de la ropa del clóset. Queda por validar si esta distinción se entiende sin ayuda.

## 01 C · La comparación al abrir

El [vestido de la visión de producto](../vision.md) y los recortes de [Hoy](../revision-beta/capturas/hoy.png) guiaron la composición. Quitamos la portada, la tipografía editorial y las fichas repetidas. El precio corresponde a la prenda de muestra, incluso cuando se retira del conjunto. Las flechas cambian de idea y la barra cambia una sola prenda.

Durante la revisión se consultaron [Mobile UI for Styling, Wardrobe & Outfit Creation, de Denormalized](https://dribbble.com/shots/26858835-Mobile-UI-for-Styling-Wardrobe-Outfit-Creation) y [AI Powered Fashion Stylist App, de Shreyansh Sharma](https://dribbble.com/shots/21511288-AI-Powered-Fashion-Stylist-App). Sirvieron para estudiar el espacio entre las prendas y dónde poner los controles. Queda por comprobar con personas si encuentran el detalle al tocar la prenda de la barra.

## Referencias y decisiones anteriores · 01 B

| Referencia y autor | Evidencia consultada | Qué adoptar en la fase 01 | Qué descartar |
|---|---|---|---|
| [Wardrobe Mobile App: animation — Ronas IT, Dribbble](https://dribbble.com/shots/24594776-Wardrobe-Mobile-App-animation) | Página del autor e [imagen pública](https://cdn.dribbble.com/userupload/15813756/file/still-c4bf75585c57edbfb88b2e103819e848.png). Es un concepto; el autor describe composición con ropa propia y piezas que se quiere comprar, sobre una paleta neutral. | Prendas recortadas como protagonistas y conjunto completo en una superficie tranquila. Mantener el marino y el hueso de Tenue; la candidata externa necesita una procedencia visible. | Copiar su marca, convertir el compositor en arrastre obligatorio, añadir perfil social o presentar el montaje como prueba de ajuste real. |
| [Wardrobe & Outfit App — Oleh Yuzva, Dribbble](https://dribbble.com/shots/27833020-Wardrobe-Outfit-App) | Descripción pública del autor: categorías, composición de prendas, una paleta común y tema oscuro. Declara expresamente que es un proyecto de portafolio. Su imagen principal no quedó accesible en la extracción; no se considera una auditoría visual. | Una jerarquía reconocible entre ropa, controles y datos; comprobar la misma decisión en Medianoche. | Copiar la paleta marrón o sumar estadísticas, calendario y costo por uso a esta tarea. |
| [How it works — Whering](https://whering.co.uk/how-it-works) y [Styling & Outfits — Whering](https://whering.co.uk/faq/styling-and-outfits) | Fuentes oficiales: añadir prendas, componer conjuntos, organizar y filtrar por contexto. Es un producto real; se revisaron las páginas públicas, no una sesión dentro de su app. | Partir de lo que ya está en el clóset y dejar que la persona cambie la combinación. La prenda de tienda entra como candidata, sin confundirse con una prenda propia. | Comunidad, wishlist, promesas de personalización y catálogo amplio. Su existencia no demuestra que Tenue necesite esas funciones. |
| [Product Comparison UX — Mark Crowley, Baymard, 6/09/2022](https://baymard.com/research-articles/provide-comparison-features) | Investigación publicada, especialmente la sección de comparación móvil: tablas laterales y paneles grandes dificultan mantener una visión conjunta en pantallas estrechas. Estudia principalmente productos con especificaciones, no clósets. | En Tenue conviene conservar el conjunto base al alternar tienda/clóset, cambiar solo la pieza comparada y mostrar el costo junto a la candidata. | Una tabla horizontal de productos en el teléfono, paneles que tapan la ropa o trasladar cifras de aquel estudio como validación de esta hipótesis. |
| [Buttons — Apple, Human Interface Guidelines](https://developer.apple.com/design/human-interface-guidelines/buttons), [versión Markdown oficial](https://developer.apple.com/design/human-interface-guidelines/buttons.md) | Guía oficial: pocas acciones prominentes, jerarquía por estilo, etiquetas breves y regiones táctiles de al menos 44 × 44 pt como regla general. | Una acción destacada para comparar; detalles y venta con menor énfasis. Revisar tamaños táctiles reales de cerrar, atrás y flechas aunque sus dibujos sean pequeños. | Convertir enlaces secundarios en varios CTA de color. La recomendación de botones de ancho completo que aparece en la sección watchOS no se toma como una obligación de iOS. |


## Qué cambió tras la revisión

La [vista inicial](entrega-01.png) pedía elegir una prenda después de haber presentado una chamarra concreta. La [nueva portada y comparación](comparacion-01b.png) y el [selector y las medidas](recorridos-01b.png) separan las decisiones.

| Observación | Decisión aplicada en 01 B | Cómo comprobarla |
|---|---|---|
| El primer botón no explicaba qué abriría. | Un botón de alto contraste lleva directamente al outfit de ejemplo. El precio incluye envío y el desgaste está visible. | Desde la portada se llega a la comparación en una acción, sin marcar casillas ni volver a elegir la chamarra. |
| Las instrucciones y el plan competían con la prenda. | El nombre ocupa el primer nivel. Talla, estado y total ayudan a decidir. El plan se consulta al pie. | Se puede comparar sin leer el plan. La cámara y la venta se abren por separado. |
| La camisa se movía y crecía al quitar la chamarra. | El collage conserva el lugar y tamaño de las otras prendas. Se retiró un gancho que parecía indicar una imagen faltante. | El nombre y el precio de la candidata dan paso a «Las mismas prendas» y «Sin gasto adicional». El resto del outfit se conserva. |
| La primera versión de la hoja de medidas repetía toda la ficha. | La entrada directa muestra una miniatura, los centímetros y los dos campos de referencia. Los resultados indican cuál es más ancha o más corta. | Con 52 y 63 se leen diferencias de 2 cm de ancho y 1 cm de largo. |
| Los dibujos de categoría parecían deshabilitados en Medianoche. | Aumentó su opacidad. La selección se distingue por fondo, marca y peso del texto. Para una nueva prenda sin foto hay dibujo de referencia y muestras de color separadas. | Seleccionar una categoría y varios colores en 320 px. |
| El contador y el botón largo se partían a 320 px. | El contador se abrevia y se retira el icono decorativo del botón en el ancho menor. | Se preservan el nombre de la acción y los controles táctiles. |
| Se podía descartar una venta antes de empezar. | La acción aparece después de elegir la foto de muestra y tiene menos peso que revisar o corregir. | Abrir, elegir foto, corregir y descartar sin publicar. |

Participaron diseño móvil, dirección de arte, investigación de referencias y una revisión dedicada al texto en español e inglés. La integración y las comprobaciones del resultado se hicieron por separado. Las láminas son vistas estáticas de componentes web con datos ficticios. No se importaron imágenes de los productos de referencia.

Quedan pendientes el navegador real, el comportamiento nativo, el foco, VoiceOver y la observación con personas. Véase la [evidencia técnica](../evaluacion.md).
