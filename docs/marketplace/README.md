# Tenue · Tablero de producto

**Entrega 01 E · UI aprobada por Rafael el 22 de diciembre de 2026**

La aprobación abarca el recorrido de tienda física y tienda online, captura, espejo y salida de la maqueta autoportante `scripts/marketplace/approved.html`. Autoriza conservar esta UI, implementar controles de revisión y probarla. No autoriza publicar, integrar capacidades nativas ni presentar las simulaciones como servicios disponibles. La aprobación visual no acredita funcionamiento en navegador o iPhone.

La necesidad de esta revisión es decidir sobre una prenda encontrada en una tienda. Se revisan ambas entradas hasta guardar para después o dejar pasar, indicando qué ropa y datos vienen precargados. Compartir, cámara, captura, prueba y guardado se clasifican por su comportamiento real en la maqueta; ninguna pantalla demuestra por sí sola una integración del sistema.

El [contrato de revisión](../design-review.md) define el recorrido y la evidencia; la [definición de terminado](../definition-of-done.md) separa aprobación, controles automáticos y plataformas. El control `pnpm qa:review` se aplica a la maqueta aprobada y `pnpm qa:docs` revisa su documentación. Sus resultados se reportan al ejecutarlos; no sustituyen una inspección real.

### Resultado del piloto

