# Tenue en tienda · 01 E

## Prenda puesta en un modelo y precio · 23 de diciembre de 2026

- Rafael probó la build 29 en su iPhone: el recorrido le funcionó, salvo una captura de una sudadera puesta en un modelo. La app respondió que no pudo separar la prenda. La causa estaba en el código: el recorte rechazaba cualquier foto con una persona o una cara, y sin recorte tampoco se abre el Espejo.
- El [recorte por zonas](adr/0021-referencias-de-talla.md#prenda-puesta-en-una-persona) se ejecutó en macOS con el mismo archivo Swift del módulo, sobre cuatro fotos sintéticas de ejemplo y cuatro capturas de tienda compuestas con ellas. Se miraron los recortes: siete fotos dieron la prenda sin cara ni fondo, con restos de cuello, manos u otra prenda; la de dos personas se rechazó. Los colores poco claros quedaron sin proponer. Son fotos de frente y del mismo estilo, así que no miden el acierto con tiendas reales.
- El [precio](../tests/purchase-price.test.ts) se probó con textos de tienda escritos a mano y con las líneas que Vision leyó en esas capturas.
- En el simulador de iPhone 17 con iOS 26.5, en Medianoche, se recorrió una captura sintética hasta la idea guardada: la lectura nativa sacó el nombre y el precio rebajado, se corrigió el precio y apareció en la portada y en la idea. El recorte se sustituyó por el archivo hecho en macOS, porque Vision no recorta en el simulador, y no se envió ninguna imagen al Espejo.
- Queda por comprobar en iPhone el recorte y la lectura con capturas reales, y si el Espejo pone solo la prenda elegida cuando en el recorte asoma otra.

## ¿Lo compro? en su pestaña y Ajustes nuevos · 22 de diciembre de 2026

Rafael aprobó el lienzo y pidió programarlo: pestaña propia y, como primera respuesta, tres vistas con la prenda puesta. Durante la revisión pidió también rediseñar Ajustes.

- **Automático:** pruebas, tipos, lint, formato, `qa:docs`, los 7 recorridos de `qa:app`, los 29 de `qa:fit`, `qa:review` y `qa:release`.
- **Simulador iPhone 17 (iOS 26.5),** con la build de desarrollo del 19/12: permiso único, espera, tres vistas, deslizar, flechas, **Con otra ropa**, **Comparar**, guardar y recuperar tras cerrar la app a los 3 s, segunda prenda sin aviso, retirar el permiso, **Mejor no** y **Ya la compré**. Las vistas, el recorte y la sesión se **simularon** con imágenes de ejemplo; ese código temporal se retiró. En Ajustes: cambiar tema, abrir filas, borrar ideas y volver, en Niebla y Medianoche.
- **Fallos que solo se vieron ahí:** deslizar no hacía nada porque iOS no entrega el gesto si nada recibe el toque, y la hoja de compra compartía la altura con la página de la idea. Corregidos.
- **Video:** `output/qa/Tenue-tienda.mp4`, con `pnpm qa:video:app`. Muestra el componente de la app con fotos sintéticas.
- **Sin verificar:** iPhone físico, recorte y lector nativos, un envío real con sesión de Apple desde esta pestaña, cerrar sesión, eliminar la cuenta y cambiar las estadísticas desde las filas nuevas (en el simulador solo se vio cómo se muestran) y VoiceOver.

## Correcciones a la build 28 · 22 de diciembre de 2026

La build 28 (etiqueta `build-28`) se auditó sin cambios y Rafael la probó en su iPhone. Guardó una idea y no la encontró. Después de corregir:

- **Automático:** 345 pruebas, tipos, lint, formato, `qa:docs`, `qa:app`, `qa:fit`, `qa:review` y `qa:release`. Cubren ideas que sobreviven al cierre y a un cambio de carpeta, fallos de escritura, datos dañados, límite y borrado.
- **Simulador iPhone 17 (iOS 26.5),** con la build de desarrollo del 19/12 y el código nuevo: elegir foto, guardar la idea, cerrar la app por completo, reabrirla, encontrar la idea con su foto en **Para después**, abrirla y dejarla pasar. El archivo de la foto se borró y el clóset no cambió.
- **Web a 375 px:** en Niebla, **Mis tallas** sin tallas, confirmación del clóset de ejemplo, guardar y reabrir una idea en memoria. En Medianoche, **Para después**, la combinación y las opciones de cambio en Hoy.
- **Sin verificar:** iPhone físico, recorte y lector de etiquetas (esa build no los incluye), el paso de la hoja de compra al Espejo dentro de la misma ventana y VoiceOver.

## Mis tallas en desarrollo

### De la foto a la combinación · 22 de diciembre de 2026

**Recomendación de producto.** Conservar el acceso directo para el piloto privado. La persona puede decidir si le gusta la combinación sin preparar una ficha ni elegir talla. Si hay que corregir una propuesta, **Editar** está visible junto al resultado. La ventaja depende de que el reconocimiento acierte con fotos reales y de que la persona detecte los errores antes de tomar una decisión.

Se ejecutaron los dos ZIP extraídos en JSDOM con el [mismo controlador de interacción](../scripts/qa/native-session.mjs), la misma chamarra, vestido y zapatos de ejemplo. Se contaron los controles activados, incluido **Usar esta foto** cuando aparece en la demo. Las primeras tres tareas parten de Mi clóset y acaban en la combinación solicitada. Las dos últimas parten de la combinación y acaban al volver con el ajuste guardado. No se midió tiempo ni interacción con el selector nativo.

| Tarea | Tenue-espejo-compra | Tenue-directo | Qué cambia |
|---|---|---|---|
| Captura de Bruma | 4 | 3 | Desaparece la revisión obligatoria. |
| Cámara con chamarra azul | 5 | 3 | Con clasificación suficiente, se omiten categoría y confirmación. |
| Captura y corrección de azul a negro | 8 | 7 | Un solo color sustituye al anterior. Agregar más sigue siendo opcional. |
| Elegir M en una lista y recordar el ajuste | 4 | 4 | La lista no demuestra la talla que se probó. |
| Leer una etiqueta adicional y recordar el ajuste | 5 | 5 | El selector simulado muestra la foto antes de aceptarla. Desaparece el botón separado de lectura. |

El [control de esfuerzo](../scripts/qa/fit-review.mjs) comprueba que tras aceptar la foto suficiente ya está el conjunto. Si falta un dato, un toque lo completa. En el caso de prueba con **Talla M** ya visible en la primera foto de cámara se evita otra foto. La referencia se guarda en tres toques desde la combinación, al declarar la prueba física, elegir el ajuste y confirmar. Esa condición se inyectó en la lectura de prueba. No corresponde a la imagen sin texto del vídeo.

- Pasaron 19 recorridos de `pnpm qa:fit` y uno más con la copia extraída de `Tenue-directo.zip`. Se cubrieron sustitución cancelada, corrección, etiqueta ilegible, talla de catálogo, cambio de talla y recuperación de nombre y referencia si falla una lectura posterior. Se revisaron las dos apariencias, el flujo en inglés y los dos datos faltantes por separado.
- `pnpm qa:video:fit` produjo `Tenue-directo.mp4` con 17 estados, 51 segundos y 1,224 fotogramas H.264 decodificados. Se revisaron los 17 estados. Remotion usa la vista aproximada del DOM de React Native Web. La cámara, el recorte, la clasificación y la lectura son simulados. Las fotos de la modelo están preparadas y el almacenamiento del ejemplo vive en memoria.
- Pasaron tipos, lint, formato, documentación, los 10 controles de la revisión aprobada, los seis de integración y 57 pruebas focalizadas. La suite completa dio 313 de 329. En los otros 16 casos, el entorno impidió abrir el puerto local con `listen EPERM`. Los intentos de abrir el ZIP extraído en Chromium y Firefox sin interfaz no iniciaron el navegador. La comprobación local del ZIP corresponde a JSDOM.
- Se comprobó sintaxis Swift en Debug y Release y el paquete JS de desarrollo para iOS. `pnpm qa:release` comprobó que los marcadores y recursos experimentales vigilados están ausentes en los paquetes de distribución de iOS, Android y web. No se publicó nada. Siguen pendientes la compilación integrada y la [validación en iPhone](prueba-iphone.md#compra-y-tallas-en-desarrollo-privado).

### Comparar antes de anotar la talla · 22 de diciembre de 2026

Antecedente de la revisión directa. Esta sección describe los controles y el vídeo de la versión anterior.

La [entrada de compra](../src/components/purchase/PurchaseSheet.tsx) conserva la foto original en la sesión temporal. Solo un recorte separado puede pasar al conjunto o a la confirmación del Espejo. Si no hay recorte, la app avisa y usa un dibujo. El nombre, la categoría y los colores son propuestas corregibles. Una captura por sí sola nunca acredita una talla probada.

- En la [revisión interactiva](../scripts/qa/fit-entry.jsx), la captura de Bruma tiene un par de fotos de ejemplo de la modelo. La cámara de ejemplo permite observar la comparación normal de prendas sin servicio de Espejo. Ambos caminos simulan la selección, la lectura y el recorte. El vestido y los zapatos están precargados y la lista de tallas se pierde al recargar la demo.
- La foto de la etiqueta se lee solo al tocar **Leer etiqueta**. La persona confirma el ajuste. Al guardar vuelve a la misma vista con la talla y una acción de edición. Puede descartar la idea de compra y conservar esa referencia.
- Pasaron `pnpm typecheck`, `pnpm lint`, `pnpm format:check`, `pnpm qa:docs`, los 10 controles de la maqueta aprobada en `pnpm qa:review` y los seis recorridos de `pnpm qa:app`. En `pnpm qa:fit --zip` pasaron 12 escenarios y la copia extraída de `Tenue-espejo-compra.zip`. También se recorrieron las dos entradas desde ese HTML local en JSDOM y se inspeccionaron las vistas de ambas comparaciones, talla e historial.
- `pnpm qa:video:fit` produjo `Tenue-espejo-compra.mp4` con 19 estados, 57 segundos y 1,368 fotogramas. Se verificó la decodificación completa y se revisaron los 19 estados. Remotion compone los componentes de React Native Web ejecutados en JSDOM mediante una representación aproximada del DOM con Satori. No se validó en un navegador real ni en el visor de ChatGPT.
- `pnpm qa:release` confirmó la ausencia de los marcadores y recursos experimentales revisados en los paquetes de distribución de iOS, Android y web. No se publicó una versión.
- En esta máquina la suite general registró 304 de 320 pruebas correctas. Los otros 16 casos recibieron `listen EPERM` al intentar abrir un puerto local. Pasaron las 48 pruebas focalizadas de compra, talla, etiqueta, caché del selector y comparación de chamarra.
- La sintaxis Swift se comprobó en Debug y Release. El paquete JS de desarrollo para iOS contiene la interfaz. Pendientes en iPhone la compilación integrada con Expo, la calidad del recorte, la lectura de etiquetas, la revisión con VoiceOver y el Espejo real con confirmación. Se debe revisar también cómo queda el fondo al convertir el PNG a JPEG para el envío. No se enviaron fotos durante la revisión.

### Antecedente con la captura completa en el conjunto

**Revisión de la entrada · 22 de diciembre de 2026.** Rafael señaló que pedir una ficha copiada suponía que la persona ya tenía todos los datos en un formato útil. El [recorrido](marketplace/tallas.md) ahora parte de lo que sí tiene a mano. Se quitaron el cuadro de texto y la ficha pegada de ejemplo. Se mantienen las medidas aprobadas y la versión anterior de revisión como antecedente.

- En `pnpm qa:fit --zip` pasaron nueve escenarios y la ejecución del ZIP extraído desde origen local en JSDOM. La [revisión](../scripts/qa/fit-entry.jsx) sustituye la cámara y la galería, suministra las líneas reconocidas y utiliza almacenamiento de sesión. El intérprete, las acciones de compra, la elección de talla y el guardado ejecutan el código de la app. Se probaron una captura con tres opciones, una foto sin texto y una etiqueta, volver, dejar pasar, guardar sin talla, una prenda propia, fallos, reintentos, correcciones, duplicados, olvido e inglés con Medianoche a 320 px.
- Al revisar la comparación todavía se ve la captura completa junto a las prendas de prueba. No se ha validado extracción de producto, Compartir desde Safari, reconocimiento con Vision, persistencia en AsyncStorage, navegador real, VoiceOver o funcionamiento en iPhone. Sigue pendiente comprobar el recorte y que la copia temporal de lectura se retire sin alterar la foto de compra al cancelar.
- Pasaron tipos y lint. En `pnpm test` pasaron 300 de 316 pruebas. Las otras 16 fallaron con `listen EPERM` al intentar escuchar en 127.0.0.1. La comprobación de las exportaciones de distribución es independiente de la compilación nativa.
- `pnpm qa:video:fit` produjo `output/qa/Tenue-en-tienda.mp4` con 15 estados y 1,080 fotogramas en 45 segundos. Se decodificó el vídeo completo y se revisaron los estados representados en Niebla y Medianoche. `output/qa/Tenue-en-tienda.zip` incluye el recorrido interactivo. Ambos usan datos sintéticos o de ejemplo. Recargar el ZIP reinicia la sesión.
- Pasaron las 21 pruebas de almacenamiento e interpretación, formato, documentación, maqueta y los seis recorridos de tienda en JSDOM. La exportación de desarrollo de iOS contiene los marcadores de ambas entradas. Las exportaciones de distribución de iOS, Android y web pasaron el control de exclusión.

### Antecedente de revisión con texto pegado

**22 de diciembre de 2026 · 02 A y B.** La [hoja de Mis tallas](../src/components/fit-notes/FitEntry.tsx) se revisó por separado de la comparación aprobada. Antes de validar una recomendación hay que saber si recordar una prenda ya probada evita trabajo. No hubo cuentas, llamadas a tiendas, pruebas con personas ni cambios de distribución.

- Pasaron 20 pruebas de interpretación y almacenamiento. En `pnpm qa:fit --zip` pasaron cinco recorridos con React Native Web y JSDOM, además del ejemplo desde la copia extraída. Se revisaron texto, entrada manual, campos incompletos, selección, edición, cancelar, olvido, duplicados, recuperación de lectura y escritura e inglés con Medianoche a 320 px. El almacén en memoria del ZIP dura hasta recargar. No se ejercitó AsyncStorage nativo.
- En la revisión se corrigieron la pérdida de texto al volver, las tallas de ejemplo que parecían datos leídos y la falta de advertencia de duración en la lista. El flujo permite completar un campo sin asignar la primera opción de una lista de tallas. La lectura se basa en reglas limitadas y necesita revisión humana.
- Pasaron TypeScript, lint y los controles de la maqueta y del componente de tienda. La suite completa registró 299 de 315 pruebas exitosas. Las otras 16 requieren escuchar en 127.0.0.1 y fallaron con `listen EPERM` en este entorno.
- El paquete JavaScript de desarrollo para iOS contiene las entradas de tienda y tallas. Las exportaciones de distribución iOS, Android y web pasaron el control de ausencia de marcadores. Detectar el módulo local y comprobar sintaxis de Swift y el núcleo de Vision por separado no valida la compilación de la app ni el binario de distribución.
- El [recorrido de revisión](../scripts/qa/fit-story.mjs) ejecutó 15 pasos sobre el componente. En `pnpm qa:video:fit`, Remotion produjo `output/qa/Tenue-tallas.mp4` de 45 segundos y 1,080 fotogramas a 24 fps. Se comprobó la decodificación completa y se revisaron los 15 estados, con especial atención a la talla vacía en Medianoche. El vídeo representa el DOM con una aproximación de diseño. La ficha de Bruma es ficticia y la entrada es texto. El archivo interactivo `output/qa/Tenue-tallas.zip` contiene solo la revisión aislada.
- **Por probar en iPhone.** Recompilar con el módulo local. Probar una etiqueta sintética en cámara y una captura, orientación, permiso denegado, imagen ilegible, cambio de imagen, cancelación durante la lectura y limpieza de caché. Confirmar una referencia, cerrar la app y volver. Corregirla, olvidarla y verificar tras otro reinicio. Comprobar que no cambia el clóset y que la distribución no ofrece el lector. Falta comprobar en navegador real, con teclado y con VoiceOver.

## Integración de la fase 01 en desarrollo

**22 de diciembre de 2026.** Segunda decisión de dirección, posterior a la aprobación de la maqueta. Se integró el recorrido en Expo bajo `__DEV__`. En ese momento la fase 02 seguía en pausa. No se publicó una versión.

- El componente `PurchaseEntry`, sustituido después por la pestaña, se montó en un entorno de prueba aislado. En `pnpm qa:app --zip` pasaron seis escenarios de React Native Web en JSDOM con red bloqueada. Incluyen selección con foto de muestra, cancelación, captura y validación de URL, montaje del Espejo sin servicio, descarte, recuperación por ID, medidas, clóset vacío, modo manual e inglés con tema Medianoche. El archivo descomprimido se comparó byte por byte con el HTML probado. También se abrió esa copia en JSDOM con un origen local y se recorrió hasta el espejo de ejemplo.
- En la revisión se detectó un borrador que sobrevivía a «Dejar pasar». Se verificó el descarte al salir y que una idea distinta no elimine la anterior. Se comprobó la recuperación del outfit tanto con la chamarra como sin ella, también al deshacer. «Editar fotos» permite cambiar la foto de la persona sin reiniciar la selección. Queda pendiente esa interacción en iOS.
- Las exportaciones locales de desarrollo con `expo export:embed` desde `index.ts` para iOS y Android contienen el marcador de la pantalla y ambas imágenes. En `pnpm qa:release` las tres exportaciones de distribución pasaron sin el marcador ni los dos recursos. Esta comprobación no excluye cambios compartidos del probador o catálogos de texto.
- Pasaron TypeScript y lint. En `pnpm test` pasaron 279 de 295 pruebas. Las otras 16 fallaron por `listen EPERM` al abrir un puerto en 127.0.0.1. No se modificaron para omitir la restricción.
- Evidencia de desarrollo en `output/qa/Tenue-tienda.mp4`, 19 pasos y 1,327 fotogramas a 24 fps. El vídeo combina la ejecución del componente con una aproximación visual del DOM. Usa un vestido y zapatos precargados en los dos primeros recorridos y un clóset vacío en el tercero. El espejo con modelo usa imágenes de muestra. FFmpeg decodificó el archivo completo. No se enviaron fotos.
- Pendiente en iPhone con fotos de QA y consentimiento por envío. Comprobar permisos y recorte, regresar desde el enlace externo, confirmar sesión de Apple y ruta real del Espejo, verificar envío, cancelación, resultado y limpieza sin modificar el clóset. No se pudo conectar a CoreSimulator. La integración no se validó en navegador ni en dispositivo físico.

## Antecedente de diseño

**22 de diciembre de 2026.** Rafael aprobó el diseño para decidir si una chamarra combina con la ropa propia desde una tienda física o en línea. La [copia de revisión](../scripts/marketplace/approved.html) conserva ese flujo. Se probaron los [criterios de dirección](marketplace/prueba.md#revisión-de-dirección--01-e) sin cambiar la app de Expo ni avanzar a la fase 02.

## Resultado del piloto

| Caso | Evidencia y resultado |
|---|---|
| Tienda física | Abrir Tenue, tomar o elegir una foto de ejemplo, elegir outfit, simular la prueba, alternar con y sin chamarra, guardar y recuperar la idea. |
| Compra online | Compartir el enlace de la tienda ficticia, elegir Tenue, confirmar la prenda, verla en el espejo y comparar medidas. Con 52 × 63 cm de referencia, 54 × 62 cm da 2 cm más de ancho y 1 cm menos de largo. Se rechazan medidas inválidas y los campos se limpian al salir. |
| Enlace sin imagen | Volver a la tienda y compartir una captura, confirmar el recorte y ver la combinación sin inventar medidas de la prenda. También se probó elegir una captura de la galería simulada. |
| Fallos detectados | El primer pase falló al descartar una idea que ya estaba guardada y al quitarla con el teclado. La copia de QA conserva el guardado al descartar otra prueba y devuelve el foco a «¿Lo compro?» al quitar la idea. Se aclaró que el guardado es temporal y se pierde al recargar la página. Son ajustes posteriores al visto bueno visual. |
| Límites | Fotos y tienda de ejemplo. Sin captura del sistema, extensión de compartir, inferencia, pago, transmisión de fotos ni escritura en el clóset real. El estado de la maqueta solo recuerda el escenario entre aperturas si el anfitrión se lo devuelve. No se acreditan clóset vacío, denegación de permisos ni fallo de red real. |

**Evidencia única.** `output/qa/Tenue-01E.mp4` se obtuvo con `pnpm qa:video --dom`. Son 43 pasos en 87.29 s, 2,095 fotogramas a 24 fps, H.264, 1440 × 900 y 1,550,297 bytes. Remotion usa vistas del DOM en ejecución maquetadas por Satori y fotos sintéticas del prototipo. Se verificó la decodificación completa y se inspeccionaron muestras visuales de los cuatro capítulos. Regeneración y política de espacio en [CONTRIBUTING](../CONTRIBUTING.md#revisión-de-tenue-en-local).

- Pasaron los 10 casos de `pnpm qa:review` tras corregir ambos defectos. En `pnpm qa:docs` pasaron cuatro pruebas del verificador y se revisaron 74 documentos tras reparar anclas y quitar dos enlaces a un archivo privado. También pasaron `pnpm typecheck`, `pnpm lint` y `pnpm format:check`.
- El control conjunto `pnpm qa:check` terminó con error. En `pnpm test` pasaron 268 de 284 pruebas. Las 16 restantes fallaron al escuchar en 127.0.0.1 con `EPERM`. Hace falta repetirlas en un entorno con loopback permitido.
- `pnpm qa:browser` no logró iniciar Chromium en esta sesión de macOS. Quedan pendientes el aspecto y el comportamiento en navegador, iPhone, VoiceOver y uso por clientes. Tampoco se ejecutó el flujo remoto de GitHub. La entrega acredita el comportamiento de la maqueta en un DOM simulado.

# ¿Lo compro? · revisión privada 01 D · 22/12/2026

El [recorrido de la chamarra](marketplace/recorrido-01d.png), el [espejo](marketplace/espejo-01d.png) y las [medidas](marketplace/medidas-01d.png) muestran la propuesta HTML. Las láminas son composiciones estáticas de los componentes web renderizados en memoria a 390 px. Tipografía y espaciado pueden variar en un navegador.

- Se generó el HTML con `pnpm exec node scripts/marketplace/build.mjs` y se comprobó que los tres accesos tienen contenido idéntico. El espejo usa dos pares de vistas sintéticas locales.
- En un DOM simulado a 320, 390 y 1280 px se recorrieron ficha, cambio de outfit con y sin chamarra, comparación y borrado de medidas, guardado temporal, descarte, deshacer y vuelta al clóset. También se probó Medianoche en inglés a 390 px. No se usó el clóset de una persona.
- Pasaron `pnpm typecheck`, `pnpm lint`, `pnpm format:check` y 16 pruebas de compra, medidas, borrador y caché del selector.
- Pendientes de verificación en navegador real e iPhone quedan el desplazamiento, la respuesta táctil, el foco y VoiceOver. No se realizaron pruebas con clientes, inferencias de talla ni publicaciones. La fase 02 sigue en pausa.

# ¿Lo compro? · revisión 01 C · 22/12/2026

La [revisión privada](marketplace/README.md) abre en el conjunto de muestra. El [estado inicial](marketplace/tenue-01c.png) y el [mismo conjunto sin chamarra](marketplace/sin-chamarra-01c.png) son vistas estáticas de componentes web a 390 px, renderizadas en memoria. El detalle y el borrador se abren por separado. La fase 02 sigue pendiente.

- `pnpm exec node scripts/marketplace/build.mjs` generó los dos accesos locales a la misma demo. Se verificó que sus contenidos coinciden, con los recursos incluidos y las conexiones externas bloqueadas.
- En el DOM simulado se recorrieron las tres ideas a 320 y 390 px. Al poner y quitar la chamarra se comprobaron la identidad, posición y dimensiones de las prendas base. También se revisaron el cálculo y borrado de medidas, la selección manual y su alternativa, el cambio de tema e idioma, la cancelación del selector, una foto de prueba y la edición y descarte del borrador. Se inspeccionaron vistas de Niebla y Medianoche y una composición de escritorio.
- Con una entrada web aislada de Mi clóset se comprobó el caso vacío, la elección explícita de ejemplos, un color excluido y la conservación de las medidas al volver. No se usaron datos personales.
- Pasaron `pnpm typecheck`, `pnpm lint`, `pnpm format:check` y 16 pruebas de compra, medidas, borrador y caché del selector. Se exportaron web, iOS y Android con `EXPO_PUBLIC_PURCHASE_PREVIEW=1`.
- Pendientes de verificación en navegador real y dispositivo físico quedan la respuesta táctil, el foco, VoiceOver, permisos, tipografía y desplazamiento. Las vistas y la exportación solo documentan el prototipo.

# ¿Lo compro? · revisión 01 B · 21/12/2026

Se actualizó la demostración privada y las hojas de la comparación en desarrollo. El [tablero](marketplace/README.md) enlaza las vistas revisadas de [compra](marketplace/comparacion-01b.png) y [selección y medidas](marketplace/recorridos-01b.png), así como las [decisiones de diseño](marketplace/referencias.md). La fase 02 sigue en pausa.

- Se regeneró `output/marketplace/revision.html` con `pnpm exec node scripts/marketplace/build.mjs`. El paquete web incluye las imágenes locales y conserva la restricción de conexiones externas.
- En un DOM simulado se probó la comparación directa, la misma base de ropa antes y después de quitar la chamarra, el cambio de idea, los dos accesos a medidas, conservación al volver y limpieza al cerrar, selección manual, clóset vacío y alternativo, venta con corrección y descarte, idioma y tema. Se verificaron por coordenadas, ancho y alto los tres complementos al alternar. Se simuló cancelar el selector web, elegir una foto de muestra, liberar la URL temporal y reiniciar.
- Se inspeccionaron vistas estáticas de los componentes a 320 y 390 px, y de la portada a 790 y 1240 px. Se corrigieron el ancho de la columna en escritorio, la lectura en Medianoche y el contador en pantallas estrechas. Los gráficos aproximan la composición, sin reproducir el desplazamiento o el teclado.
- Pasaron tipos, lint, formato y los 16 casos específicos. En el conjunto completo pasaron 268 de 284. Las 16 pruebas HTTP fallaron al abrir un puerto local con `EPERM`. Las exportaciones web, iOS y Android con el experimento habilitado terminaron correctamente.
- Siguen pendientes las pruebas en navegador real, dispositivo, permisos, foco y lector de pantalla. No se publicó ninguna versión.

# ¿Lo compro? · 21/12/2026 · revisión local

La [primera entrega del marketplace](marketplace/README.md) añade una hoja de comparación en Mi clóset, disponible en desarrollo o con `EXPO_PUBLIC_PURCHASE_PREVIEW=1`. Una [lámina estática](marketplace/entrega-01.png) muestra la ficha ficticia y el cambio de conjunto. No se publicó una versión ni se activaron cuentas, anuncios, pagos o servicios de red para esta función.

- Pasaron `pnpm typecheck`, `pnpm lint`, `pnpm format:check` y los 16 casos específicos con `pnpm exec node --import tsx --test tests/purchase.test.ts tests/compare-jacket.test.ts tests/sale-draft.test.ts tests/picker-cache.test.ts`. Cubren las seis categorías, exclusiones, comparación sin modificar prendas, medidas y precio, selección de campos del borrador y rutas de caché permitidas.
- En `pnpm test`, 268 de 284 pruebas pasaron. Las 16 que requieren un servidor HTTP fallaron al intentar escuchar en 127.0.0.1 con `EPERM`. Quedan por repetir en un entorno que permita abrir un puerto local.
- `EXPO_PUBLIC_PURCHASE_PREVIEW=1 pnpm exec expo export --platform all` generó los tres destinos en un directorio temporal. La demostración se generó aparte con `pnpm exec node scripts/marketplace/build.mjs`.
- En un DOM simulado en memoria con los componentes web compilados se recorrieron la selección manual, el clóset vacío y de ejemplo, las alternativas, las flechas, la comparación de 52 y 63 cm, volver, cerrar y restablecer medidas, la validación de desgaste, corrección y descarte de la venta y el cambio a inglés. Se revisaron vistas estáticas aproximadas a 390 px en Niebla y 320 px en Medianoche. Se simuló cancelar el selector y elegir una imagen del clóset de ejemplo, comprobar liberación de su URL y retirar la foto al reiniciar.
- **Pendiente** abrir la demostración en un navegador real, revisar el recorrido completo dentro de la app, foco y lector de pantalla, permisos y archivos en dispositivo y probarlo con participantes. El entorno impidió abrir la página local y el simulador. Las vistas estáticas no acreditan la distribución del navegador ni el funcionamiento nativo.

# Beta sin Cortes · 19/12/2026 · posterior a la versión 26

Se ocultaron los accesos compartidos del Espejo y Mi estilo, y se actualizaron los permisos de cámara y fotos en español e inglés. El código de Cortes y las ideas locales se conservan. La versión 26 en TestFlight es anterior a la pausa. Esta revisión no subió otra versión.

[Informe, capturas y límites](revision-beta/README.md) · [Revisión visual](revision-beta/index.html). En iPhone 17 simulado con iOS 26.5 se comprobó la foto de ejemplo dentro del Espejo, cancelar el cambio, previsualizar una segunda foto, entrar con el clóset de ejemplo, guardar, registrar uso y deshacer. Falta probar la actualización y la generación real en el iPhone físico. Se mantiene la invitación a cinco personas pendiente.

# El espejo espera en Hoy · 19/12/2026

Hoy muestra el outfit sin probar junto al espejo donde se va a ver, según la propuesta A del [lienzo](https://claude.ai/artifact/6TLBsshn6iKcSHV6Sa5RdW). En web se revisaron el clóset de ejemplo y las prendas con foto, a 390 px, y Medianoche en inglés a 320 × 568, sin desbordes. En un iPhone 17 simulado, con fotos sintéticas: sin foto propia, con ella, directo a la confirmación, **Ahora no**, **Editar**, la primera foto desde cero y una prueba ya hecha, que se sembró a mano porque ahí no hay generación. iOS recorta una imagen por fuera del borde; por eso el marco del espejo es una capa propia.

Pasaron 265 pruebas, tipos, lint y formato.

Tenue 1.0.0 (26) se compiló y firmó en la Mac con estos cambios y se envió a App Store Connect ese día. Incluye las correcciones de fotos y el clima automático. Falta probarla en un iPhone físico con una generación real.

# Fotos que no se veían y clima automático · 19/12/2026

Se compiló la app de desarrollo con el código nativo vigente (Expo 58.1.4) en una copia aparte y se recorrió en un iPhone 17 simulado con iOS 26.5, con la persona sintética del repositorio en cuatro formatos: JPEG normal, JPEG de 2688 × 4032, HEIC y JPEG con orientación EXIF.

- **Cortes mostraba la foto como un mosaico borroso, sin aviso.** `react-native-svg` pide en iOS la imagen al tamaño de su caja, que en un `viewBox` de 1 × 1 es un punto, y la carga correcta la anunciaba otra imagen invisible. La foto la pinta ahora la imagen nativa, que es también la que avisa; el SVG queda solo para la guía. Luz, que no tenía efecto en iOS, pasó a una capa de mezcla. Se comprobaron la foto con EXIF, el acercamiento, la luz, la miniatura, el marcado y el borrado de la copia temporal al cerrar.
- **El Espejo se quedaba en blanco y sin salida al continuar con la primera foto.** Se cerraba una ventana y se abría otra en el mismo instante, y iOS no presenta una mientras cierra la anterior. Hay una sola ventana durante todo el recorrido. El mismo recorrido, repetido desde cero, llega a Cambiar prendas con la foto a la vista.
- **El clima es automático por defecto** ([ADR-005](adr/0005-ubicacion-para-elegir-ciudad.md)). Un documento con el Manual anterior pasó a Automático, encontró la ciudad de una ubicación ficticia y Hoy mostró el dato de Open-Meteo.
- Deshacer un uso ya no envía otro `outfit_worn`. El aviso de envío nombra a quien recibe las fotos sin tener que tocarlo. El onboarding ya no se desborda en la web móvil (320 y 390 px). Se retiraron seis archivos que nadie importaba.

Pasaron 262 pruebas, tipos, lint y formato. Agregar una prenda con foto también se comprobó en el simulador. Quedan sin verificar un iPhone físico, la cámara, negar el permiso de ubicación, VoiceOver, Android, el aviso de envío con la ruta real a la vista y una generación real. La build 26 recoge estos cambios.

# Cortes y peinados con guía de altura · 18/12/2026

[Comparativa con la propuesta](evidence/cortes-guia/index.html) · [Recorridos y límites](evidence/cortes-guia/README.md). Se revisaron la entrada desde Mi estilo, el regreso a Espejo simulado, la edición de la foto, los dos puntos manuales, la guía de ejemplo y el guardado de referencias. Se corrigieron el estiramiento de fotos verticales y la lectura de dimensiones en web. Se verificó la recuperación de un fallo de escritura y la convivencia con las tres referencias anteriores.

Pasaron 258 pruebas, tipos, lint, formato y exportaciones de web, Android e iOS. La función de Apple Vision se ejecutó aislada en macOS con tres imágenes sintéticas. Cámara, permisos, detección y renderizado en la app nativa quedan pendientes. No se generó una build de distribución.

# Cortes de cabello · 18/12/2026

[Recorrido y capturas en navegador](evidence/cortes/README.md). Se revisaron la elección, el encuadre con una imagen sintética, la superposición manual, las dos vistas, las prendas de ejemplo, el guardado tras recarga y la reapertura desde el probador. El flujo de cabello no usa un proveedor. [Alcance del almacenamiento](adr/0020-ideas-de-corte.md).

Pasaron 248 pruebas, tipos, lint, formato y exportación de paquetes para web, iOS y Android. No se verificaron dispositivos nativos ni la alternancia entre fotos de outfits generados por un proveedor en una sesión real.

# Confirmación breve y memoria en Ajustes · 18/12/2026

La [comparativa](evidence/espejo-simple/index.html) muestra la revisión de la mañana y la versión simplificada. La foto ocupa más espacio. La memoria sale de la confirmación y se controla desde **Mi estilo → Ajustes → Tus datos**. Guardar un outfit es una acción independiente. Tocar el aviso despliega los destinatarios. El botón muestra **Ver cómo me queda** para una prueba y el número de outfits para varias.

En navegador se revisaron los siete temas, español e inglés, de 320 × 568 a 430 × 932, con 2 a 13 fotos de ejemplo, simulaciones, aviso, error de cuota, editar, cerrar y confirmar. En un iPhone 17 Pro simulado con iOS 26.5 y la versión de desarrollo se abrieron las vistas aisladas de confirmación y del control en Ajustes. En cuatro aperturas se comprobó el valor inicial activo, la pausa sin fotos, el rechazo de escrituras al estar en pausa y la recuperación de un resultado al volver a activar. Las preferencias se cambiaron desde la prueba de almacenamiento. No se enviaron fotos a un proveedor ni se verificaron VoiceOver, un iPhone físico o un gesto sobre el interruptor nativo.

# Confirmación del probador · 18/12/2026

La [comparativa](evidence/confirmacion/index.html) usa imágenes del clóset de ejemplo y controles reales en una pantalla aislada. En navegador, 320 × 568, 375 × 812, 390 × 844 y 430 × 932, se revisaron los siete temas, ambos idiomas, los detalles de privacidad, la pausa, volver a editar, cerrar, el error de cuota y las dos simulaciones. La cantidad de fotos se distingue de la cantidad de outfits en selecciones de 4, 7 y 13 fotos. Se bloquearon las solicitudes a proveedores.

En el simulador de iPhone 17 Pro, iOS 26.5, la versión de desarrollo comprobó el valor inicial, la pausa sin fotos, la migración de la pausa anterior, la escritura y la recuperación de un ejemplo, el borrado, el rechazo de escrituras con la memoria en pausa y la persistencia tras reiniciar. [Captura del simulador](evidence/confirmacion/iphone.png). No se midieron el envío real, VoiceOver ni el uso en dispositivo físico. En desarrollo se observó el aviso existente de dependencia circular entre la sesión y el cambio de base.

Pasaron 236 pruebas de la app, tipos, lint, formato y las exportaciones de iOS, Android y web. Las 500 pruebas de la API incluyen la ampliación temporal, concurrencia, autorización y topes de gasto, con proveedores simulados.

# Espejo y Álbum · 18/12/2026

[Capturas anteriores y actuales](evidence/tenue-20/index.html). El flujo de navegador con imágenes de ejemplo recorrió la edición del lote, un error de escritura con reintento, la generación simulada de dos opciones, el guardado, la vuelta a la misma combinación sin una tercera generación y la apertura del detalle. El historial permaneció igual al guardar dos opciones y aumentó en una entrada para el conjunto elegido tras tocar **Hoy me lo puse**. Se comprobó en 390 × 844 y 320 × 568 con Medianoche y movimiento reducido para el lote compacto.

El simulador iPhone 17 Pro con una aplicación de desarrollo y fotos de ejemplo hizo una llamada a un generador de prueba y cero al reabrir. El control comprobó cambios de foto, categoría y base, la ausencia de una pieza, una adición ajena al resultado, la cota de 20 y el borrado. Una sesión adicional abrió el Espejo de la app desde los archivos privados. No se midió calidad de la IA ni rendimiento en un iPhone físico.

En ambos tamaños también se confirmó el envío simulado de siete fotos de ejemplo, una base y seis prendas en dos combinaciones. Tras cancelar y reintentar, se guardó una opción y el historial permaneció sin usos. No se enviaron fotos a un proveedor. Quedan un aviso del navegador de desarrollo por un atributo SVG en las pestañas y una advertencia de Expo sobre 13 paquetes con versiones distintas a las recomendadas.

# Estilista con IA y descripción de prendas — 14/11/2026

Estado: implementado en el árbol de trabajo, solo para desarrollo con el servidor local ([ADR-013](adr/0013-estilista-con-ia.md)). Tres agentes Claude Opus hicieron atributos de prenda, contrato y servidor, e interfaz; el agente principal puso la base de tipos y esquema, revisó los tres diffs y corrigió dos comportamientos: un tipo de otra categoría ya no invalida toda la sugerencia del análisis, y escribir un look nuevo ya no borra la respuesta en pantalla.

- `pnpm typecheck`, `pnpm lint` y `pnpm format:check`: sin errores. `pnpm test`: **127/127**.
- Navegador en `http://localhost:8082`, 375 px, clóset de ejemplo: abrir Estilista desde Mi estilo, pedir «old money», ver la espera con Cancelar y la respuesta con resumen, prendas clave, un look y «Te falta». El look sin calzado que devolvió el proveedor no se mostró. El look pedido quedó guardado en el tablero. Con el servidor apagado, el error de conexión aparece y no se presenta como éxito. Acceso desde Combínala con la prenda fija. Tipo, estampado y corte de una prenda se guardaron en el documento local. Respuesta revisada en Medianoche.
- **Proveedor simulado:** todas las respuestas del recorrido vinieron de un estilista falso inyectado en el servidor local. No hubo ninguna llamada a OpenRouter ni a OpenAI.

- Segunda pasada del mismo día, también con proveedor simulado: a 320 px la hoja no desborda en horizontal. Al cambiar una prenda de un look, la nota de la IA se oculta; guardar ese look no registró uso y «Hoy me lo puse» registró un uso por prenda y cerró la hoja.
- Simulador de iOS (iPhone 17 Pro, iOS 26.5, build de desarrollo): la fila Estilista aparece en Mi estilo y la hoja abre con campo, ejemplos, aviso de privacidad y botón dentro del área segura. No se pidió opinión ahí para no escribir en el clóset guardado en ese simulador.

Sin verificar: calidad, latencia y costo con el modelo real; el esquema ampliado del análisis de foto contra OpenAI; una consulta completa en iOS; Android; teclado y lector de pantalla en las pantallas nuevas.

---

# Verificación de clima y registro asistido — 23/10/2026

Estado: implementación local integrada. Tres agentes GPT-6.1 Sol separaron clima/persistencia, editor/cliente y servidor; el agente principal revisó los archivos, integró la UI y ejecutó la comprobación conjunta.

## Evidencia de esta entrega

- `npm run typecheck`: sin errores.
- `npm test`: **69/69** aprobadas. Incluyen migración v1/v2→v3, caché de ciudad/frescura, timeout/cancelación, validación de fotos, fallos de proveedor, Host/Origin, cuotas y contrato de OpenAI Responses mediante transporte falso.
- `npx expo export --platform all`: bundles web, iOS y Android exportados. No son binarios instalados ni pruebas en teléfono.
- Consulta real con el cliente a Open-Meteo: Ciudad de México, 22.1 °C, sensación 22.3 °C, sin precipitación; dato 2026-10-23T20:00:00Z recibido 20:11:47Z. Estos valores son evidencia puntual, no clima vigente para consultas futuras.
- Navegador en `http://localhost:8082`: buscar ciudad, seleccionar, aplicar automático, ver temperatura/hora/atribución y conservar ciudad/caché al recargar. Cambio a manual de 18 °C y vuelta a automático conservan la configuración manual.
- Alta con `tests/fixtures/photo.png`: no se envía al elegir; botón Analizar muestra propuesta separada. El borrador manual seguía intacto. Se corrigió el nombre, se aplicó blanco reemplazando negro, se guardó y sobrevivió a recarga con foto y color confirmado.
- Se canceló un análisis pendiente sin aplicar una respuesta tardía. Sin clave, el servidor normal devuelve 503 y permite seguir completando a mano.
- Revisión visual en Medianoche a 390×844 y 320×740. Las pruebas de contraste de los cuatro temas siguen aprobadas; no se repitió auditoría visual de todos los temas.

**IA simulada:** la propuesta del recorrido vino de un proveedor temporal inyectado en el servidor, nunca de OpenAI. El proceso falso y los servidores de QA se detuvieron después; el servidor Expo principal en 8081 se conserva. A petición del usuario no se configuró clave ni se hizo inferencia real; precisión, costo, latencia y acceso al modelo de la cuenta siguen sin verificar.

La revisión detectó y corrigió el reemplazo de una caché recién actualizada al aplicar un formulario de clima abierto. El guardado conserva el snapshot más reciente de la misma ciudad. Se revisaron cancelaciones y cambios de foto para que no sobrescriban el formulario.

## Capturas

- [Clima automático real, 390 px](evidence/clima-automatico-390.png).
- [Revisión de atributos con respuesta simulada, 390 px](evidence/ia-revision-simulada-390.png).
- [Error sin clave con formulario conservado, 320 px](evidence/ia-sin-clave-320.png).

## Límites pendientes

- Cámara, permisos, transporte HTTP/HTTPS y persistencia en dispositivos iOS/Android reales. Un teléfono necesita transporte al proxy; loopback no es la IP de la computadora.
- El proxy es solo local, sin cuentas ni autenticación pública. Requiere otra arquitectura de acceso para distribución.
- Calidad del reconocimiento con fotos reales y múltiples tipos de prenda; no se mide con respuestas fijas.
- Caché caducada y red fallida están cubiertas en pruebas del cliente y helpers; no se esperaron tres horas en navegador.
- No se validó utilidad cotidiana ni demanda comercial. Las limitaciones históricas de almacenamiento y dependencias siguen aplicando.

---

# Evaluación del prototipo

Fecha: 23 de octubre de 2026. Proyecto local, sin publicación ni cuentas externas creadas.

## Iteración de textos e ilustraciones

Se retiraron eslóganes, descripciones decorativas, encabezados redundantes y títulos promocionales de los conjuntos. Los agentes Sol 6.1 revisaron el texto, los motivos del recomendador y la integración de imágenes. Se conservaron instrucciones necesarias, errores y advertencias.

Nueve PNG originales generados con `image_gen` sustituyen las siluetas geométricas. Comparten trazo redondo, una tinta, espacios transparentes y caras pequeñas; las referencias fueron las dos imágenes aportadas por el usuario. [Archivos y prompts](../assets/garments/README.md).

- Las ilustraciones adaptan su tinta al tema. Los colores declarados de cada prenda aparecen en muestras separadas. Las fotos tienen una rama de renderizado sin tintado.
- Revisión visual web de Hoy, clóset y vistas de temas; inspección a 390 × 844 y 320 × 740. Medianoche conservó la selección después de recargar.
- TypeScript y las 33 pruebas existentes pasan. La exportación web/iOS/Android incluye los nueve archivos; no demuestra ejecución en un dispositivo nativo.
- Revisión independiente: archivos presentes, transparencia real y tintado compatible con las versiones instaladas. Se corrigieron un encabezado de alternativas vacío y la falta de indicación de foto opcional.
- Son imágenes genéricas por categoría y nombre, sin análisis de fotos. La familia todavía no distingue todos los accesorios, tipos de calzado o prendas completas.

Evidencia: [clóset ilustrado](evidence/closet-ilustrado.jpg) y [Medianoche](evidence/ilustraciones-medianoche.jpg).

## Iteración de onboarding y personalización

La segunda iteración usó los mismos tres agentes GPT-6.1 Sol: componentes, dominio/migración y evaluación de producto. El principal integró el sistema de temas, revisó sus entregas y realizó QA web. Las referencias y criterios están en [diseño y personalización](diseno-personalizacion.md).

Implementado: cuatro pasos con nombre y estilos opcionales, colores preferidos/evitados, ocasión, rotación, cuatro temas, vista compacta/editorial y motivos opcionales. Progreso persistido, edición posterior sin reiniciar el clóset, etiquetas de estilo y varios colores por prenda. La disponibilidad y colores excluidos siguen siendo restricciones del recomendador.

La revisión independiente detectó y se corrigieron tres defectos: el detalle ignoraba preferencias de presentación; un título no tenía contraste en Medianoche; y el editor solo guardaba un color pese a permitir exclusiones sobre varios. La inspección visual también llevó a mejorar contornos de prendas oscuras, la cuadrícula a 320 px y la exposición de estados seleccionados para accesibilidad web.

Verificación de esta iteración:

- **33/33 pruebas:** 20 de dominio, 9 de esquema/migración y 4 de contraste de paletas. Textos principales, secundarios, acciones y etiquetas tienen al menos 4.5:1 sobre las superficies declaradas; esto no sustituye una auditoría completa de accesibilidad.
- **TypeScript y exportación de web/iOS/Android:** pasan; los bundles no prueban ejecución nativa.
- **Onboarding real en web:** elegir tres estilos y rechazar el cuarto; mover un color de favorito a evitado sin duplicarlo; recargar en el paso 3 y recuperar progreso; retroceder conservando elecciones; elegir ocasión, rotación, tema y demo; recargar y conservar nombre, preferencias y presentación.
- **Ruta propia:** completar sin nombre ni estilos, omitir preferencias, iniciar con clóset vacío; crear una prenda blanca/roja etiquetada Minimal, rechazar cero colores, guardar y volver a abrir después de recargar con ambas selecciones y estilo intactos.
- **Temas:** inspección visual de las cuatro apariencias en onboarding y de Medianoche en Hoy, estados vacíos, editor y detalle. Ocultar motivos conserva las advertencias y la vista compacta también en el detalle.
- **Tamaños web:** recorrido principal a 390 × 844, inspección a 320 × 740. No son pruebas en teléfonos físicos.
- **Volver a personalizar:** se completó el recorrido de edición en la demo existente y se conservaron sus 12 prendas disponibles.

Capturas de esta iteración: [elección de estilos](evidence/onboarding-estilos.jpg) y [cuatro temas](evidence/onboarding-temas.jpg).

Se usaron `localhost:8082` y `[::1]:8082` como orígenes de QA separados. La prueba de migración compara todos los campos v1, fotos, prendas no disponibles, preferencias, guardados e historial. La preservación de esos campos se verificó automatizadamente; no se simuló una migración nativa en teléfono.

Las limitaciones de móvil real, almacenamiento, respaldo y dependencias descritas abajo siguen pendientes. Las secciones siguientes conservan la evidencia de la primera entrega.

## Resultado y trabajo de los agentes

Se asignaron tres agentes **GPT-6.1 Sol**, como pidió el usuario. El agente principal revisó las entregas, ejecutó verificaciones independientes, reforzó la persistencia y probó la interfaz en navegador.

| Área | Entrega | Evaluación |
|---|---|---|
| Producto | Hipótesis, alcance, competidores oficiales, piloto y criterios de aceptación | Útil para orientar el aprendizaje. Necesidad, diferenciación y disposición a pagar aún sin validar con personas. |
| App móvil | Expo/React Native, tres secciones, editor de prendas/fotos, cambios, guardados, uso y composición manual | Aceptada como prototipo local. Flujo web comprobado; ejecución en teléfono pendiente. |
| Recomendaciones | Dominio TypeScript separado, reglas deterministas, estados vacíos, intercambio y registro de uso | Aceptado para probar la idea. 16 pruebas; no representa un estilista profesional ni aprendizaje automático. |
| Integración del principal | Validación del documento local, límite agregado web, 4 pruebas de persistencia, revisión y correcciones de UI | 20 pruebas combinadas, revisión visual y recorrido completo en navegador. |

## Correcciones exigidas durante la revisión

1. A 35 °C se priorizaban botines sobre tenis ligeros equivalentes. Se corrigió la puntuación térmica del calzado y se añadió una regresión.
2. Variar únicamente una capa o accesorio podía inflar la aparente diversidad. La selección ahora considera el solapamiento de base y calzado.
3. Los accesorios participaban en la combinación pero no aparecían en la tarjeta. Ahora se muestran y pueden cambiarse.
4. El registro de «hoy» usaba el día UTC. Se cambió al día local del dispositivo.
5. La lectura local aceptaba estructuras internas incompletas. Se valida el esquema antes de hidratar; un documento inválido no se reemplaza con la demo.
6. Los mensajes de guardado aparecían antes de resolver la escritura. Ahora se confirman tras persistir y se muestran los errores; web limita el tamaño total antes de escribir.
7. Un rechazo al registrar un conjunto guardado quedaba oculto detrás del modal. Ahora el aviso queda visible; también se explica que los guardados conservan sus detalles originales.
8. Se alineó React Native con la versión del SDK: `0.83.10`.

## Verificación automatizada

| Comprobación | Resultado | Límite |
|---|---|---|
| `npm run typecheck` | Pasa en el código final | Análisis estático. |
| `npm test` | 20/20: 16 dominio + 4 esquema/serialización | Persistencia de datos puros, no almacenamiento nativo. |
| `npx expo install --check` | Dependencias alineadas | La comprobación final del principal usó el mapa local del SDK por falta de red. |
| `CI=1 EXPO_OFFLINE=1 npx expo export --platform all` | Pasa después de las últimas correcciones | Bundles web (~537 KB), Android (~2.1 MB), iOS (~2 MB). No son binarios firmados ni prueba de ejecución móvil. |

Las pruebas cubren prendas existentes/disponibles, exclusiones, clóset negro, escasez, prenda completa, clima manual, rotación, determinismo, diversidad, intercambio, datos obsoletos, 1,440 prendas y validación local. La prueba de tamaño agregado verifica rechazo antes de escribir; no se forzó la cuota real del navegador.

## Recorrido real en navegador

Ejecutado sobre Expo local a **390 × 844**, con inspección adicional de **320 × 740** y **768 × 1024**. Son dimensiones web, no pruebas en iPhone, Android o iPad.

- Abrir la demo y reconocer sus prendas como ficticias.
- Rechazar 100 °C; aceptar 5 °C, lluvia y trabajo; observar sugerencias distintas.
- Cambiar suéter por camisa y guardar la combinación.
- Comprobar 0 usos después de guardar; registrar uso y comprobar 1.
- Recargar y conservar contexto, guardados y uso.
- Excluir negro; comprobar que sale de las sugerencias.
- Desactivar el único calzado permitido restante; comprobar insuficiencia sin conjuntos inventados.
- Crear «Tenis de prueba» con imagen sintética local; comprobar prenda e imagen después de recargar.
- Rechazar un conjunto manual incompleto; completar camisa + jeans + calzado y guardarlo.
- Desactivar una prenda del conjunto guardado; intentar registrar uso; comprobar rechazo visible y contador sin incremento.

No se observaron excepciones de la app en los registros consultados. Hubo una advertencia de desconexión de Metro durante un reinicio deliberado. Una selección de foto interrumpida por recarga de desarrollo se repitió al terminar los cambios; la prueba posterior completó alta y recarga.

QA utilizó `localhost:8081`. La pestaña entregada usa `127.0.0.1:8081` con demo limpia en otro origen de almacenamiento; no contiene la prenda sintética ni las preferencias alteradas en QA.

Evidencia: [vista móvil](evidence/prototipo-mobile.jpg) y [vista de tablet](evidence/prototipo-tablet.jpg).

## Limitaciones pendientes

- **Móvil real:** cámara, permisos denegados, galería, teclado, archivos tras reiniciar y lector de pantalla. No se ejecutó un simulador nativo.
- **Fotos:** manuales; archivos nativos sin referencias no se limpian todavía. Web tiene almacenamiento acotado.
- **Uso y guardados:** sin deshacer uso ni editar historial; guardados conservan instantáneas. El motor usa la última fecha de cada prenda y la UI conserva hasta 365 registros.
- **Recomendador:** búsqueda acotada y reglas aproximadas. Sin pronóstico, tendencias, reconocimiento de imágenes ni modelo que aprenda gustos. Ciudad/estación son etiquetas manuales.
- **Producto:** no se midió utilidad o disposición a pagar. El compositor selecciona categorías; no es un lienzo libre para arrastrar prendas.
- **Dependencias:** el agente móvil reportó 4 avisos altos de `npm audit` derivados de `node-forge`. El principal verificó `node-forge@1.4.0` bajo Expo CLI y certificados de firma. El [aviso GHSA-86w9-cpqp-85rv](https://github.com/advisories/GHSA-86w9-cpqp-85rv) incluye esa versión y no publica parche a la fecha consultada. No se aplicó el downgrade incompatible sugerido por npm. Reevaluar antes de distribución; no se demostró una vía explotable desde las pantallas del prototipo.

## Siguiente paso recomendado

Abrir esta misma app con Expo en un teléfono y recorrer alta de tres prendas propias, elección, intercambio, uso y cierre/reapertura. Después probar una semana con pocas prendas antes de añadir IA, backend o monetización.

## 23/10/2026 — Interacción móvil y preparación de iPhone

Implementados: transiciones breves con Reducir movimiento, haptics de selección y de escritura confirmada, preferencia opcional de vibración compatible con v3, confirmación antes de descartar una prenda modificada, errores junto a campos y recuperación de cámara bloqueada con Abrir Ajustes.

Verificación ejecutada: 72 tests aprobados; TypeScript sin errores; exportación SDK 55 web/iOS/Android después de corregir la envoltura animada de los controles. La primera ejecución de tests encontró `EPERM` al abrir puertos en el sandbox; la repetición autorizada con servidores simulados de loopback pasó. No hubo llamadas reales a OpenAI.

En navegador `localhost:8082`, Medianoche: nombre vacío, cero colores y cero ocasiones impiden guardar con error junto al campo; editar → cerrar → seguir editando conserva el valor; guardar muestra Prenda guardada y la prenda reaparece al recargar; abrir y cerrar sin cambios no pide confirmación. A 320 px, descartar una edición conserva la prenda original. El clóset de QA pasó de 13 a 14 prendas; el clóset habitual de 8081 no se alteró. Capturas: [error a 390 px](evidence/formulario-error-390.png), [descarte a 390 px](evidence/cambios-sin-guardar-390.png) y [descarte a 320 px](evidence/cambios-sin-guardar-320.png).

El subagente Sol 6.1 revisó código y evaluación de UI/UX; el principal comprobó los recorridos anteriores. Queda como mejora posterior la ubicación del error en la revisión de atributos IA. No se comprobaron VoiceOver, el tacto ni Reducir movimiento con el sistema real.

Para Expo Go de App Store se preparó una copia temporal SDK 54.0.38, React Native 0.81.5 y React 19.1.0. Aprobó compatibilidad de dependencias, TypeScript y exportación iOS. El manifiesto LAN respondió con SDK 54 y la IP correcta. Esto no equivale a ejecución en iPhone ni valida SDK 55 en ese dispositivo. npm informó 5 avisos altos en el proyecto principal y 7 en la copia (1 moderado, 6 altos); no se aplicó una corrección forzada ni se considera lista para distribución.

**Pausa solicitada por el usuario:** todavía no abrió/probó el recorrido en el teléfono. Cámara, permisos, haptics y prendas/fotos después de cerrar Expo Go quedan sin verificar. Se detuvieron los servidores de QA 8082 y preview 8083; el servidor principal previo no se detuvo. Retomar con [prueba de iPhone](prueba-iphone.md), confirmar IP vigente y emitir un QR nuevo. Los planes de [cuentas y datos](cuentas-y-datos.md) y [despliegue](deploy-plan.md) están documentados; no hay servicios cloud implementados ni despliegues realizados.

## 27/10/2026 — Bienvenida, ciudad por ubicación y formulario de prenda

Implementados: bienvenida antes de Tu estilo (no persistida), bloque Clima opcional en Tu rutina, **Usar mi ubicación** con búsqueda por nombre como respaldo ([ADR-005](adr/0005-ubicacion-para-elegir-ciudad.md)), y formulario de prenda con lo esencial primero, nombre opcional y **Más detalles** plegable. Se corrigió el punto recortado del logotipo en el onboarding y el icono de Creativo, que iOS mostraba como emoji.

Entorno: Expo SDK 58, React Native 0.88, instalación con pnpm (el proyecto ya no tenía `package-lock.json`). Se añadió `expo-location ~58.0.19`; `expo install` instaló el paquete, pero falló el paso de añadir el plugin, que se configuró a mano en `app.json`.

- `npm test`: **76/76** aprobadas, con regresiones de ciudad más cercana, variantes de nombre de ciudad, nombre sugerido y abrigo inicial.
- `npm run typecheck`: 51 errores (antes de la entrega: 54), todos previos a esta entrega y ligados a la actualización de SDK (tipos de refs de `ScrollView`/`TextInput`, `fetch` y falta de tipos de Node en `server/` y `tests/`). Ninguno en archivos nuevos.
- Navegador `localhost:8093` (origen de QA aparte), 390 px: bienvenida → Empezar → paso 3 → buscar «Comitán» → elegir Chiapas → terminar con ropa propia → Hoy muestra 23° Comitán automático. Guardar sin color muestra error; Capa exterior inicia en Abrigadora; guardar sin nombre crea «Capa exterior · café».
- Simulador iPhone 15 Pro, iOS 17.5, Expo Go, ubicación simulada en Comitán: bienvenida, onboarding y formulario de prenda. **Usar mi ubicación** muestra el diálogo del sistema; con permiso selecciona «Comitán, Estado de Chiapas, México». Con el permiso revocado muestra el aviso de bloqueo, **Abrir Ajustes** y la búsqueda por nombre.
- Fallos encontrados y corregidos durante la prueba: (1) se usaba primero una posición en caché del simulador (San Francisco); ahora se pide una posición actual y la caché solo es respaldo. (2) iOS devuelve «Comitán de Domínguez», que Open-Meteo no conoce; ahora también se busca la forma corta antes de « de ».

Sin verificar: iPhone físico, Android, el botón **Abrir Ajustes** llevando a Ajustes, textos de permiso de `app.json` (Expo Go muestra los suyos), VoiceOver y tema Medianoche en la bienvenida.

## 27/10/2026 — Tipos y herramientas tras SDK 58

Contexto: el proyecto pasó a Expo SDK 58, React Native 0.88, React 19.3 y TypeScript 6, instalado con pnpm. La persona eligió conservar pnpm.

Cambios:
- Refs de desplazamiento tipadas con `ScrollViewInstance` (React Native 0.88 ya no expone `ScrollView` como clase) en `App.tsx`, `Onboarding.tsx`, `ItemEditor.tsx` y `Sheet.tsx`. El `fetcher` por defecto de Open-Meteo se tipó como `typeof fetch`.
- TypeScript 6 ya no incluye `@types/*` automáticamente: `tsconfig.json` declara `"types": ["node"]` y `@types/node@^24` es dependencia de desarrollo explícita.
- Documentación: AGENTS, CONTRIBUTING, README, ROADMAP e integraciones piden pnpm y `pnpm-lock.yaml`, y citan SDK 58. La guía de iPhone indica que el proyecto abre directamente en Expo Go; la copia SDK 54 y `scripts/prepare-expo-go-preview.mjs` quedan como históricos (el script no se borró).

Comprobaciones:
- `pnpm typecheck`: 0 errores (antes 51).
- `pnpm test`: 76/76.
- `npx expo export --platform all` en una carpeta temporal: bundles web (387 módulos), iOS (1165) y Android (1176). La salida muestra muchos avisos de resolución de un `react-native@0.83.10` sobrante en `node_modules/.pnpm`; no impiden exportar.
- Enlaces relativos de los documentos modificados: todos existen.

Sin verificar: Android en dispositivo o emulador; una instalación limpia con `pnpm install --frozen-lockfile`.


## 27/10/2026 — Estilos Girly y Femenino

Se añadieron los estilos `girly` (Girly) y `feminine` (Femenino) a `STYLE_IDS`, con marcas ♡ y ❀ en Tu estilo. Son etiquetas elegidas por la persona; no se deducen de fotos ni describen su género. El documento sigue en versión 3: añadir valores al catálogo no invalida datos existentes y el esquema los acepta en perfil y prendas.

- `pnpm test`: 77/77, con una regresión de ida y vuelta de los estilos nuevos en perfil y prenda. `pnpm typecheck`: 0 errores.
- Simulador iPhone 15 Pro, Expo Go: Mi estilo → Editar preferencias muestra los ocho estilos en dos columnas; los símbolos se ven como texto, no como emoji.
- Scroll de Agregar prenda: no se reprodujo con arrastres en el simulador ni en web (la hoja mide 719 de 1094 px visibles y se desplaza). La persona confirmó después que funciona; no se cambió código para esto.

## 27/10/2026 — Temas Chicle y Malva

Se añadieron los temas de color Chicle (`bubblegum`, rosa juguetón) y Malva (`mauve`, rosa empolvado) a `THEME_IDS` y a las paletas, con los mismos roles que los temas existentes. Igual que los estilos, el documento sigue en versión 3 y el esquema acepta los nuevos valores. Un tema no cambia la puntuación.

- `pnpm test`: 79/79. Incluye el contraste 4.5:1 de texto, secundario, acción y etiquetas sobre todas las superficies (mínimo calculado: 5.14 en Chicle y 5.37 en Malva), y la ida y vuelta de `themeId: 'bubblegum'`. `pnpm typecheck`: 0 errores.
- Simulador iPhone 15 Pro, Expo Go: vistas previas de ambos temas en Mi estilo; Chicle y Malva aplicados en Mi estilo y Hoy (tarjeta de clima, botones, pestañas e interruptores); Malva también en la hoja Agregar prenda.

Sin verificar: onboarding y Chicle en hojas, y revisión con VoiceOver.

## 27/10/2026 — Perchero en Mi clóset y fotos de ejemplo

Mi clóset dejó la cuadrícula de tarjetas por un perchero (`src/components/ClosetRail.tsx`): prendas colgadas de canto que giran de frente al tocarlas, repisa para calzado y accesorios y panel con disponibilidad y edición. Se quitaron los filtros por categoría de esa pantalla. El clóset de ejemplo cambió a 10 prendas con fotos recortadas de Unsplash (identificadores `demo2-…`, créditos en `assets/demo/README.md`). Los ejemplos guardados antes conservan sus dibujos. El clóset vacío ofrece **Usar clóset de ejemplo**. Sin cambio de esquema.

- Recorte de fondo: macOS con `VNGenerateForegroundInstanceMaskRequest` (Apple Vision). 8 de 10 fotos de prendas quedaron limpias; se descartaron tenis con logo (Nike, Puma, Common Projects) y una foto donde el recorte incluyó una bolsa.
- `pnpm test`: 79/79. `pnpm typecheck`: 0 errores.
- Simulador iPhone 15 Pro, Expo Go, tema Malva: clóset de ejemplo desde el estado vacío, giro de la prenda elegida, selección de calzado en la repisa, panel con disponibilidad y Hoy con las fotos en la sugerencia.
- Navegador `127.0.0.1:8093` con el clóset de ejemplo anterior: el perchero usa dibujos con gancho dibujado.

Sin verificar: VoiceOver sobre el perchero, rendimiento con muchas prendas (no está virtualizado), Android y fotos propias con fondo en el perchero.

Actualización del mismo día: el perchero quedó solo para la bienvenida y el clóset de ejemplo; la ropa propia usa `ClosetGrid` (cuadrícula de fotos). Se probó y descartó un «look en el gancho» en Hoy; Hoy conserva las tarjetas. Typecheck 0 errores y 79/79 tests. Verificado después: en el simulador iPhone 15 Pro, al agregar una prenda propia sin foto Mi clóset cambia a la cuadrícula (filtros con conteo; las fotos de ejemplo se ven en sus cuadros). En web, desde un origen sin datos (`192.168.68.102:8093`), la bienvenida con el perchero animado quedaba en blanco porque `Image.resolveAssetSource` no existe en react-native-web; se corrigió en `demoPhotos.ts` y ahora las prendas giran de frente una tras otra. Sin verificar: VoiceOver sobre el perchero y la cuadrícula, Android, fotos propias reales en la cuadrícula.

## 28/10/2026 — Quitar fondo en el dispositivo y build de desarrollo

Se añadió el módulo local `modules/subject-cutout` (Apple Vision, iOS 17+), el campo opcional `cutoutUri` y la build de desarrollo (`expo-dev-client`, `npx expo run:ios`); decisión en [ADR-006](adr/0006-recorte-de-fondo-en-dispositivo.md). El documento sigue en versión 3, sin migración.

- Herramientas: CocoaPods 1.17 instalado con Homebrew (el Ruby del sistema fallaba al cargar `activesupport`) y plataforma iOS 26.5 descargada para Xcode 26.6.
- `pnpm test`: 80/80, con un test nuevo: el recorte es opcional, conserva la foto original y se rechaza sin ella. `pnpm typecheck`: 0 errores.
- `npx expo run:ios`: compila e instala en los simuladores iPhone 15 Pro (iOS 17.0) y iPhone 17 Pro (iOS 26.5). La bienvenida con el perchero, el onboarding y el clóset de ejemplo funcionan en la build.
- Agregar prenda con una foto de ejemplo de Unsplash (chamarra de mezclilla con fondo negro): aparece **Quitar fondo**, así que el módulo nativo se detecta. Al pulsarlo, Vision responde «Could not create inference context» (código 9) en ambos simuladores, también forzando la CPU. La app conserva la foto original y muestra «No pudimos quitar el fondo de esta foto.». Antes mostraba el error de Vision en inglés con el prefijo de Expo.
- Hallazgo de QA: Metro iniciado con `CI=1` no vigila archivos y sirve un bundle viejo a la app; se documentó en el README.
- Hallazgo de UX: al desaparecer el aviso superior («Preferencias guardadas»), el contenido de Mi clóset subía unos 50 pt; un toque en **Agregar prenda** en ese momento cayó dos veces en **Usar clóset de ejemplo**. Corregido: el aviso flota sobre el contenido, encima de las pestañas, y se cierra al tocarlo. Verificado en el simulador iPhone 17 Pro (iOS 26.5) al guardar un conjunto: el contenido no se mueve al mostrar ni al ocultar el aviso. Sin verificar en web, Medianoche ni VoiceOver.

Sin verificar: el recorte real en un iPhone (calidad, tiempo y memoria), **Usar original** y guardar con recorte, la cuadrícula con un recorte, VoiceOver en los nuevos botones, Android (sin implementación) y la limpieza de recortes sin referencia.

## 28/10/2026 — Prettier, ESLint y separación del front

- Prettier 3.9.10 (`pnpm format`, `pnpm format:check`) y ESLint con `eslint-config-expo` y `eslint-config-prettier` (`pnpm lint`). ESLint encontró 31 problemas; se corrigieron refs leídas o escritas durante el render, estados reiniciados al inicio de efectos y tipos `Array<T>`. Quedan dos excepciones con comentario: la primera actualización del clima al montar y las dependencias del contexto del día.
- `App.tsx` pasó de 1.539 a 69 líneas; `ItemEditor.tsx` de 770 a 190 y `Onboarding.tsx` de 769 a 110, repartidos en `src/screens/`, `src/hooks/`, `src/components/item-editor/` y `src/components/onboarding/` ([ADR-007](adr/0007-estructura-del-front-y-reglas-de-lint.md)). Los límites de arquitectura y de tamaño son errores de lint; se comprobó con un archivo temporal en `src/domain` que importar React o almacenamiento falla.
- `pnpm typecheck`, `pnpm lint` y `pnpm format:check` sin errores; `pnpm test` **80/80**.
- Navegador (Metro web en el puerto 8093, orígenes `localhost`, `127.0.0.1` y `[::1]` para clósets separados): bienvenida y perchero; onboarding completo con límite de 3 estilos, color que pasa de favorito a evitar, reanudación en el paso 4 tras recargar, ropa propia que deja el clóset vacío y modo edición con **Cerrar**; clóset de ejemplo; guardar conjunto, cambiar zapatos, **Lo usé hoy** (guardado 1, uso 1); colores excluyentes en Mi estilo; Mi clóset con perchero y vuelta al inicio al cambiar de pestaña; editor de prendas con error de colores, error de ocasión, **Descartar cambios**, alta guardada y edición sin cambios que cierra directo; tema Medianoche; búsqueda de ciudad en Open-Meteo y clima automático con hora de actualización. Sin errores en consola.

- Simulador iPhone 17 Pro (iOS 26.5) con la build de desarrollo y Metro sirviendo el código nuevo: en Hoy, cambiar los zapatos por botines, **Guardar** dentro de la hoja (muestra «Guardado con los detalles originales») y **Lo usé hoy** (cierra la hoja y las sugerencias rotan). En Mi clóset: perchero; **Agregar prenda** con la foto de ejemplo de la chamarra elegida de la galería («Guardando foto…» mientras abre el selector); **Quitar fondo** muestra «No pudimos quitar el fondo de esta foto.», como se espera en el simulador; cambiar a Capa exterior ajusta el abrigo a Abrigadora y el nombre sugerido; al guardar, la prenda aparece con foto en la cuadrícula y el aviso flota sobre el contenido. Al editarla, un cambio y la X muestran **¿Descartar cambios?**, y descartar cierra sin guardar. **Editar preferencias** recorre los cuatro pasos, muestra Vibración en el último y **Listo** vuelve a Mi estilo con «Preferencias guardadas.». Tras cerrar y abrir la app siguen las 11 prendas y la foto. Los toques en este simulador llegan con retraso: un segundo toque en **Guardar** quitó el conjunto de guardados, que es el comportamiento esperado del botón.

Sin verificar tras la separación: Android, cámara, **Analizar foto** con el servidor local, recorte real en un iPhone, VoiceOver y anchos de 320/390 px.

## 30/10/2026 — Peor caso en Mi clóset

- Selector solo de desarrollo en Mi clóset ([qaCloset.ts](../src/domain/qaCloset.ts), `?closet=` en web): peor caso, vacío, una prenda, 400 prendas y ejemplo editado. Las prendas de prueba no se escriben; el documento del origen de QA siguió con 0 prendas.
- Encontrado y corregido: una foto o recorte que ya no carga dejaba el mosaico vacío (ahora cae al recorte, la foto o el dibujo, y la etiqueta dice «Ilustración genérica»); «1 prendas · 1 disponibles»; con 12 colores se cortaban 4 muestras a 320 px (ahora una fila y «+N»); nombres parecidos perdían el final en una línea (ahora dos).
- Pendiente de decisión: encabezado que cambia de una a dos líneas según el conteo, conteo y **Armar conjunto** en el clóset vacío, nombre sin límite en el esquema y cuadrícula sin virtualizar (unos 0.75 s para 400 prendas en navegador de escritorio, modo desarrollo).
- Navegador (Metro web, puerto 8093) a 320 px, 375 px y escritorio. `pnpm typecheck`, `pnpm lint` y `pnpm format:check` sin errores; `pnpm test` **80/80**.

Sin verificar: tema Medianoche, texto ampliado de iOS, VoiceOver, iPhone y Android.

## Combinar una prenda elegida

En navegador, con un clóset de prueba separado, se verificó elegir Playera blanca, ver dos propuestas, cambiar calzado conservando la playera, guardar y registrar uso. Al marcar los jeans como no disponibles, el flujo pidió una parte de abajo y volvió a la misma playera con propuestas al guardar una pieza nueva. Después de recargar se comprobó la entrada desde la cuadrícula del clóset mixto. [Captura](evidence/combinar-prenda-web.png).

La suite registró 83 pruebas aprobadas. Las regresiones cubren las seis categorías, el límite de candidatas, colores excluidos, disponibilidad y una prenda completa incompatible. Queda pendiente la prueba de este flujo en dispositivo físico.

En el simulador iPhone 15 Pro con iOS 17.5 y Expo Go se abrió Mi clóset, se eligió Playera blanca y se confirmaron dos propuestas. Cambiar zapatos rojos por botines café mantuvo la playera y dejó una sola opción al coincidir ambos conjuntos. [Captura de iOS](evidence/combinar-prenda-ios.png).

## Quiero usarla más

En iPhone 15 Pro simulado con iOS 17.5 y Expo Go, se marcó Playera blanca y se guardó. Hoy ofreció «Volver a usar · Playera blanca» aunque la prenda no aparecía en las tres opciones generales. El acceso abrió dos conjuntos con la playera fija. Al registrar el uso, apareció «Uso registrado» y se retiró el acceso de Hoy. El flujo en un teléfono físico queda pendiente.

## Elección de conjunto con IA

`pnpm test` aprobó 87 pruebas. El servidor simulado aceptó un índice válido, rechazó un índice fuera de la lista y rechazó una solicitud con una foto antes de invocar al proveedor. En iPhone 15 Pro simulado con iOS 17.5 y Expo Go, tocar «Elegir con IA» promovió el conjunto con camisa de mezclilla en lugar del vestido blanco usando una respuesta simulada. TypeScript y lint pasaron. Queda pendiente comparar la calidad de un modelo real y probarlo en teléfono físico.

Se revisó visualmente el gancho en el simulador de iPhone 15 Pro con iOS 17.5 en [Lino](evidence/gancho-lino-ios.png) y [Medianoche](evidence/gancho-medianoche-ios.png). Ambos trazos conservan contraste de al menos 5.9:1 sobre el fondo principal en los seis temas. La configuración de Expo apunta al PNG opaco de 1024 × 1024 y el proyecto nativo local de iOS tiene una copia del recurso. La prueba del icono en la pantalla de inicio requiere instalar una nueva build.

## 9/11/2026 — Objetivo de estilo y foto de la persona

Implementación de [ADR-009](adr/0009-foto-de-persona-y-objetivo-de-estilo.md). `pnpm typecheck`, `pnpm lint` y `pnpm test` (98 pruebas) aprobados.

Recorrido en navegador con Expo web en `localhost:8093`, documento de QA, foto sintética de 1×1 y **respuesta de IA simulada**: Analizar bloqueado sin permiso y sin solicitudes, una solicitud tras aceptar, propuesta aplicada, color excluido ausente de las sugerencias, foto ausente del documento guardado, objetivo conservado tras recargar y aviso de categorías faltantes en Hoy.

Sin verificar: inferencia real con OpenAI (no había clave local), precisión con distintos tonos de piel y luz, cámara y permisos en iPhone o Android, y lector de pantalla.

## 9/11/2026 — Onboarding conversacional y «Próximamente»

`pnpm typecheck`, `pnpm lint`, `pnpm format:check` y `pnpm test` (100 pruebas) aprobados.

Recorrido en navegador con Expo web en `arma.localhost:8093`, origen vacío que se comporta como una build sin servicio de IA, a 390 × 780: bienvenida sin prendas cortadas, cuatro pasos, ciudad visible solo con «Vestirme según el clima», exploración activada con «Cambiar de estilo», reanudar en el paso 4 tras recargar, conjunto de ejemplo sin escribir prendas en el documento, tema Medianoche, clóset vacío tras «Empezar con mi ropa», «Próximamente» en prendas y en Cambiar mi estilo, y edición sin bienvenida.

Sin verificar: VoiceOver, animación y teclado en iPhone o Android, y los otros cuatro temas en los pasos nuevos.

## 9/11/2026 — Tono joven y aviso oculto en tienda

Textos de botones, títulos, estados vacíos y avisos reescritos según la [guía de tono](diseno-personalizacion.md#tono-de-la-app); permisos, privacidad, tono de piel y errores se conservaron. El aviso «Ya mero…» queda limitado a desarrollo y a los perfiles `preview` y `testflight`.

`pnpm typecheck`, `pnpm lint`, `pnpm format:check` y `pnpm test` (100 pruebas) aprobados. Exportación web con `__DEV__` falso: el texto «Ya mero…» no aparece sin la variable y sí con `EXPO_PUBLIC_SHOW_COMING_SOON=1`. Recorrido en navegador en `tono.localhost:8093` a 320 × 640, del onboarding al clóset de ejemplo, Hoy y Cambiar mi estilo: sin controles cortados ni desbordes.

Sin verificar: builds reales de EAS con los perfiles `testflight` y `production`, VoiceOver y la lectura del tono con personas de otras regiones.

## 9/11/2026 — Voz con personajes

Se sustituyó el tono con modismos por una voz cálida a partir del onboarding de referencia: prendas con nombre, burbuja y pregunta separadas, reacción al nombre y botones que avanzan la historia. El aviso de la sección anterior pasó a «Ya casi…».

`pnpm typecheck`, `pnpm lint`, `pnpm format:check` y `pnpm test` (100 pruebas) aprobados. Recorrido en navegador en `voz.localhost:8093` a 390 × 780 con un nombre sintético, del saludo al clóset de ejemplo. Sin verificar: VoiceOver y teléfono real.

## 9/11/2026 — Prueba de colorimetría en el dispositivo

[ADR-010](adr/0010-colorimetria-en-el-dispositivo.md). Se retiró el análisis de foto de persona con IA y se añadió la prueba de nueve comparaciones.

Recorrido en navegador en `color.localhost:8093` a 390 × 780, con una cara sintética dibujada en canvas: permiso de elección, comparaciones, Atrás, «No noto diferencia», resultado, colores sugeridos sin el color excluido, y guardado. Sin solicitudes a la API y sin foto en el documento guardado. Sin verificar: cámara frontal y recorte en iPhone, coherencia del resultado con personas reales, y VoiceOver.

## 9/11/2026 — Hoy como mesa de stickers

Rediseño de Hoy según [la guía](diseno-personalizacion.md#hoy-y-espejo): outfit como stickers, una acción principal, clima en píldora y motivos con la voz de las prendas. Nueve stickers de dibujo nuevos en `assets/garments/stickers/`.

`pnpm typecheck`, `pnpm lint`, `pnpm format:check` y `pnpm test` (102 pruebas) aprobados. Una prueba nueva recorre los motivos que escribe el recomendador y falla si alguno se queda sin voz. `npx expo export --platform all` terminó sin errores e incluyó los nueve stickers; exportar no prueba iOS ni Android.

Recorrido en navegador con Expo web a 375 × 812. En `localhost:8093`, un clóset propio sin fotos: [stickers de dibujo](evidence/hoy-stickers-dibujos-web-375.jpg), cambio de página con los puntos. En `127.0.0.1:8093`, origen vacío con el clóset de ejemplo: [stickers de foto en Lino](evidence/hoy-stickers-lino-web-375.jpg) y [en Medianoche](evidence/hoy-stickers-medianoche-web-375.jpg), disposición con prenda completa y capa, Guardar y quitar sobre la segunda página, Prefiero otro, Hoy me lo puse sin duplicar el registro, hoja de cambio al tocar una prenda, y 320 × 568 sin desborde horizontal. El perchero conserva su fondo de puntos.

Sin verificar: iOS y Android (la sombra usa propiedades distintas en cada uno y el borde de los recortes se dibuja con copias teñidas de la imagen), deslizar con el dedo, recortes y fotos propias de una persona, clima automático en la píldora, la disposición Compacta, los temas Papel, Salvia, Chicle y Malva, outfits con accesorio, VoiceOver y teclado.

## 9/11/2026 — Mi estilo como tablero

Rediseño de Mi estilo según [la guía](diseno-personalizacion.md#mi-estilo-como-tablero): estilos como stickers de palabra, guardados como collages, el selector de colores del onboarding y los temas en una fila. La barra de marca se retiró también de Mi clóset y Mi estilo.

`pnpm typecheck`, `pnpm lint`, `pnpm format:check` y `pnpm test` (102 pruebas) aprobados. No hay pruebas nuevas: el cambio es de presentación.

Recorrido en navegador con Expo web en `127.0.0.1:8093`, clóset de ejemplo y un nombre sintético, a 375 × 812: [tablero en Lino](evidence/mi-estilo-tablero-lino-web-375.jpg) y [en Medianoche](evidence/mi-estilo-tablero-medianoche-web-375.jpg), huecos punteados sin estilos, abrir un guardado, abrir Cambiar mi estilo, abrir Editar preferencias y su paso de colores con el selector compartido, marcar y desmarcar un color con el documento guardado, cambiar de tema, y 320 × 640 sin desborde horizontal. Mi clóset se ve completo sin la barra.

Sin verificar: iOS y Android, deslizar las filas con el dedo, guardados creados a mano o con fotos propias, muchos guardados, los temas Papel, Salvia, Chicle y Malva, VoiceOver y teclado.

## 9/11/2026 — Mi clóset como álbum de stickers

La cuadrícula de ropa propia pasa a ser un álbum de stickers y el clóset vacío usa la burbuja y tres stickers de dibujo, según [la guía](diseno-personalizacion.md#mi-clóset-con-estantes). El perchero del clóset de ejemplo no cambia. La burbuja de Hoy se extrajo a un componente compartido.

`pnpm typecheck`, `pnpm lint`, `pnpm format:check` y `pnpm test` (102 pruebas) aprobados. No hay pruebas nuevas: el cambio es de presentación.

Recorrido en navegador con Expo web en `127.0.0.1:8093` a 375 × 812, con los clósets de prueba de desarrollo: [peor caso](evidence/closet-album-peor-caso-web-375.jpg) con nombres largos y prendas en lavandería, [vacío](evidence/closet-vacio-web-375.jpg) y 400 prendas sin desborde horizontal. Con el clóset de ejemplo más una prenda propia sin foto añadida al documento de QA: stickers de foto recortada con borde, [Medianoche](evidence/closet-album-medianoche-web-375.jpg), filtro por categoría y abrir el editor al tocar. Esa prenda se retiró después y el clóset de ejemplo volvió a mostrar el perchero. Hoy conserva su burbuja.

Observado: en el servidor de desarrollo las fotos recortadas tardan unos segundos en aparecer y, mientras tanto, se ven los nombres sin sticker.

Sin verificar: iOS y Android, fotos propias con y sin recorte, rendimiento del álbum con muchas fotos recortadas en teléfono, los temas Papel, Salvia, Chicle y Malva, VoiceOver y teclado.

## 9/11/2026 — Hojas con la base de stickers

Tu outfit, Cambiar, Combínala, Armar outfit y el editor de prenda siguen [la guía de las hojas](diseno-personalizacion.md#las-hojas). `Sheet` admite una zona fija bajo el título y un pie con la acción principal. Tu outfit y Combínala reutilizan la mesa y las acciones de Hoy, por lo que `OutfitCard.tsx` se eliminó. El álbum de Mi clóset se extrajo a `StickerAlbum.tsx`, que también usan Cambiar y el compositor. En la disposición con capa, la parte de abajo empieza más abajo para no tapar la etiqueta de la capa; el ajuste también aplica a Hoy.

`pnpm typecheck`, `pnpm lint`, `pnpm format:check` y `pnpm test` (102 pruebas) aprobados. No hay pruebas nuevas: el cambio es de presentación y las reglas de intercambio, guardado y uso no cambian.

Recorrido en navegador con Expo web en `127.0.0.1:8093` a 375 × 812 con el clóset de ejemplo:

- Hoy: tocar una prenda abre Cambiar como álbum; elegir otra abre Tu outfit con la prenda cambiada. Una categoría sin alternativas muestra su mensaje.
- Mi estilo: un guardado abre Tu outfit con su aviso.
- [Armar outfit](evidence/hojas-compositor-web-375.jpg): los huecos se llenan al elegir, guardar incompleto dice «Falta elegir calzado.», y guardar completo añade un outfit «Creado por ti» sin registrar uso. Ese outfit se retiró después del documento de QA.
- [Editor](evidence/hojas-editor-web-375.jpg): en una prenda nueva el sticker cambia con la categoría y la etiqueta aparece con el color; guardar sin color lleva al error; cerrar con cambios pregunta en el pie y descartar cierra.
- Combínala: dos ideas con la prenda elegida fija; cerrar un cambio abierto desde la segunda idea vuelve a la segunda.
- Medianoche: [compositor](evidence/hojas-compositor-medianoche-web-375.jpg), editor y [Combínala](evidence/hojas-combinala-medianoche-web-375.jpg).
- A 320 × 568, Combínala no desborda en horizontal; la mesa queda en su altura mínima y las acciones se alcanzan desplazando la hoja.

Sin verificar: iOS y Android (teclado sobre el pie fijo, áreas seguras, deslizar con el dedo), elegir o tomar una foto, quitar fondo y analizar foto en el editor nuevo, fotos propias, un outfit con accesorio, la disposición Compacta, los temas Papel, Salvia, Chicle y Malva, VoiceOver y teclado.

## 9/11/2026 — Onboarding con la base de stickers

La bienvenida y los cuatro pasos siguen [la guía](diseno-personalizacion.md#bienvenida-y-cinco-pasos-con-tenue): prendas que hablan como stickers con carita, burbuja compartida con Hoy, estilos como stickers de palabra y primer outfit como collage. `scripts/garment-stickers.py` genera además `assets/garments/stickers/crew/`; los nueve stickers sin carita salieron idénticos al regenerarlos. El sticker de palabra de Mi estilo se extrajo a `WordSticker.tsx`. Preguntas, opciones, textos y lo que se guarda no cambian.

`pnpm typecheck`, `pnpm lint`, `pnpm format:check` y `pnpm test` (102 pruebas) aprobados. No hay pruebas nuevas: el cambio es de presentación.

`npx expo export --platform all` terminó para web, iOS y Android e incluye los seis stickers nuevos en los tres. Es una exportación, no una prueba en dispositivo.

Recorrido en navegador con Expo web a 375 × 812 en `localhost:8093`, un origen sin datos:

- [Bienvenida](evidence/onboarding-stickers-bienvenida-web-375.jpg) y paso 1 con nombre; la burbuja responde con el nombre y la opción elegida muestra su respuesta.
- [Paso 2](evidence/onboarding-stickers-estilos-web-375.jpg): elegir dos estilos y uno para probar; los textos del pie caben en una línea.
- Paso 3 con el selector de colores, sin cambios.
- [Paso 4](evidence/onboarding-stickers-primer-outfit-web-375.jpg) con el outfit de ejemplo identificado, y en [Medianoche](evidence/onboarding-stickers-primer-outfit-medianoche-web-375.jpg) tras elegir el tema ahí mismo. En Medianoche también se revisaron los pasos 1 y 2.
- Terminar con **Ver el clóset de ejemplo**: entra a Hoy con 10 prendas de ejemplo, los estilos elegidos, Algo nuevo encendido y «Todo listo, Ale.».
- Editar preferencias desde Mi estilo: abre en el paso 1 sin bienvenida y con **Cerrar**. Mi estilo conserva sus stickers de palabra.
- A 320 × 568 el paso 2 no desborda en horizontal; «Lo hago después» pasa a dos líneas.

Sin verificar: iOS y Android (movimiento de la bienvenida y de la burbuja, teclado en el paso 1, áreas seguras), la bienvenida en un tema distinto de Lino, **Vamos con mi ropa**, la ciudad y la ubicación del paso 1, un primer outfit con ropa propia, los temas Papel, Salvia, Chicle y Malva, Reducir movimiento, VoiceOver y teclado.

## 9/11/2026 — Rediseño en el simulador de iOS

Primera revisión nativa del rediseño de stickers. Simulador iPhone 17 Pro con iOS 26.5, build de desarrollo instalada el 28/10/2026 (`com.armatuoutfit.prototype`) conectada a Metro en `localhost:8093`. Se usó el clóset que ya tenía el simulador (10 prendas de ejemplo y una propia con foto con fondo) sin reiniciarlo; no se guardó ninguna prenda ni outfit, y un estilo marcado para la prueba se desmarcó.

Tres fallos que el navegador no mostraba, corregidos:

1. **Fondo de puntos corto.** En álbumes, tablero y franjas con margen interior, los puntos no llegaban al borde derecho ni al final. `Dots` ahora mide su contenedor y dibuja con ese tamaño.
2. **Pie de las hojas pegado al borde inferior.** Dentro de un `Modal` no hay proveedor de áreas seguras, así que `SafeAreaView` no reservaba el indicador de inicio. `Sheet` lee los márgenes fuera del modal y los aplica.
3. **Hoja y teclado.** Con el teclado arriba, la hoja subía bajo la barra de estado, sobraba un hueco entre el pie y el teclado, y el campo de nombre quedaba medio tapado por el botón de guardar. La hoja ya no pasa de la barra de estado, el pie queda pegado al teclado y el campo se desplaza a la vista.

Comprobado después de los arreglos:

- [Hoy](evidence/ios-hoy-stickers-iphone17pro.jpg): borde claro y sombra de los stickers, burbuja y acciones; deslizar con el dedo entre las tres ideas, también empezando sobre una prenda.
- Cambiar: álbum con borde fino y puntos de borde a borde.
- Mi clóset: álbum con recortes, la foto con fondo en su marco, giro y sombra.
- [Editor](evidence/ios-editor-teclado-iphone17pro.jpg): sticker de dibujo, pie fijo, teclado con el campo de nombre visible, cerrar sin cambios.
- Mi estilo: tablero con huecos punteados y un guardado como collage. Tu outfit desde el guardado.
- Editar preferencias: pasos 1 y 2 con la prenda que habla como sticker; [elegir un estilo](evidence/ios-onboarding-estilos-iphone17pro.jpg) lo convierte en sticker con «✓».
- [Armar outfit](evidence/ios-compositor-iphone17pro.jpg): mesa fija con huecos, palomita en la prenda elegida y pie fijo.

`pnpm typecheck`, `pnpm lint`, `pnpm format:check` y `pnpm test` (102 pruebas) aprobados tras los arreglos. En Expo web a 375 × 812, Hoy y Cambiar conservan sus puntos y la hoja no cambia.

Observado: si se toca justo mientras una hoja se abre o se cierra, el toque no hace nada; visto solo con toques automáticos sin pausa.

Sin verificar: Android, un iPhone real, la bienvenida del primer arranque (necesita una instalación sin datos), los pasos 3 y 4 del onboarding, Combínala, Medianoche y los demás temas, elegir o tomar foto y quitar fondo, Reducir movimiento, VoiceOver y Dynamic Type.

## 10/11/2026 — Resto de la revisión en iOS y animación del perchero

Mismo simulador y build que la entrada anterior (iPhone 17 Pro, iOS 26.5, Metro en `localhost:8093`), con el clóset que ya tenía. No se guardó nada; el tema se cambió a Medianoche para la revisión y se devolvió a Lino.

Comprobado:

- [Combínala](evidence/ios-combinala-iphone17pro.jpg): prenda elegida con la etiqueta invertida y deslizar entre las dos ideas dentro de la hoja.
- Onboarding en modo edición, paso 3 (colores) y paso 4 (primer outfit con ropa del clóset, sin etiqueta de ejemplo, y carrusel de temas).
- Medianoche: [paso 4](evidence/ios-onboarding-primer-outfit-medianoche-iphone17pro.jpg) y [Hoy](evidence/ios-hoy-medianoche-iphone17pro.jpg), con el borde claro de los stickers sobre fondo oscuro.

La persona reportó que en su teléfono la animación de la ropa en el clóset «no queda bien». Dos cambios, a partir de lo visto en el simulador y en los registros:

1. **Perchero.** La animación recalculaba el ancho de cada prenda en JavaScript en cada cuadro. Ahora el giro y el desplazamiento son transformaciones con el driver nativo. Al hacerlo, el botón dentro de la vista animada dejó de recibir toques en iOS; se sacó a una vista aparte y volvió a responder. Comprobado con el clóset de prueba «Ejemplo» en iOS y con el clóset de ejemplo en Expo web: elegir otra prenda la gira al frente y actualiza la ficha.
2. **Sombra de los stickers.** iOS avisaba, por cada sticker, de que no podía calcular la sombra de forma eficiente. Los stickers ahora se rasterizan en iOS. A la vista se ven igual de nítidos, con borde y sombra.

La persona confirmó después que se refería al perchero. Con la animación ralentizada a 40 s en el simulador se vio la causa de que se viera mal: las prendas a cada lado de la elegida miraban hacia ella, así que al elegir otra todas las de en medio se volteaban pasando de frente y [se encimaban a medio giro](evidence/ios-perchero-medio-giro-antes-iphone17pro.jpg).

3. **Un solo sentido.** Todas las prendas cuelgan giradas hacia el mismo lado. Al elegir otra giran solo la que sale y la que entra; [las de en medio se deslizan de canto](evidence/ios-perchero-medio-giro-iphone17pro.jpg). Comprobado a cámara lenta en dos momentos del recorrido; la duración volvió a 320 ms.

`pnpm typecheck`, `pnpm lint`, `pnpm format:check` y `pnpm test` (102 pruebas) aprobados.

Sin verificar: cómo se ve y qué tan fluida va en el teléfono de la persona, porque un simulador no mide fluidez; el aviso de iOS sobre la sombra sigue apareciendo aunque el sticker esté rasterizado, así que tampoco sirve de confirmación. Tampoco Android, un iPhone real, la bienvenida del primer arranque, los temas Papel, Salvia, Chicle y Malva, elegir o tomar foto, Reducir movimiento, VoiceOver ni Dynamic Type.

## 10/11/2026 — Clima y ocasión más corta y clóset sin perchero

Tras probar en su teléfono, la persona pidió simplificar Clima y ocasión, quitar las referencias a Open-Meteo, retirar el perchero de Mi clóset y dijo no entender el selector «Actual, Peor caso, 400…».

- **Clima y ocasión**, según [la guía](diseno-personalizacion.md#las-hojas): ocasión primero, pestañas Automático/Manual, temperatura con botones en lugar de campo de texto, y sin ciudad manual ni estación, que no influían en ninguna sugerencia. El documento guardado no cambia de forma y conserva esos dos valores.
- **Open-Meteo**: se quitó de la hoja y del estado del clima en Hoy. Queda un enlace en Mi estilo → Almacenamiento, porque la licencia de los datos pide crédito.
- **Mi clóset**: el clóset de ejemplo usa el mismo álbum de stickers que la ropa propia. Se borraron `ClosetRail.tsx`, `HangingGarment.tsx` y los dibujos teñidos que solo usaba el perchero; el fondo de puntos pasó a `Dots.tsx`.
- **Selector de prueba**: es una herramienta de desarrollo que una app publicada no muestra. Ahora está plegado en una etiqueta «Prueba: Actual» y, al abrirlo, dice que es solo de desarrollo.

`pnpm typecheck`, `pnpm lint`, `pnpm format:check` y `pnpm test` (102 pruebas) aprobados.

Expo web a 375 × 812 en `127.0.0.1:8093`: hoja en [Manual](evidence/clima-ocasion-manual-web-375.jpg), sin desplazamiento; subir y bajar la temperatura; Automático sin ciudad, buscar «Puebla», elegirla y ver [la fila de ciudad y la línea de respaldo](evidence/clima-ocasion-automatico-web-375.jpg); cerrar sin aplicar. [Clóset de ejemplo como álbum](evidence/closet-ejemplo-album-web-375.jpg), selector de prueba plegado y abierto, y enlace de crédito presente en Mi estilo.

Simulador iPhone 17 Pro (iOS 26.5): [hoja en Manual](evidence/ios-clima-ocasion-iphone17pro.jpg); mantener pulsado «+» sube la temperatura de forma continua y se detiene al soltar; el interruptor de lluvia quedó centrado tras un ajuste; se cerró sin aplicar.

Sin verificar: aplicar un cambio de clima automático y ver el estado en Hoy, **Usar mi ubicación** dentro de la hoja nueva, la línea de respaldo desplegada, el clóset de ejemplo y el selector de prueba en iOS, Medianoche y los demás temas, un teléfono real, Android, VoiceOver y teclado.

## 10/11/2026 — Agregar prenda con stickers y muestras

El formulario sigue [la guía](diseno-personalizacion.md#agregar-prenda): la categoría se elige con los dibujos como stickers, los colores con muestras, y el nombre pasa a Más detalles. Sustituye seis chips de categoría, doce de color con texto y un campo de nombre a la vista. Lo que se guarda no cambia.

`pnpm typecheck`, `pnpm lint`, `pnpm format:check` y `pnpm test` (102 pruebas) aprobados.

Expo web a 375 × 812 en `127.0.0.1:8093`: [formulario nuevo](evidence/agregar-prenda-stickers-web-375.jpg); elegir Calzado cambia el sticker de la vista previa; guardar sin color muestra «Elige al menos un color.»; elegir rojo y blanco los marca y la etiqueta dice «Calzado · rojo y blanco»; Más detalles se despliega; cerrar con cambios pregunta y descartar cierra sin guardar.

Simulador iPhone 17 Pro (iOS 26.5): bajo la vista previa, [foto, categoría, colores y Más detalles caben en una pantalla](evidence/ios-agregar-prenda-iphone17pro.jpg); elegir categoría y color los marca; cerrar y descartar no guarda nada.

Sin verificar: escribir el nombre dentro de Más detalles con el teclado en iOS, editar una prenda existente, elegir o tomar foto, Medianoche y los demás temas, un teléfono real, Android, VoiceOver y teclado.

## 10/11/2026 — Mi estilo sin ajustes; hoja Ajustes

Mi estilo queda en lo que describe a la persona, según [la guía](diseno-personalizacion.md#mi-estilo-como-tablero): estilos, guardados y colores. Tema, Vista, Explicaciones, Vibración, la espera para repetir una prenda y el aviso de datos pasan a la hoja **Ajustes**, que se abre con un botón junto al título. El aviso de almacenamiento baja de cinco frases a tres y conserva el crédito de Open-Meteo. Lo que se guarda no cambia.

`pnpm typecheck`, `pnpm lint`, `pnpm format:check` y `pnpm test` (102 pruebas) aprobados.

Expo web con ventana de 375 × 812 en `127.0.0.1:8093` (capturas reducidas por el panel): [Mi estilo](evidence/mi-estilo-sin-ajustes-web-375.jpg) y [la hoja](evidence/ajustes-hoja-web-375.jpg) en Lino; elegir Medianoche cambia la app con la hoja abierta y se revisó Mi estilo en ese tema; elegir 7 días quedó en el documento local (versión 3, mismas prendas y guardados); se devolvieron Lino y 3 días; Escape cierra la hoja; consola sin errores.

Simulador iPhone 17 Pro (iOS 26.5): Mi estilo con el botón junto al título y [la hoja Ajustes](evidence/ios-ajustes-iphone17pro.jpg) hasta el final, con Vibración visible; se cerró sin cambiar nada.

Sin verificar: cambiar un ajuste en iOS, abrir el enlace de crédito, Papel, Salvia, Chicle y Malva, un teléfono real, Android, VoiceOver, teclado y texto ampliado.

## 10/11/2026 — Hoy: menos cosas bajo el botón

Bajo **Hoy me lo puse** había un botón «Otra vuelta», un botón «Elegir con IA» y, con clima automático, un bloque fijo con ciudad, sensación, precipitación, hora del dato y un botón «Actualizar clima». Ahora, según [la guía](diseno-personalizacion.md#hoy-y-espejo): Otra vuelta es una fila con la prenda como sticker; Elegir con IA es un enlace de texto; y el clima solo aparece cuando falta el dato, en una línea con **Actualizar**. La píldora del título sigue diciendo «manual» cuando se usa el respaldo. No cambian las sugerencias ni lo que se guarda.

`pnpm typecheck`, `pnpm lint`, `pnpm format:check` y `pnpm test` (102 pruebas) aprobados.

Expo web a 375 × 812 en `127.0.0.1:8093`, con dos prendas del clóset de ejemplo marcadas para usar más y luego desmarcadas: la fila Otra vuelta abre Combínala con el Vestido blanco fijo; Elegir con IA con el servidor local apagado pasa a «No se pudo consultar la IA.» y se puede reintentar; con Automático en Puebla y las llamadas al servicio de clima bloqueadas desde la consola, la píldora dice «22° manual» y aparece [el aviso con Actualizar](evidence/hoy-bajo-el-boton-sin-clima-web-375.jpg); al desbloquearlas y pulsar Actualizar, la píldora pasa a 24° sin «manual» y el aviso desaparece. [Medianoche con dato reciente](evidence/hoy-bajo-el-boton-medianoche-web-375.jpg). El origen de pruebas volvió a Lino, clima manual y sin prendas marcadas.

Simulador iPhone 17 Pro (iOS 26.5): con clima manual y sin prenda marcada, la pantalla termina en el botón principal. Se marcó «Quiero usarla más» en el Vestido blanco de ejemplo desde el formulario nuevo: [aparece la fila Otra vuelta](evidence/ios-hoy-otra-vuelta-iphone17pro.jpg) y abre Combínala; después se desmarcó y la fila desapareció. De paso quedó comprobado editar una prenda existente con el formulario de stickers y muestras.

Sin verificar: el aviso de clima en Medianoche y en iOS, Elegir con IA con el servidor encendido y en iOS (necesita `EXPO_PUBLIC_AI_API_URL`), Otra vuelta con una foto propia, Papel, Salvia, Chicle y Malva, un teléfono real, Android, VoiceOver, teclado y texto ampliado.

## 10/11/2026 — Revisión de Papel, Salvia, Chicle y Malva

El rediseño de stickers se había revisado en Lino y Medianoche. En los otros cuatro temas los contrastes de texto ya estaban cubiertos por test, y los de puntos, bordes y superficies calculados dan lo mismo que en Lino (entre 1,1 y 1,4), así que la revisión fue visual. Salieron tres cosas:

1. **Marca de los stickers de palabra.** El «✦» y el «✓» iban siempre en el café rojizo de Lino; en Chicle, Salvia y Papel era el único elemento de ese color en la pantalla. Ahora usan el rol `stickerMark` de cada tema. El papel y la palabra no cambian.
2. **Fila de temas en Ajustes.** Abría siempre en Lino, de modo que con Chicle o Malva el tema en uso quedaba fuera de la vista. Ahora abre en el tema elegido.
3. **Interruptores en web.** Apagado no se veía el riel y encendido el botón era verde azulado en cualquier tema. Los seis interruptores usan ahora un componente compartido; en el teléfono no cambia nada.

No se tocó ninguna paleta. Los dibujos de las prendas siguen en su tinta verde en todos los temas, como establece [la guía](diseno-personalizacion.md#hoy-y-espejo).

`pnpm typecheck`, `pnpm lint`, `pnpm format:check` y `pnpm test` (103 pruebas, una nueva para lo que se escribe sobre papel de sticker) aprobados.

Expo web a 375 × 812 en `127.0.0.1:8093`. Chicle: Hoy, Mi clóset, Mi estilo, Colores, Ajustes, Agregar prenda y Clima y ocasión. Papel y Salvia: Hoy y Mi estilo. Malva: Hoy y los pasos 1 y 2 de Editar preferencias. Después de los cambios: [Mi estilo en Chicle](evidence/temas-mi-estilo-chicle-web-375.jpg) con la marca en su rosa, [Ajustes en Chicle](evidence/temas-ajustes-chicle-web-375.jpg) abierto en su tema y con el interruptor corregido, el interruptor de lluvia apagado con riel visible, y Medianoche con la marca sin cambio y la fila abierta en su tema. El origen de pruebas volvió a Lino.

Simulador iPhone 17 Pro (iOS 26.5): se eligió Chicle en Ajustes, se cerró y [al reabrir la fila ya estaba en Chicle](evidence/ios-ajustes-chicle-iphone17pro.jpg); después se devolvió a Lino.

Sin verificar: la marca en su nuevo color en iOS (el clóset del simulador no tiene estilos elegidos), Papel, Salvia y Malva en iOS, las demás hojas en Papel, Salvia y Malva, un teléfono real, Android, VoiceOver, teclado y texto ampliado.

## 10/11/2026 — Los stickers se asientan al aparecer

Cada sticker llega un poco más grande y girado y se asienta, según [la guía](diseno-personalizacion.md#hoy-y-espejo): en la mesa de Hoy y las hojas que la reutilizan, en los primeros doce del álbum y al elegir una prenda en Armar outfit. Es la única animación nueva; no cambia disposición, toques ni datos.

`pnpm typecheck`, `pnpm lint`, `pnpm format:check` y `pnpm test` (103 pruebas) aprobados.

Para verlo a medio camino se alargó la duración a 40 s en la copia de trabajo y después se devolvió a 280 ms. Expo web a 375 × 812 en `127.0.0.1:8093`: [Hoy a medias](evidence/stickers-entrada-a-medias-web-375.jpg), con los tres stickers girados y translúcidos, y el álbum de Mi clóset a medias con los nombres ya en su sitio. A velocidad real: Hoy termina igual que antes y en Armar outfit elegir una prenda y cambiarla por otra deja el sticker asentado en su hueco. El almacenamiento del panel del navegador apareció vacío al empezar, así que el origen de pruebas se rehízo con el onboarding y el clóset de ejemplo; de paso se recorrieron la bienvenida y los cuatro pasos.

Simulador iPhone 17 Pro (iOS 26.5): [Hoy a medias](evidence/ios-stickers-entrada-a-medias-iphone17pro.jpg) con el driver nativo; a velocidad real, tocar un sticker ya asentado abre su hoja Cambiar.

Sin verificar: Reducir movimiento activado, la fluidez real en un teléfono (el simulador no la representa), el álbum y Armar outfit en iOS, un clóset de 400 prendas en el teléfono, Android, VoiceOver y teclado.

## 10/11/2026 — Auditoría de texto en toda la app

Se aplicó a todas las pantallas y hojas el criterio con el que se simplificó Clima y ocasión, ahora escrito en [la guía](diseno-personalizacion.md#texto-e-ilustraciones). No cambia el dominio, lo que se guarda ni ningún aviso de privacidad.

| Dónde | Antes | Ahora |
|---|---|---|
| Onboarding, paso 4 | Temas, Vista, Explicaciones y Vibración; «El ejemplo contiene prendas ficticias.»; «Datos solo en este dispositivo.» | Solo **Tema**. El ejemplo sigue identificado en la etiqueta del collage y en el botón; la frase de datos ya está en la bienvenida y en Ajustes. |
| Colores (onboarding y Mi estilo) | «Elegir un color lo quita del otro grupo.» | Se quitó; cada muestra ya dice «Lo evitas» o «Te gusta». |
| Editor · foto | «Se mostrará sin fondo. La foto original se conserva.» + **Usar original** | Solo el botón **Usar la foto con fondo**. |
| Editor · analizar | Aviso de envío a OpenAI + «Es opcional; puedes completar los datos a mano.»; durante el análisis, «Puedes seguir editando a mano. El análisis no cambiará el formulario.» | Queda el aviso de envío, completo. Durante el análisis, solo **Cancelar análisis**. |
| Editor · revisar análisis | «Todavía no se aplicó al formulario. Corrige lo que haga falta.» y, al pie, «Aplicar reemplaza nombre, categoría y colores. Después debes guardar la prenda.» | «Corrige lo que haga falta antes de aplicarlo.» |
| Editor · Más detalles | «Afinan las sugerencias. Puedes dejarlos como están.» | Se quitó. |
| Cambiar | «En lugar de X. Solo prendas disponibles, sin los colores que evitas.» | «En lugar de X.» Sin opciones: «No hay otra disponible sin los colores que evitas. Agrega una en Mi clóset.», y la parte de los colores solo si la persona evita alguno. |
| Combínala | «X se queda. Toca otra prenda para cambiarla.» | «X se queda.» |
| Tu outfit (guardado) | «Guardado con los detalles originales. Revisa disponibilidad y clima antes de usarlo.» | «Guardado tal como estaba; no considera el clima de hoy.» La disponibilidad se sigue comprobando al confirmar el uso. |
| Hoy sin ideas | Mensaje + «Agrega ropa o ajusta tus gustos y armo otros.» + dos botones | Mensaje + los dos botones, que ya dicen eso. |
| Aviso al elegir el ejemplo | «Listo, ya puedes ver el clóset de ejemplo. Quítalo cuando agregues tu ropa.» | «Listo, este es el clóset de ejemplo.» |
| Colorimetría y Cambiar mi estilo | Dos frases de presentación | Una; «Tu foto no sale del teléfono» se conserva. |

Revisados y sin cambio: bienvenida, pasos 1 a 3, Hoy, Mi clóset y su vacío, Ajustes, Clima y ocasión, Armar outfit, los consejos de la selfie, el aviso de ubicación y los errores de carga y guardado.

`pnpm typecheck`, `pnpm lint`, `pnpm format:check` y `pnpm test` (103 pruebas) aprobados.

Expo web a 375 × 812 en `localhost:8093`, con un origen recién creado: [paso 4 de primera vez](evidence/onboarding-paso4-solo-tema-web-375.jpg), elegir el clóset de ejemplo, Cambiar con y sin opciones, Colores sin la nota, un outfit guardado con su aviso de una línea y el editor de una prenda existente. Simulador iPhone 17 Pro (iOS 26.5): Hoy abre y la hoja Cambiar muestra «En lugar de Camisa de mezclilla.» sobre el álbum.

Sin verificar: los textos del análisis de foto y su revisión (hace falta el servidor local con clave), quitar fondo y **Usar la foto con fondo** (necesita una foto propia en el teléfono), Combínala, Hoy sin ideas, la colorimetría, el paso 4 en iOS, un teléfono real, Android y VoiceOver.

## 10/11/2026 — «Así me visto» con su propia hoja

La auditoría de texto encontró que **Así me visto** abría los cuatro pasos del onboarding solo para cambiar los estilos. Ahora abre una hoja con esos estilos, según [la guía](diseno-personalizacion.md#mi-estilo-como-tablero). **Cambiar mi estilo** deja de repetirlos y queda en el objetivo y la colorimetría; antes permitía más de tres estilos objetivo y ahora aplica el mismo límite que el onboarding (un objetivo guardado con más se conserva y solo deja quitar). El recorrido completo sigue disponible en **Ajustes → Volver a personalizar**. No cambia el formato de los datos.

`pnpm typecheck`, `pnpm lint`, `pnpm format:check` y `pnpm test` (103 pruebas) aprobados.

Expo web a 375 × 812 en `localhost:8093`: [hoja Así me visto](evidence/asi-me-visto-hoja-web-375.jpg) con tres elegidos y el aviso al intentar un cuarto; Guardar deja Urbano y Relajado en el tablero y en el documento local (versión 3, mismas prendas y guardados). Cambiar mi estilo cabe en una pantalla; elegir Clásico y guardar cambia solo el objetivo. [Ajustes](evidence/ajustes-volver-a-personalizar-web-375.jpg) → Volver a personalizar abre el paso 1 y cerrarlo no cambia nada.

Simulador iPhone 17 Pro (iOS 26.5): [la hoja Así me visto](evidence/ios-asi-me-visto-iphone17pro.jpg) abre desde el tablero; se cerró sin guardar.

Sin verificar: guardar estilos y Volver a personalizar en iOS, Cambiar mi estilo en iOS, un objetivo previo con más de tres estilos, un teléfono real, Android y VoiceOver.

## 11/11/2026 — Español e inglés

La app habla español e inglés según [ADR-012](adr/0012-idiomas-con-catalogos-tipados.md). Todo texto visible pasó a `src/i18n/es.ts` y `src/i18n/en.ts`. El dominio devuelve motivos, advertencias y problemas como códigos, y los adaptadores de clima, almacenamiento y análisis devuelven códigos de error. El documento sigue en versión 3: `appearance.language` es opcional y los motivos se siguen guardando como texto. Se añadió `expo-localization` ~58.0.5 con `npx expo install`.

`pnpm typecheck`, `pnpm lint`, `pnpm format:check` y `pnpm test` (107 pruebas) aprobados. Las pruebas nuevas comprueban que cada motivo y advertencia del recomendador se dice en ambos idiomas, que los motivos guardados antes en español se siguen leyendo, que el catálogo inglés tiene la misma forma que el español, que el idioma elegido se guarda y uno desconocido es un error recuperable, la ciudad en el idioma pedido, `Accept-Language` en el servidor y el motivo del rechazo en el cliente. `npx expo export --platform all` generó los bundles web, iOS y Android.

Expo web en `localhost:8093`, con un origen sin datos y el navegador en `es-419`: la bienvenida, los cuatro pasos y Hoy con el clóset de ejemplo salen igual que antes en español, incluidos los motivos. En [Ajustes → Idioma](evidence/idioma-ajustes-ingles-web-375.jpg), English cambia toda la app al momento. En inglés a 375 × 812 se recorrieron Mi estilo, Ajustes, Hoy con y sin prendas, Mi clóset vacío, Agregar prenda (error de color, nombre sugerido, Más detalles y descartar) y los cuatro pasos de Volver a personalizar, con el ejemplo del primer outfit nombrado en inglés. Automático regresó a español y quitó el campo del documento.

Simulador iPhone 17 Pro (iOS 26.5, idiomas `es-419` y `en-MX`): se recompiló la build de desarrollo con `npx expo prebuild --platform ios` y `npx expo run:ios --no-bundler`; CocoaPods necesitó `LANG=en_US.UTF-8`. El proyecto generado incluye `es.lproj` y `en.lproj`. La app abre contra Metro en 8093 con el clóset guardado intacto y en español. Elegir English en [Ajustes](evidence/ios-idioma-ajustes-ingles-iphone17pro.jpg) cambia la app; [Hoy](evidence/ios-hoy-ingles-iphone17pro.jpg) muestra los motivos en inglés y la fecha con la región `en-MX` («Wednesday, 11 November»). Los nombres del clóset de ejemplo siguen en español porque se guardaron así. Automático regresó a español.

Sin verificar: Android, los permisos nativos en inglés, el idioma del sistema en un teléfono, el análisis de foto con el servidor y el backend aparte, la colorimetría y Combínala en inglés, la bienvenida en inglés, Medianoche en inglés y VoiceOver con un texto en otro idioma.

## 16/11/2026 — Agregar prenda desde la cámara

**Agregar prenda** abre ahora una sola pantalla que cambia de estado ([`src/components/capture/`](../src/components/capture/)): la cámara a pantalla completa con la frase «Ponme sobre un fondo liso»; la foto con **Soy** (categoría) y **Mi color**; y «Ya estoy en tu clóset» con Combínala, Agregar otra prenda y Editar detalles. La foto se copia al guardar, no al disparar. El nombre se sugiere y la ocasión empieza en día a día, como en el formulario. **Sin foto** abre el formulario de siempre, que también sigue siendo el editor de una prenda guardada, con quitar fondo y Analizar foto. Combínala es la acción principal solo cuando hay al menos otras dos prendas disponibles. El permiso de cámara se pide al tocar **Permitir cámara**, no al abrir la pantalla. No cambia el formato de los datos.

Se añadió `expo-camera` fijada en 58.0.13, sin micrófono ni lector de códigos en `app.json`. `npx expo install` eligió 58.0.14, pero esa build se cerraba al arrancar en iOS: pide una función de `expo-modules-core` posterior a la 58.0.27 que usa el proyecto. Al actualizar `expo`, quitar la fijación y volver a `npx expo install expo-camera`. El selector del sistema (`expo-image-picker`) se conserva para la galería, el editor y la colorimetría.

`pnpm typecheck`, `pnpm lint`, `pnpm format:check` y `pnpm test` (128 pruebas) aprobados. La prueba nueva comprueba que una prenda creada desde la cámara es válida para el formulario y para el documento en las seis categorías y en ambos idiomas. `npx expo export --platform all` generó los bundles. `npx expo install --check` señala nueve dependencias con versión distinta a la esperada; ninguna cambió en esta entrega.

Expo web a 375 × 812 en `localhost:8093`, con un origen sin datos, el clóset de ejemplo y el tema Lino: la pantalla sin permiso muestra Permitir cámara, Elegir foto y Sin foto; con una imagen sintética entregada al selector por script, guardar sin color muestra «Elige al menos un color.», y con Azul la prenda aparece en el clóset como «Parte de arriba · azul» y Combínala abre la hoja con esa prenda fija.

Simulador iPhone 17 Pro (iOS 26.5), build de desarrollo recompilada con `npx expo prebuild --platform ios` y `npx expo run:ios --no-bundler`, contra Metro en 8093 y con la app en inglés: arranca con el clóset guardado intacto; Add item abre la pantalla sin permiso con Allow camera, Choose photo y No photo dentro de las áreas seguras; Choose photo abre el selector del sistema y una foto de muestra llega a la pantalla con I am y My color. Se cerró sin guardar para no añadir prendas de prueba a ese clóset.

Sin verificar: la cámara en vivo en cualquier plataforma (vista previa, disparo, permiso permitido, denegado y bloqueado; el simulador no tiene cámara), guardar y la pantalla final en iOS, Android, un teléfono real, Repetir foto, Agregar otra prenda, Editar detalles y Sin foto, el error de escritura en la pantalla final, un clóset con menos de tres prendas, los temas distintos de Lino, pantallas más bajas que 812 y VoiceOver.

## 5/12/2026 — Probador con ropa propia, flujo simulado

Segunda entrega del [plan del probador](plan-probador.md), con el rediseño «el espejo» del mismo día: tu foto a pantalla completa, hasta dos chamarras elegidas de entrada, una sola confirmación, una espera que muestra tu foto y una comparación que termina en «Me pongo esta». Vive en [`src/screens/TryOnFlow.tsx`](../src/screens/TryOnFlow.tsx) y [`src/components/try-on/`](../src/components/try-on/). **No hay generación de imágenes.** En desarrollo responde una simulación que devuelve la misma foto con la ficha de la prenda encima y la etiqueta «Simulación»; nada sale del teléfono. Fuera de desarrollo `tryOnRoute` no devuelve ruta y no aparece ninguna entrada. El envío real espera a [ADR-014](adr/0014-probador-con-foto-de-la-persona.md), que está en propuesta. No cambia el formato de los datos ni las dependencias.

Se entra desde la bienvenida («Probar con mi ropa»), desde una tarjeta en Hoy bajo la acción principal y desde el detalle de una capa con foto («Ver cómo me queda»). Con dos chamarras para comparar, la tarjeta pregunta por sus colores («¿Café o verde?»). Las fotos de la sesión van a la caché privada de la app y se borran al cerrar y al arrancar. Una petición cancelada, sin red o con tiempo agotado conserva su clave de operación para el reintento.

`pnpm typecheck`, `pnpm lint`, `pnpm format:check` y `pnpm test` (150 pruebas, 17 en [`tests/try-on.test.ts`](../tests/try-on.test.ts)) aprobados. Comprueban qué prendas se pueden probar; que las sugerencias respetan los colores excluidos y el orden de Hoy; que la foto va primero y se puede cambiar sin perder la elección; que se eligen dos como mucho; que nada se envía sin confirmar y una confirmación cubre ambas; que un segundo toque no inicia otra petición; que la primera imagen se puede abrir mientras llega la segunda; que cada imagen parte de la foto original; que una foto nueva descarta los resultados anteriores; que una respuesta tardía se ignora; qué errores conservan la clave; que ninguna foto del clóset cuenta como archivo de la sesión, y que ambos idiomas dicen cada error.

Expo web en `localhost:8093`, tema Lino a 375 × 812, con fotos de ejemplo de Unsplash entregadas al selector por script (no se guardaron en el repositorio): con un clóset de prueba escrito en ese origen, Hoy muestra la tarjeta «¿Café o verde?» bajo «Hoy me lo puse»; el probador abre en «Tu foto», pasa a «Elige hasta dos» con ambas chamarras marcadas 1 y 2, confirma una sola vez en «Modo de prueba», dos toques seguidos en «Simular resultado» inician una sola espera, y la comparación alterna entre «Mi foto» y cada chamarra, con «Lado a lado» y «Una a una». Añadir una tercera prenda fotografiada sustituye a la primera elegida y solo se confirma esa. Cancelar con una imagen ya hecha vuelve a la comparación. «Cambiar foto» muestra la foto actual con «Usar esta foto». «Me pongo esta» abre Combínala con esa prenda fija. Desde el detalle de una chamarra abre con solo esa elegida. Desde la bienvenida con el clóset vacío pide fotografiar una chamarra y al cerrar vuelve a la bienvenida sin tocar el documento. En Medianoche a 320 × 568 se revisaron Hoy, «Tu foto», «Elige hasta dos» y el error de `?tryon=quota` en la confirmación. El origen se dejó como estaba, sin prendas.

Simulador iPhone 17 Pro (iOS 26.5), build de desarrollo ya instalada contra Metro en 8093, app en inglés y clóset guardado: la tarjeta aparece en Hoy; «Your photo» muestra la guía de encuadre y a Chama; el selector del sistema entrega una foto de muestra; «Pick up to two» ofrece la capa propia con su foto; confirmación, espera y [comparación](evidence/ios-probador-comparar-simulacion-iphone17pro.jpg) funcionan, y «I’ll wear this one» abre Style it con esa prenda fija. Con el probador abierto había 1 archivo en `Library/Caches/try-on`; al cerrar, 0. El documento guardado siguió con sus 11 prendas, su conjunto y sus dos usos.

Sin verificar: generación real con cualquier modelo, costo y espera; la cámara (el simulador no tiene); permiso de cámara denegado y bloqueado; un teléfono real; Android; VoiceOver y texto grande; los temas Papel, Salvia, Chicle y Malva; cierre forzado a media sesión y la limpieza al arrancar; «Lado a lado», una segunda chamarra y la entrada desde la bienvenida en iOS; una foto apaisada; en web, el selector de archivos que no avisa al cancelar deja los botones de foto apagados hasta cerrar el probador. En el simulador, con el aviso de clóset de ejemplo, la tarjeta de Hoy queda a medias sobre la barra de pestañas y hay que desplazar.

## 5/12/2026 — Las fotos del clóset sobreviven a un cambio de contenedor

El documento guardaba la ruta absoluta de cada foto. En el simulador iPhone 17 Pro apuntaba al contenedor `F2A858AE…` mientras la app vivía en `15DBA87D…`: el archivo estaba en `Documents/wardrobe`, pero la prenda propia «Capa exterior · azul» mostraba el dibujo genérico. Ahora se guarda `wardrobe/<archivo>` y la ruta se resuelve al leer ([ADR-002](adr/0002-persistencia-local.md#referencia-de-las-fotos-corrección-del-5122026)); las rutas absolutas de documentos anteriores se resuelven igual. La versión del documento sigue en 3.

`pnpm typecheck`, `pnpm lint`, `pnpm format:check` y `pnpm test` aprobados, con 5 pruebas nuevas en [`tests/photo-refs.test.ts`](../tests/photo-refs.test.ts). Comprueban la ida y vuelta entre ruta absoluta de otro contenedor, referencia guardada y ruta del contenedor actual; que el documento convertido sigue siendo un v3 válido e idéntico salvo esas dos direcciones, también dentro de los conjuntos guardados; que un documento anterior se lee sin convertirlo antes; y que una data URI, una ruta fuera de `wardrobe`, un clóset vacío y las prendas sin foto no se tocan.

Simulador iPhone 17 Pro (iOS 26.5), build de desarrollo ya instalada contra Metro en 8093, con una copia previa del almacenamiento fuera del repositorio: al abrir con el código nuevo, «Capa exterior · azul» [muestra su foto](evidence/ios-closet-foto-recuperada-iphone17pro.jpg) en Mi clóset. El documento guardado pasó de la ruta absoluta a `wardrobe/1793213401060-mdpeps6nlka.jpg`, con las mismas 11 prendas, el mismo conjunto guardado y los 5 archivos de `Documents/wardrobe`. Tras cerrar y abrir de nuevo la app, la foto sigue ahí. En esa comparación aparece además un uso registrado a las 20:17:13 UTC (camisa de mezclilla, jeans y zapatos rojos), anterior a cargar el código nuevo y ajeno a este cambio.

Sin verificar: una actualización real por TestFlight o una reinstalación en un teléfono, Android, una prenda con recorte sin fondo (`cutoutUri`) en un dispositivo, y la lectura de un documento nuevo por una build anterior.


## 6/12/2026 — Probador con cuenta de Apple y cliente del backend

El titular eligió el inicio de sesión con Apple para las testers. La app ya tiene la cuenta opcional (`src/account/`), el cliente de `POST /api/try-ons`, la reducción de fotos en el teléfono y la cuenta en Ajustes ([detalle](integraciones.md#probador-con-cuenta)). Dependencias nuevas: `expo-apple-authentication`, `expo-secure-store`, `expo-crypto`, `expo-image-manipulator` (fijada en 58.0.15: la 58.0.16 cierra la app al arrancar por un símbolo de `ExpoModulesJSI` que `expo` 58.0.20 no tiene) y `@supabase/auth-js`, solo el cliente de autenticación.

`pnpm typecheck`, `pnpm lint`, `pnpm format:check` y `pnpm test` aprobados: 158 pruebas, 8 nuevas en [`tests/try-on-remote.test.ts`](../tests/try-on-remote.test.ts), con `fetch` simulado y valores sintéticos. Comprueban qué estado de `/api/status` cuenta como ruta, que cada envío lleva sesión, clave de operación y las dos fotos (la de la persona preparada una sola vez), que sin sesión o con una foto ilegible no se envía nada, el mapa de errores del API y si cada uno conserva la clave, red caída, tiempo agotado y cancelación, la configuración de la nube y la eliminación de cuenta.

Navegador, Expo web en 8093 a 1024 px: sin inicio con Apple, el probador sigue en simulación, con su aviso de siempre, y la app ya no consulta el backend.

Simulador iPhone 17 Pro (iOS 26.5), build de desarrollo recompilada con `xcodebuild` (`expo run:ios` pidió certificados de firma tras añadir el permiso de Sign in with Apple), contra el backend local de la rama `claude/probador-try-ons-087882` con el probador encendido y proveedor simulado, y un Supabase inexistente. La app leyó `/api/status`; la confirmación muestra el aviso del servidor de prueba y [«Continuar con Apple»](evidence/ios-probador-continuar-con-apple-iphone17pro.jpg) en lugar de Enviar. Al tocarlo, iOS pidió iniciar sesión con una cuenta de Apple en Configuración (el simulador no tiene ninguna); al cerrar ese aviso la app dijo «No se pudo iniciar sesión» y dejó reintentar. Como «foto de la persona» se usó un paisaje de la fototeca del simulador. El documento del clóset quedó idéntico al respaldo previo y no quedaron archivos en `try-on/` ni en la caché del manipulador.

Sin verificar: un inicio de sesión real (no hay proyecto de Supabase ni cuenta de Apple Developer, y la app firmada para el simulador no lleva el permiso), cualquier envío al API, la reducción de una foto real de 12 MP y que salga sin metadatos, eliminar la cuenta, la renovación de la sesión, un teléfono real, Android, VoiceOver y los otros temas. El botón de Apple muestra su texto en el idioma del sistema, no en el de la app.

## 8/12/2026 — Nombre Tenue, fantasma como marca, eliminar prenda y Hoy más limpio

La app se llama Tenue y su icono es un fantasma que se desvanece, con variante clara y oscura en iOS. La marca dentro de la app usa el mismo fantasma. Se puede eliminar una prenda desde su editor, con una confirmación que dice cuántos outfits guardados se van con ella. Un cambio de prenda hecho en Hoy se queda en la página de esa idea. En Hoy las prendas con foto van sin etiqueta de nombre, los puntos de página ya no llevan contador, Mi clóset no muestra la línea de conteo y los avisos flotantes duran 3,5 s en lugar de 6,5 s.

`pnpm typecheck`, `pnpm lint`, `pnpm format:check` y `pnpm test` aprobados: 165 pruebas, 7 nuevas en [`tests/closet-actions.test.ts`](../tests/closet-actions.test.ts). Comprueban que eliminar una prenda solo quita esa prenda y los guardados que la contienen, que el historial, las preferencias y el resto del clóset quedan iguales, que un clóset vacío se guarda y se lee, y que un cambio en Hoy ocupa el lugar de su idea salvo que repita otra página.

Navegador, Expo web en 8093 a 375 px, con el clóset de ejemplo en un almacenamiento separado: la bienvenida muestra «Tenue»; al cambiar los zapatos de la primera idea, la hoja se cierra y la idea muestra los botines sin salir de Hoy; al eliminar «Top negro» el clóset pasa de 10 a 9 prendas, también en el documento guardado, y aparece el aviso; el fantasma se ve en la cabecera del onboarding.

Simulador iPhone 17 Pro (iOS 26.5), build de desarrollo recompilada: el icono Niebla y el nombre «Tenue» aparecen en la pantalla de inicio, la app abre, y Hoy se ve sin etiquetas ni contador con el tema Chicle. Solo se miró: no se tocó nada que escriba en ese clóset.

Sin verificar: eliminar una prenda y cambiarla en Hoy en iOS o Android; el fantasma de la pantalla de carga en nativo; el icono Crepúsculo a la vista (la build lo incluye, pero la pantalla de inicio del simulador usa iconos claros); Android; un iPhone físico; lector de pantalla. En móvil, la foto de una prenda eliminada queda como archivo sin referencia.

## 9/12/2026 — Primera build para TestFlight, versión 1.0.0 y pantalla de arranque

La primera build de iOS en EAS falló al instalar dependencias: EAS usa pnpm 11, que rechaza los scripts de instalación sin decidir de `esbuild` y `unrs-resolver`. [pnpm-workspace.yaml](../pnpm-workspace.yaml) los deja apagados; la instalación se probó con pnpm 10, 11 y 12 en una copia del proyecto, sin cambios en el lockfile. La build 4 (0.1.0) terminó en EAS y el titular la subió a App Store Connect con `xcrun altool`, porque la cola de envíos de EAS iba en unos 59 minutos; quedó en «Procesando».

Después, la versión pasó a 1.0.0, la misma de la app creada en App Store Connect, y se añadió la pantalla de arranque con `expo-splash-screen` 58.0.11, fijada en la versión que trae el SDK. La pantalla se mantiene hasta que se lee el clóset guardado, con un límite de 4 s.

`pnpm typecheck`, `pnpm lint`, `pnpm format:check` y `pnpm test` aprobados (165 pruebas). Navegador, Expo web en 8093: la bienvenida abre igual. Simulador iPhone 17 Pro (iOS 26.5), build de desarrollo recompilada con `xcodebuild`: se instaló como app nueva (`mx.rafaleon.outfit`, clóset vacío) junto a la anterior, que conserva el clóset del titular; al cargar el bundle se ve el fantasma marino sobre el fondo hueso y luego la bienvenida de Tenue.

Sin verificar: la pantalla de arranque en una build de release (en desarrollo convive con la carga del bundle), en un iPhone físico y en Android.

## 9/12/2026 — Onboarding guiado por Tenue

El onboarding pasó de cuatro pasos con prendas que hablan (Tere, Cami, Chama, Teni) a cinco guiados por Tenue, el fantasma del icono, a partir de la maqueta aprobada por el titular: nombre, tema, ocasión, colores y con qué ropa empezar. Tenue toma el acento de cada tema y cambia de expresión. Los estilos se quedan en Mi estilo, y no se pregunta género ni ciudad. Los colores son tarjetas grandes del propio color. Mi clóset vacío muestra a Tenue con el primer paso, tres huecos y **+ Agregar prenda** con un borde que cambia de color. Guardar una prenda muestra las seis categorías con su dibujo y no elige ninguna por defecto. La colorimetría también habla con Tenue.

`pnpm typecheck`, `pnpm lint`, `pnpm format:check` y `pnpm test` aprobados (165 pruebas). [`tests/storage.test.ts`](../tests/storage.test.ts) ahora acepta el paso 4 guardado y rechaza 5 y -1.

Navegador, Expo web en 8093 a 375 px, con almacenamiento nuevo: bienvenida con Tenue terracota (Lino); paso 1 con nombre; paso 2, al elegir Medianoche, la pantalla y Tenue pasan a lavanda en el acto; paso 3 con las cinco ocasiones; paso 4 con las tarjetas de color; paso 5 con las dos tarjetas; **Con mi ropa** lleva a Mi clóset vacío, donde el borde del botón cambia de color (leído en tres momentos: lavanda, blanco y salvia). Se corrigió que los puntos del fondo se vieran encima de Tenue en web.

Simulador iPhone 17 Pro (iOS 26.5), build de desarrollo recompilada después de que el titular aceptara la licencia de Xcode 27.2, con un clóset de prueba vacío y el tema Medianoche: Mi clóset vacío con Tenue lavanda, los tres huecos y el botón con borde animado; el editor sin foto con la cuadrícula de seis categorías; las tarjetas de color en Mi estilo. No se repitió el onboarding en iOS para no borrar ese clóset.

Sin verificar: la pantalla de guardar prenda con una foto; el onboarding completo en iOS; Android; lector de pantalla.

## 10/12/2026 — Guardarropa de Tenue

Tenue se viste con 14 capas transparentes para 12 tipos de prenda; el [guardarropa de Tenue](guardarropa-tenue.md) explica cuáles y cuándo se usan, y los prompts quedan en [PROMPTS.md](../assets/garments/tenue-vestido/PROMPTS.md). El cuerpo sigue tomando el acento del tema y la ropa conserva su tela.

`pnpm typecheck`, `pnpm lint`, `pnpm format:check` y `pnpm test` aprobados (165 pruebas). Navegador, Expo web en 8093 a 390 px, con almacenamiento nuevo: en el paso de tema Tenue lleva la camisa de popelina; en **Agregar prenda → Sin foto → Más detalles**, al elegir Playera aparece Tenue con la playera blanca junto a los tipos. No se guardó ninguna prenda.

Sin verificar: las capas en el simulador o en un iPhone; las variantes por color (playera negra, vestido de mezclilla) dentro de la app; Android; lector de pantalla.

## 10/12/2026 — Niebla por defecto, último paso destacado y calzado opcional

Tras probar la build 1.0.0 (6) en TestFlight, el titular pidió un tema por defecto con Tenue en azul, una línea juguetona en la bienvenida, destacar **Con mi ropa** y que el calzado sea opcional. Se añadió el tema Niebla (el marino `#1D2D55` del icono sobre el hueso `#F4F2ED` del arranque), primero en la lista y por defecto en documentos nuevos; quien ya eligió tema lo conserva. La bienvenida suma «(Y pronto, mucho más. Palabra de fantasma.)». En el último paso, **Con mi ropa** lleva la insignia «Recomendado», a Tenue con camisa, un borde que cambia de color y «Que empiece la magia →»; el clóset de ejemplo queda como opción más discreta. El borde animado ahora pasa por el gris claro del tema para notarse también en Niebla. El calzado es opcional en el recomendador, el estilista y el compositor manual ([ADR-015](adr/0015-calzado-opcional.md)).

`pnpm typecheck`, `pnpm lint`, `pnpm format:check` y `pnpm test` aprobados (167 pruebas; nuevas: una base sin calzado sale sola y con calzado en el clóset siempre lo lleva; sin calzado no se avisa de lluvia en el calzado; Niebla cumple 4.5:1 en sus superficies).

Navegador, Expo web en 8093 a 390 px, con un almacenamiento nuevo de QA: la bienvenida y el paso de tema abren en Niebla con Tenue marino; el último paso muestra la tarjeta destacada y su borde pasa de marino a pizarra y a gris; Mi clóset vacío dice «0 de 2» con el calzado como opcional; con solo una parte de arriba y una de abajo sin foto, Hoy propone el outfit sin calzado.

Sin verificar: en iPhone; el borde con Reducir movimiento; Android; lector de pantalla. Queda pendiente la pregunta de estilo de vida (varias ocasiones), que el titular quiere explorar antes de cambiar lo que se guarda.

## 10/12/2026 — Rutina en el onboarding y plan del día en Hoy

Implementación de la especificación del titular ([ADR-016](adr/0016-rutina-y-plan-del-dia.md)). El paso 3 del onboarding pide la rutina con ocho actividades en una cuadrícula, cada una con Tenue vestido; Hoy cambia el plan desde su píldora, con la rutina primero y **Ver todos los planes**; Mi estilo suma **Mi rutina**. El plan solo vale en su fecha local, y [`useLocalDay`](../src/hooks/useLocalDay.ts) relee la fecha al volver al primer plano y a medianoche.

`pnpm typecheck`, `pnpm lint`, `pnpm format:check` y `pnpm test` aprobados (182 pruebas). [`tests/lifestyle.test.ts`](../tests/lifestyle.test.ts) cubre el mapeo a ocasiones, el orden y los duplicados de la rutina, fechas locales e imposibles, el plan del mismo día, el regreso días después (la boda del sábado no sigue el miércoles), la única actividad habitual (salvo Eventos), la migración desde cada ocasión, un clóset vacío, la ida y vuelta del documento, datos inválidos como error recuperable, que elegir un plan no toca rutina, prendas ni historial, y que los límites del recomendador se mantienen.

Navegador, Expo web en 8093 con un almacenamiento nuevo de QA, a 390 px en Niebla y español: el paso 3 sin selección ofrece **Continuar**; al marcar En casa, Ejercicio, Pendientes y Salidas cambia a **Así es mi semana** y se guarda la rutina. Con el clóset de ejemplo, Hoy abre en «Día a día»; la hoja muestra los cuatro planes y, al expandir, los ocho; elegir Eventos cambia la píldora y el outfit (vestido), guarda el plan con la fecha de hoy, deja la rutina igual y no registra uso. Al recargar sigue Eventos; con la fecha del plan movida al sábado anterior, Hoy vuelve a «Día a día» sin preguntar. Mi rutina muestra la misma selección. A 320 px en Medianoche e inglés, la hoja y el estado seleccionado se leen bien; cerrar sin guardar no cambia el plan.

Sin verificar: el cambio de día con la app abierta a medianoche y al volver de segundo plano (solo hay pruebas de las funciones puras); el simulador o un iPhone; VoiceOver y texto grande; Android. La burbuja de Hoy («Vamos bien para…») sigue nombrando la ocasión, no el plan.

## 17/12/2026 — Fotos del clóset y aviso del probador

Pasaron `pnpm typecheck`, `pnpm lint`, `pnpm format:check`, las 204 pruebas de `pnpm test` y `pnpm exec expo export --platform all` (web, iOS y Android). La exportación local no es un build firmado.

En Chromium con Expo web en `localhost:8186`, perfil temporal a 390 × 844, se abrió la [guía para elegir foto](evidence/probador-guia-web-390.png), se eligió una imagen de ejemplo, se ajustó y restableció el encuadre y se abrió el selector de prendas. En [captura por lote](evidence/captura-lote-web-390.png) se seleccionaron dos fotos de ejemplo. No hubo solicitudes de análisis hasta pulsar la acción. Dos respuestas simuladas preseleccionaron nombre, categoría y color. Tras confirmar cada prenda, guardar y recargar, ambas seguían en Mi clóset.

Se montó el componente real de confirmación con imágenes de ejemplo, sesión y ruta ficticias, sin enviar fotos. Se revisaron [dos fotos en Niebla](evidence/probador-aviso-web-390.png) y [el final del aviso en Medianoche](evidence/probador-aviso-medianoche-web-320.png) con 13 fotos a 320 × 568 en inglés. Se comprobó el desplazamiento hasta el botón y la acción de volver.

Sin verificar en esta revisión: iPhone, Android, permisos nativos, lector de pantalla, inicio de sesión con Apple, guardado de la foto base en móvil y generación con proveedores reales. El build 14 de EAS corresponde a `307eb90`, anterior a este ajuste del aviso.

## 17/12/2026 — Estadísticas opcionales para la beta

- Chromium con Expo web en `localhost:8191`, identificador ficticio y peticiones interceptadas. A 390 × 844 se aceptó el [aviso](evidence/posthog-aviso-web-390.png), se completó el onboarding y se registraron las entradas al clóset y a Mi estilo. Tras retirar el permiso y recargar no se recibieron eventos. A 320 × 568 el rechazo produjo cero eventos durante el mismo recorrido. Se activó la opción desde [Ajustes](evidence/posthog-ajustes-web-320.png) y se verificó que persistió al recargar.
- Prueba de conexión independiente con el adaptador local. En el proyecto Tenue de PostHog aparecieron dos eventos sintéticos `integration_check`. El segundo envío verificó también la respuesta de Capture v1 por identificador. Ninguno contenía datos del clóset.
- 209 pruebas aprobadas, TypeScript y lint en verde. Exportación local web, iOS y Android con identificador de prueba. Sin compilación firmada ni validación de estas estadísticas en dispositivo o TestFlight.

## 17/12/2026 — Selección de categorías con un gesto

- Expo web en `http://localhost:8198/?closet=worst`, datos de prueba de solo lectura. A 390 × 844 en Niebla, al arrastrar por la derecha desde Parte de arriba hasta Capa exterior y soltar, se mostraron las dos prendas de esa categoría. Al reabrir el menú, la palomita estaba en Capa exterior.
- A 320 × 568, al soltar fuera de las filas el menú permaneció abierto. Al arrastrar por la izquierda hasta Parte de abajo apareció Jeans rectos. En Medianoche e inglés se revisaron los conteos y se eligió Shoes con Enter. A 568 × 320 se recorrió la lista desplazable y se eligió Accessory.
- Pasaron `pnpm typecheck`, `pnpm lint`, `pnpm format:check` y las 216 pruebas de `pnpm test`. Exportación local con `pnpm exec expo export --platform all` para web, Android e iOS.
- Pendiente comprobar el gesto en un dispositivo, la vibración, Reducir movimiento y lector de pantalla. Las comprobaciones en navegador usaron ratón y teclado.

## 17/12/2026 — Espejo, Clóset y envío con siete fotos

- La [compilación 15 de iOS](https://expo.dev/accounts/rafaelleonal/projects/arma-tu-outfit/builds/c80af76c-0864-48f4-b797-118ce8baed2f) se preparó desde una copia de `307eb90` con los cambios de probador, privacidad y estadísticas opcionales. Quedó fuera el trabajo simultáneo del menú de categorías. Se verificaron `pnpm typecheck`, `pnpm lint`, `pnpm format:check`, las 216 pruebas de `pnpm test` y `pnpm exec expo export --platform all`. La consulta de estado de Supabase y de la ruta del probador pasó sin enviar imágenes.
- Chromium con Expo web en `localhost:8192`, datos de ejemplo y servicio simulado. Niebla a 390 × 844 y Medianoche a 320 × 568. Se probó deslizar el calzado, pasar de Espejo a [Clóset](evidence/closet-probador-web-15.png), mezclar, volver desde la confirmación, [cancelar la espera](evidence/espera-web-15.png), reintentar y [comparar dos opciones](evidence/comparar-web-15.png). Con siete fotos se guardó una combinación de tres prendas sin registrar uso. También se comprobó que el guardado persiste al recargar.
- Simulador de iPhone 17 con iOS 26.5 y cliente de desarrollo. [Espejo](evidence/espejo-simulador-15.png) con datos de ejemplo. En una prueba separada del cliente remoto se procesaron JPEG sintéticos de 3024 × 4032 px. Se usaron el decodificador, la recodificación y la escritura en caché nativos, con transporte y respuesta simulados. Se obtuvo una imagen de 1152 × 1536 px y una preparación activa como máximo con 3, 7 (2 × 3 y 3 × 2 prendas más la base) y 13 fotos. No se midió el pico de memoria ni se obtuvo un informe del cierre anterior.
- EAS marcó el [envío a Apple](https://expo.dev/accounts/rafaelleonal/projects/arma-tu-outfit/submissions/7efc9f93-6dc8-4bd8-b78d-6f2fbe53c6cf) como terminado. Quedan por verificar en el iPhone la disponibilidad en TestFlight, el inicio con Apple y la generación real. No se enviaron invitaciones. Android solo se exportó.

## 17/12/2026 — Onboarding con una escena continua

- Expo web de desarrollo en `localhost:8201`, con nombre de prueba y clóset de ejemplo. Se revisaron la bienvenida, la mirada al escribir, la sonrisa tras una pausa y el avance con Enter. A 390 × 844 se probaron los siete temas y la selección de Trabajo, En casa y Ejercicio. Tenue cambió de ropa al elegir y al quitar una actividad. Se eligieron doce colores y se trasladaron dos a Prefiero evitar. Al recargar en el último paso, Atrás permitió comprobar las elecciones anteriores.
- En pantalla de 320 × 568 se revisaron la caja, la entrada a Hoy con el ejemplo y la edición en inglés desde Ajustes. Al finalizar Volver a personalizar se conservaron las diez prendas de muestra. La edición no ofreció cambiar el clóset.
- Exportación web en `127.0.0.1:8202`, 320 × 568. Se omitió el nombre, se eligió Lino y se avanzó sin rutina ni colores. Las dos opciones finales quedaron a la vista. Con mi ropa abrió Mi clóset vacío. El enlace a la bienvenida en `localhost:8202` usa un origen separado.
- Pasaron `pnpm typecheck`, `pnpm lint`, `pnpm format:check` y 216 pruebas de `pnpm test`. Se exportaron web, iOS y Android con `pnpm exec expo export --platform all`. Sin prueba nativa, teclado móvil, lector de pantalla ni comprobación del ajuste Reducir movimiento en el sistema.

## 17/12/2026 — Prueba integrada de Tenue 1.0.0 (16)

- La [build 16 de iOS](https://expo.dev/accounts/rafaelleonal/projects/arma-tu-outfit/builds/4bd1bb0f-4357-4a83-a853-1a89ffcca258) parte de una copia aislada con el probador de la 15, la nueva personalización y el menú de categorías. Los retoques posteriores del texto de los temas y el espaciado en pantallas pequeñas quedan fuera.
- En la copia enviada pasaron `pnpm typecheck`, `pnpm lint`, `pnpm format:check` y las 216 pruebas de `pnpm test`. Se exportaron iOS, Android y web con `pnpm exec expo export --platform all`.
- Chromium con Expo web en `localhost:8196`, Niebla a 390 × 844 y Medianoche a 320 × 568. Se completaron los cinco pasos de [personalización](evidence/onboarding-web-16.png), se abrió el clóset de ejemplo y se eligió Calzado al deslizar en [Categorías](evidence/categorias-web-16.png). Una segunda prueba con datos locales de ejemplo confirmó que, después de volver a personalizar y recargar, las 11 prendas, el outfit guardado y el historial seguían intactos.
- Probador simulado en ambos tamaños con una foto base y seis prendas en dos outfits. Se canceló, se reintentó y se guardó un outfit de tres prendas sin registrar uso. Quedan por comprobar la actualización desde TestFlight, los gestos en el iPhone y el envío real con siete fotos.
- Expo marcó como terminado el [envío de la build 16 a Apple](https://expo.dev/accounts/rafaelleonal/projects/arma-tu-outfit/submissions/69188f75-a1b6-4df2-9136-c294b9166aeb). App Store Connect devolvió 401 al consultar el procesamiento. Falta confirmar la disponibilidad en TestFlight. No se añadieron grupos ni se enviaron invitaciones.

## 17/12/2026 — Carrusel de resultados y encuadre tras la build 16

- En Chromium con datos de ejemplo a 390 × 844 y 320 × 568 se simuló la entrega escalonada de dos fotos distintas del catálogo de demostración. Se abrió el primer resultado mientras el segundo seguía pendiente. Al llegar el segundo se mantuvo la selección. Se comprobó una sola imagen del resultado al deslizar sobre el torso y las piernas, volver con las flechas, comparar y guardar sin registrar uso. [Niebla](evidence/carrusel-outfits-web.png) y [Medianoche](evidence/carrusel-outfits-medianoche-web.png).
- La opción automática mostró una propuesta. La segunda necesitó otra confirmación. En el recorrido manual de siete fotos se probó cancelar y reintentar. No se envió ninguna foto a IA.
- Pasaron las 218 pruebas, tipos, lint, formato y exportación de iOS, Android y web. Xcode compiló en Debug para simulador iOS. En macOS se probó la función de Vision con dos fotos de ejemplo de cuerpo completo y una de jeans. Devolvió un rectángulo para cada persona y ninguno para los jeans.
- Pendientes en iPhone físico el recorte en fotos de espejo, los gestos y el envío real. Estos cambios son posteriores a la build 16 de TestFlight.

## 17/12/2026 — Tinta al cambiar de tema y cuatro prendas de Tenue

- Expo web en Chromium con clóset de ejemplo. A 390 × 844 y 320 × 568 se comprobó la transición desde la esquina superior derecha en [onboarding](evidence/tema-tinta-onboarding-web.png) y [Ajustes](evidence/tema-tinta-ajustes-web.png). Con Reducir movimiento se aplicó el tema sin la onda. Al recargar se conservaron las prendas, las preferencias, los guardados y el historial.
- La primera prueba detectó que el navegador suspendía la animación mientras esperaba un fotograma dentro del cambio. Tras aplicar el nuevo tema de forma síncrona, se verificó la transición activa a los 230 ms y el tema elegido al terminar.
- Se seleccionaron Polo, Jeans, Shorts y [Joggers](evidence/tenue-joggers-web.png) desde Más detalles en ambos tamaños. El catálogo incluye 18 capas de tela para 16 tipos de prenda. Los 42 originales previos de trabajo se archivaron localmente fuera de la compilación. Los archivos definitivos están en [tenue-vestido](../assets/garments/tenue-vestido/PROMPTS.md).
- Pasaron tipos, lint, formato, las 218 pruebas y la exportación de iOS, Android y web. Xcode compiló ThemeInk para el simulador de iOS. Expo Doctor señaló 13 versiones de paquetes distintas de las recomendadas. Se conservó el archivo de bloqueo probado. La animación en iPhone físico sigue pendiente.
- La [compilación local](deploy-plan.md) terminó con Tenue 1.0.0 (17), de unos 20 MB. Se verificaron la firma, el identificador `mx.rafaleon.outfit`, la configuración del probador y las estadísticas, ThemeInk y las cuatro imágenes dentro del archivo de distribución.
- EAS marcó como terminado el [envío de la build 17 a Apple](https://expo.dev/accounts/rafaelleonal/projects/arma-tu-outfit/submissions/5c6f7fec-f3b2-40f6-b38d-195a676fb882). No se crearon grupos ni se enviaron invitaciones. La consulta del procesamiento en App Store Connect devolvió 401 por sesión vencida. Falta confirmar la descarga y [probar en iPhone](beta-cinco-personas.md).

## 17/12/2026 — Nochebuena

- Se verificaron tipos, lint, formato y las 227 pruebas. La suite de servidores simulados necesitó acceso a loopback. Se exportaron iOS, Android y web. Expo Doctor aprobó 19 de 20 comprobaciones y marcó 13 dependencias con versiones diferentes de las recomendadas. No se modificaron para esta entrega.
- En Chromium, la exportación web mostró [Hoy en Niebla](evidence/nochebuena-hoy-web.png) a 390 × 844 y [Ajustes en Medianoche](evidence/nochebuena-ajustes-web.png) a 320 × 568. Se comprobó el movimiento de la nieve, la versión estática con Reducir movimiento, el saludo manual, la persistencia al apagar y volver a activar, y que no se repite la animación al recargar el mismo día. Una sesión con fecha de enero no mostró el saludo.
- Se compiló con Xcode en Debug para un simulador aislado de iPhone 17 Pro, iOS 26.5. Se revisaron la [bienvenida](evidence/nochebuena-ios.png), el [aviso del ícono](evidence/nochebuena-icono-ios.png) y la vuelta al tema habitual al arrancar con preferencias sintéticas distintas. Los registros de iOS mostraron el cambio de identificador de ícono a Nochebuena y de vuelta al primario. La rueda azul es del menú de desarrollo. El interruptor de ícono en un teléfono físico sigue pendiente.
- La prueba web con reloj simulado comprobó el fin de la animación y la retirada de Nochebuena al pasar del 25 al 26 de diciembre sin recargar la pestaña.
- Memoria orientativa del proceso de desarrollo en el simulador. Ocho arranques con clóset vacío, cuatro por condición, alternando el orden entre dos tandas. Se muestreó RSS cada medio segundo durante unos 10 y 15 segundos respectivamente, mientras Xcode compilaba. Picos en KiB sin Navidad de 440976, 441280, 479200 y 465600. Con Navidad de 485168, 448816, 484000 y 486112. El rango con Navidad llega más alto. Las tandas se solapan y no aíslan el coste de la animación ni predicen el comportamiento de la versión de distribución en el teléfono. Falta medirla con Instruments en el dispositivo.
- Compilación local 1.0.0 (18) firmada. Se verificaron el identificador, el ícono principal, la variante Nochebuena, las imágenes, el módulo de apariencia y la configuración del probador. [EAS Submit](https://expo.dev/accounts/rafaelleonal/projects/arma-tu-outfit/submissions/d9241103-8e98-437b-8c39-a335f259038d) terminó la entrega a Apple sin solicitar grupos ni enviar invitaciones. La consulta posterior de procesamiento en App Store Connect devolvió 401 por sesión vencida. Pendiente confirmar descarga en TestFlight. El consumo de EAS Build siguió en 13 de 15 iOS antes y después.

## 17/12/2026 — Espejo desde el primer resultado

- Pasaron las 230 pruebas, tipos, lint, formato y la exportación para iOS, Android y web. Los casos nuevos cubren el recorrido circular con una y dos combinaciones y el resultado de una segunda petición con una opción anterior lista, tanto en éxito como en error.
- En Chromium a 390 × 844 y 320 × 568, con el clóset de ejemplo, se comprobó el paso de Clóset a Espejo, la selección de prendas, la confirmación simulada y el cambio con flechas, arrastre horizontal, toques seguidos y miniaturas. Solo en el navegador de prueba se sustituyó la respuesta simulada por dos archivos de ejemplo para verificar la imagen visible y la vuelta a la original. Se guardaron las prendas del segundo resultado sin registrar uso. [Primer resultado](evidence/espejo-primer-outfit-web.png) y [nueva selección en Medianoche](evidence/espejo-nueva-seleccion-web.png).
- Con la simulación habitual se probó la confirmación de siete fotos, cancelar, reintentar, comparar y guardar. Se cambió entre los siete temas en ambos tamaños y se inspeccionó [Lino en Nochebuena](evidence/lino-nochebuena-web.png) junto con Niebla y Medianoche.
- No se usaron fotos personales ni se generaron imágenes con un proveedor real. Queda pendiente probar en un iPhone el encuadre de Apple Vision con fotos nuevas, la reversión del recorte, una generación real y el uso de memoria con siete fotos. Android solo se exportó.
- Xcode compiló y firmó localmente Tenue 1.0.0 (19). Se verificaron firma, versión, íconos, textos del nuevo Espejo, paleta Lino y configuración pública del probador en el archivo de distribución. Expo Doctor volvió a señalar 13 paquetes con versiones diferentes de las recomendadas. [EAS Submit](https://expo.dev/accounts/rafaelleonal/projects/arma-tu-outfit/submissions/67ff6e2b-75df-4763-9268-cec8dc1dbf39) confirmó la entrega a Apple sin crear grupos ni enviar invitaciones. La sesión de App Store Connect venció y quedó pendiente comprobar la disponibilidad en TestFlight.

## 18/12/2026 — Perchero y espejo durante la espera

- Pasaron las 230 pruebas, la revisión de tipos y lint. En el navegador local a 390 × 844 y 320 × 568, con fotos de ejemplo, se revisaron el guardado individual y en lotes de dos y tres, error de escritura provocado con reintento sin duplicados, cierre automático y salida manual. Se recorrieron los siete temas, Nochebuena y movimiento reducido.
- En el probador simulado se usaron siete fotos, cancelación, reintento y dos respuestas espaciadas para poder abrir la primera. Se comprobó el guardado de una combinación sin registrar uso.
- En el simulador de iPhone 17 Pro con iOS 26.5 se revisaron ambas pantallas con estados de prueba en la app de desarrollo existente, en el tema claro y en Medianoche. No se comprobó el flujo nativo completo en un dispositivo físico, Android, VoiceOver ni el proveedor de imágenes real. Sin build de distribución.

## 18/12/2026 — Compatibilidad de las 13 dependencias de Tenue con Expo SDK 58

- La comprobación en línea de Expo señaló 13 diferencias en la instalación de la build 21. Se probaron en una copia separada y se aplicaron al [manifiesto](../package.json) y al [archivo de bloqueo](../pnpm-lock.yaml). Expo pasó de 58.0.20 a 58.1.4, React Native de 0.88.0 a 0.88.2 y las áreas seguras de 5.10.1 a 5.11.1. También se actualizaron los módulos de cámara, constantes, cliente de desarrollo, archivos, vibración, procesamiento de imágenes, ubicación, llavero, pantalla de arranque y barra de estado. React se mantiene en 19.3.0.
- Con Node 24.12.0 y pnpm 10.33.2 pasaron `pnpm install --frozen-lockfile`, `pnpm exec expo install --check` en línea, `pnpm dlx expo-doctor` (20 de 20), `pnpm typecheck`, `pnpm test` (236 de 236), `pnpm lint` y `pnpm format:check`.
- En la copia con las mismas versiones y fuentes, `pnpm exec expo export --platform all` generó los tres destinos. Se verificaron los 85 recursos de cada plataforma. Xcode compiló en Release para el simulador de iPhone 17 Pro con iOS 26.5. Se comprobó el [arranque de Tenue](evidence/sdk-58-1/arranque-ios.png), las descripciones de permisos y el ícono alternativo.
- En el mismo simulador se ejecutaron las funciones de almacenamiento y manipulación de imágenes desde una prueba temporal. Se prepararon siete imágenes de ejemplo para el probador, se recortó una imagen y se guardó un resultado simulado. Tras cerrar y volver a abrir la app se recuperaron la foto base, las seis prendas y la prueba. Al cambiar la foto base o la de una prenda se descartó la coincidencia. Se comprobó la pausa y reactivación de la memoria.
- La primera copia sin firma de Xcode no pudo escribir en el llavero. Se repitió la prueba con la firma habitual del simulador, un valor ficticio y la opción de accesibilidad de la app. El llavero permitió escribir, leer tras reiniciar y borrar el valor. Tras instalar esta segunda copia sobre la anterior se conservaron las seis prendas y el resultado.
- Quedaron pendientes el iPhone físico, Android nativo, la captura real, los permisos interactivos, el acceso real con Apple y el envío al proveedor. No se envió ninguna foto ni se generó una nueva versión de distribución. La build 21 de TestFlight conserva las versiones anteriores.