Abrir la [copia de revisión 01 E](../../scripts/marketplace/approved.html) desde la tienda. La [evaluación y evidencia del recorrido](../evaluacion.md#tenue-en-tienda--01-e) separa la UI aprobada de las correcciones posteriores de guardado, foco y duración de la sesión. La fase 01 sigue pendiente de validación en iPhone. La misma prueba incluye [Mis tallas](tallas.md).

## Integración en desarrollo

El 22 de diciembre de 2026 Rafael autorizó integrar la fase 01 en desarrollo. La [referencia visual](../../scripts/marketplace/approved.html) se conserva por separado. La entrega vive en su propia pestaña, [¿Lo compro?](../../src/screens/ShoppingScreen.tsx), y responde primero con la prenda puesta. La pestaña se carga en desarrollo y en iOS con el [perfil específico de TestFlight](../adr/0022-beta-tienda-ios.md). Este perfil excluye los ejemplos de reventa y los retratos preparados. El estado de entrega se confirma en App Store Connect.

| Situación | Lo que hace Tenue ahora | Límite |
|---|---|---|
| En una tienda física | **Tomar foto** abre la cámara dentro de la app. Se puede cancelar, cambiar la imagen o **Elegir sin foto**. | En web depende del selector del navegador. El recorte nativo está pendiente de prueba. |
| En una tienda en línea | Hacer una captura, abrir Tenue y elegirla de la galería. Se puede agregar un enlace HTTPS y abrir la tienda al tocar el dominio. | Sin extensión Compartir, extracción de producto ni lectura automática de la URL. |
| Sin Espejo | Sin ruta, sin recorte limpio o sin foto propia se ve la combinación directamente si hay categoría y color, o se elige únicamente lo que falte. **Editar** permite corregir, cambiar la foto o añadir el enlace. Cancelar el selector conserva la combinación anterior. La combinación usa el recorte temporal o un dibujo identificado; nunca la captura entera. Se usan prendas disponibles y se respetan las exclusiones. Las muestras requieren una decisión explícita. | La ficha de mezclilla tiene medidas y dos fotos comparativas preparadas. Estas imágenes solo aparecen con sus conjuntos exactos de ejemplo. |
| Verte con ella | Es la primera respuesta. El [Espejo](../../src/components/purchase/PurchaseMirror.tsx) trae tres vistas: dos con ropa del clóset y una con lo que la persona ya lleva en su foto. Se deslizan. **Con otra ropa** trae más y **Comparar** pone dos al lado. La foto propia guardada se reutiliza. | Hace falta cuenta, ruta real y un permiso que se pide [una sola vez](../adr/0014-probador-con-foto-de-la-persona.md#permiso-único-en-lo-compro). Cada vista cuenta en el límite diario. Las vistas se conservan solo al guardar la idea. |
| Decidir | **Guardar y pensarlo** la conserva en el iPhone con su foto y sus vistas, en la misma pestaña, hasta 30 ideas ([ADR-023](../adr/0023-ideas-de-compra-guardadas.md)). Al abrirla se recuperan sin generar nada. **Ya la compré** la agrega al clóset con su talla si la hay. **Mejor no** la quita tras confirmar. | En la web y en los clósets de prueba la idea vive en memoria. Guardar una idea no añade prendas al clóset, historial ni rotación. |

El backend actual del Espejo recibe las fotos al confirmar. La prueba de desarrollo no incluye catálogo de vendedores, órdenes, cobros ni conciliación. Las siguientes decisiones requieren comprobar primero el [recorrido en iPhone](../evaluacion.md#integración-de-la-fase-01-en-desarrollo).

## Hito histórico · 01 D

¿Con cuál de tus outfits usarías la chamarra de mezclilla? Antes de ver la combinación, la persona debe poder identificar qué está a la venta y cuánto cuesta.

[Visión](../vision.md) · [Equipo](equipo.md) · [Prueba con clientes](prueba.md) · [Operación y pagos](operacion.md) · [Comprobaciones](../evaluacion.md)

### Recorrido de compra de 01 D

Abre `output/marketplace/tenue-espejo.html`. Es una propuesta local y aislada. Los otros dos nombres de archivo, `revision.html` y `tenue-ejemplo.html`, abren la misma revisión.

![Mi clóset de ejemplo, la ficha de la chamarra y la prueba con un vestido](recorrido-01d.png)

1. En **Mi clóset**, abre la única prenda en venta. La chamarra cuesta $420 MXN con envío incluido. Los dos outfits ya están en el clóset de ejemplo.
2. Toca **Ver con mi ropa**. En el [espejo](espejo-01d.png), alterna **Con chamarra** y **Sin chamarra**. Usa las flechas para cambiar del vestido a los jeans sin perder la selección.
3. Toca la chamarra para volver a la ficha. Abre [Ver medidas](medidas-01d.png) si te interesa el corte. En **Comparar con la mía**, prueba 52 y 63 cm. La de tienda es 2 cm más ancha y 1 cm más corta. Las medidas en plano se borran al salir de la comparación.
4. **Guardar para después** deja la chamarra en la lista durante esta sesión. **Dejar pasar** la retira y permite deshacer. Al recargar se restaura el ejemplo.

La modelo y las cuatro vistas del espejo son [imágenes sintéticas preparadas](../../assets/demo/README.md). La demo no pide cuenta, usa fotos personales ni predice el ajuste. El recorrido acaba en la decisión sobre esa prenda. No hay cobro ni publicación.

En la app de desarrollo, **¿Lo compro?** es una pestaña. El historial de referencias está en **¿Lo compro? → Mis tallas**; la talla voluntaria se completa en la vista de compra. **Mi estilo → Ajustes** reúne tema e idioma. El HTML aísla las pruebas de foto y reventa en `?demo=photo` y `?demo=sale`. Para revisar Medianoche en inglés se usa `?theme=midnight&lang=en` en la dirección.

[Revisión 01 C](tenue-01c.png) · [Revisión 01 B](comparacion-01b.png) · [Primera entrega](entrega-01.png) · [Referencias de diseño](referencias.md)

## Entregas y decisiones

| Fase | Estado | Qué recibe dirección | Condición para avanzar |
|---|---|---|---|
| 01 · Decidir en tienda | Beta autorizada, pendiente de prueba en iPhone | Comparación, opción de reutilizar, manejo de clóset insuficiente y colores excluidos. | En teléfono se puede completar, cancelar y volver sin alterar el clóset. En primera ronda, al menos 3 de 5 explican con una prenda concreta qué aprendieron. |
| 02 · Talla y marca | [02 A y B en el perfil de prueba](tallas.md). | Reutilizar la imagen de la tienda tras una prueba física o elegir una prenda del clóset. La talla es opcional para comparar. | Validar lectura, cancelación, persistencia y olvido en iPhone. Sin recomendación de talla. |
| 03 · Otra vuelta | Hay dos ejemplos privados y separados | Preparar una ficha desde una copia elegida, descubrir prendas de prueba y probarlas con el clóset. Después, decidir si abrir un catálogo. | Al menos 3 de 5 por lado completan la tarea sin ayuda y hay dos coincidencias plausibles de categoría, talla, zona y precio. Revisar si preparar la ficha ahorra trabajo. |
| 04 · Pedido y entrega | Pendiente | Simulación de disponibilidad, reserva, pago, entrega, cancelación, reembolso y disputa. Después, entorno de pruebas de un proveedor evaluado. | Resolver venta simultánea, reintento y devolución. Revisar costos, política de incidencias y soporte. |
| 05 · Piloto cerrado | Sin autorización de salida | Propuesta de cupo, categoría y zona, responsabilidades y límite de pérdida. Informe de pedidos, incidencias y margen si se abre el piloto. | Dirección autoriza alcance y gasto tras revisar privacidad, operación y pruebas de pagos. La ampliación depende del resultado del piloto. |

Estos umbrales son criterios para otra ronda exploratoria. **Todavía no hay entrevistas, ventas ni resultados comerciales de este experimento.** Las fases 01 y 02 pueden seguir aportando valor si se pausa la 03.

## Qué entra y qué queda fuera

- En el selector de desarrollo, la imagen original sirve como referencia visual; solo su recorte entra en la combinación. La persona revisa propuestas locales de categoría y colores o completa los faltantes. Las combinaciones se calculan con las reglas de Tenue. La herramienta no analiza cuerpos ni extrae enlaces. El Espejo se abre solo por decisión de la persona.
- La prenda externa queda fuera de Hoy, del historial, de los conjuntos guardados y de la rotación. Si falta ropa, se ofrece un ejemplo explícito. Si se excluyó algún color, se explica el motivo.
- La ficha de compra muestra $350 más $70 de envío ficticio. El borrador de venta usa otra simulación con precio sin envío y ubicación ilustrativa en Comitán. Las dos pantallas no se envían información entre sí.
- Para tiendas en línea, la siguiente hipótesis es recibir una captura desde Compartir. Para tiendas físicas, reducir pasos entre tomar una foto y reconocer una combinación. El reconocimiento asistido requeriría elección y confirmación de la persona. La revisión web usa fotos de ejemplo y no llama a la API.
- Se mantienen los límites de [la visión del producto](../vision.md) y [Otra vuelta](../moda-circular.md). La antigua variable `EXPO_PUBLIC_PURCHASE_PREVIEW` ya no activa la interfaz. Se muestra en desarrollo y en el perfil `testflight-shop` ([ADR-022](../adr/0022-beta-tienda-ios.md)).

## Registro de decisiones

| Entrega | Recomendación del equipo | Decisión de dirección | Evidencia pendiente |
|---|---|---|---|
| 01 | Probar la comparación con prendas propias en iPhone. | Iterar antes de avanzar. | Jerarquía, estilo del botón, navegación y textos. |
| 01 B | Presentar la ficha antes de comparar. | Descartada por exceso de texto, peso visual y falta de identidad. | Recuperar la experiencia de Tenue. |
| 01 C | Abrir el ejemplo directamente en el outfit. | Rehacer el recorrido. No quedaba claro qué estaba en venta. El menú mezclaba controles de prueba y de producto. | Identificar la candidata antes de combinarla. |
| 02 A y B | Leer, revisar y recordar una prueba de talla. | Prueba autorizada en TestFlight. | [Evidencia y pendientes](../evaluacion.md#mis-tallas-en-desarrollo). Sin recomendación de talla. |
| 01 · Integración | Conectar la experiencia de tienda desde Mi clóset. | Prueba autorizada en TestFlight. | Falta validar en iPhone antes de ampliar la distribución. |
| 01 E | Conservar la UI de las dos entradas y añadir controles de revisión. | UI aprobada por Rafael el 22/12/2026; autoriza documentación, controles y pruebas. Sin publicación ni implementación nativa. | Controles del DOM ejecutados. Faltan navegador y dispositivo. Ver la evaluación. |
| 01 D | Separar la chamarra del clóset y probarla frente al espejo. | Sustituida por 01 E. | Comprobar si se identifica la prenda a la venta sin ayuda y se distingue la simulación visual de una recomendación de talla. |

El equipo actualiza el registro tras cada revisión. Las opciones son continuar, ajustar el recorrido o detener la hipótesis. Para regenerar solo el prototipo histórico 01 D desde la raíz del proyecto, ejecutar `pnpm exec node scripts/marketplace/build.mjs`. El archivo generado queda en `output/`, fuera del control de versiones.
