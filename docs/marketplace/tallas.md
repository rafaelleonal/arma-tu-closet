# Talla y ajuste sin sacar la cinta

Fase 02 de [¿Lo compro?](README.md) · 22 de diciembre de 2026. [Prueba autorizada en TestFlight](../adr/0022-beta-tienda-ios.md) con la pantalla de medidas sin cambios.

## Qué se puede probar hoy

Con una captura o foto suficiente se pasa directo a la prenda puesta o, sin Espejo, a **Tu combinación**. Si falta un dato, elegirlo abre el resultado. **Editar** permite cambiar categoría o color, añadir más de un color y reemplazar la foto. Al cancelar el selector se conserva la imagen anterior. Si la lectura y la clasificación se contradicen, Tenue pregunta qué prenda es y reutiliza el color del recorte cuando existe.

**Me la probé en tienda** es opcional. Si la primera foto de cámara incluía una talla explícita y única, se puede responder directamente cómo quedó. Si falta, se puede tocar la talla o usar **Leer etiqueta con la cámara**. Al aceptar la foto comienza la lectura local. **Corregir talla** permite cambiar la propuesta y volver a responder. **Guardar en mis tallas** confirma el ajuste. Al recuperar una idea temporal, la app busca esa referencia por identificador y respeta si ya se olvidó.

Pendiente de [validación en iPhone](../prueba-iphone.md#compra-y-tallas-en-testflight). Desde la pestaña **¿Lo compro?** se puede comparar antes de aportar una talla. La referencia voluntaria se completa en **Tu combinación** o al agregar la prenda comprada; la marca es opcional. **¿Lo compro? → Mis tallas** reúne el historial para corregir u olvidar referencias. Sin tallas guardadas abre directamente la pregunta para agregar la primera, y solo ofrece elegir del clóset si hay prendas propias. Dos prendas con el mismo nombre y talla se pueden guardar por separado con **Es otra prenda**. **Ajustes** permite borrarlas todas. No hay una entrada independiente de Mis tallas en el clóset.

| Dato o imagen | Origen y límite |
|---|---|
| Nombre y categoría | Título visible en OCR o categoría compatible del recorte aislado. La [clasificación local](../../src/domain/visualCategory.ts) admite etiquetas concretas y se abstiene si la evidencia es insuficiente. Solo identifica una chamarra como tal con evidencia específica. |
| Color | Propuesta del título, de un único campo de color explícito o del color dominante del recorte local. Es corregible y no acredita reconocimiento completo de la prenda. |
| Precio | El que se ve en la captura, corregible y opcional. Se guarda con la idea ([ADR-023](../adr/0023-ideas-de-compra-guardadas.md)). |
| Imagen de la combinación | Solo se utiliza el recorte. Si alguien lleva la prenda puesta, se usa [su zona](../adr/0021-referencias-de-talla.md#prenda-puesta-en-una-persona). Vision intenta aislar una prenda sola en iOS 17+ con Debug compatible o la beta `testflight-shop`. La copia es temporal y local. Si no está disponible o falla, aparece un dibujo explícitamente identificado, sin superponer la captura completa al conjunto. La imagen original permanece como referencia de la sesión. |
| Talla y ajuste | Respuesta voluntaria tras probarse físicamente la prenda. Una lista de tallas disponibles, incluso con una selección en la tienda, no demuestra qué talla se probó. Las capturas de galería nunca preseleccionan una talla. Se puede seguir comparando sin registrar ninguna. |
| Marca | Opcional y corregible. Su ausencia no bloquea guardar la referencia. |
| Espejo con fotos propias | Solo con ruta real activa, fotos propias y el [permiso de envío](../adr/0014-probador-con-foto-de-la-persona.md#permiso-único-en-lo-compro). Si falta esa capacidad se conserva la comparación con prendas; el recorte local no autoriza enviar imágenes. |

Las referencias confirmadas de la app usan [almacenamiento local separado](../adr/0021-referencias-de-talla.md), sin modificar el clóset ni registrar uso. Las imágenes y propuestas temporales no se convierten en referencias por seleccionar una foto.

Para la captura de Bruma, la **demo web** tiene dos fotos sintéticas precargadas de la misma modelo con y sin chamarra. Para la cámara de ejemplo se muestra la combinación con recortes sin servicio de Espejo. El selector, el recorte, la clasificación y la lectura se simulan. Las referencias viven en memoria y se pierden al recargar. No demuestra procesamiento de cualquier foto ni una llamada real al Espejo. La evidencia se prepara con `pnpm qa:video:fit` en `output/qa/Tenue-directo.mp4`; `pnpm qa:fit --zip` comprueba la copia de `output/qa/Tenue-directo.zip`. Estas rutas describen la entrega, no resultados de comandos ejecutados.

No hay extracción automática del enlace de tienda ni recomendación de talla. En iPhone quedan por probar lectura, recorte, clasificación, selección, cancelación, corrección, fallos y limpieza temporal. Comparar fotos reales de una prenda, fondos difíciles, varias prendas, personas y capturas. Registrar por separado el tiempo hasta la primera combinación correcta, los errores aceptados, las correcciones y los abandonos.

### Referencia para la entrada desde el navegador

[Whering](https://whering.co.uk/faq/shopping-and-wishlist) permite enviar un artículo desde el navegador a una lista. El criterio útil para Tenue es empezar en la tienda sin transcribir su catálogo. Compartir desde Safari sigue pendiente. [Expo SDK 58](https://docs.expo.dev/versions/v58.0.0/sdk/sharing/) identifica la recepción como experimental. Antes de integrarla hay que comprobar la entrega y cancelación desde la extensión, qué datos incluye la página y la experiencia si solo llega un enlace. No añadir una acción que prometa importar un producto sin resolver esos casos.

Consulta [la evaluación](../evaluacion.md#mis-tallas-en-desarrollo). El resto de esta guía describe hipótesis y experimentos de producto.

## Qué decisión ayudamos a tomar

«Me gusta cómo me queda mi chamarra azul. ¿Qué talla de esta otra vale la pena probar primero?». El Espejo ayuda a visualizar el conjunto. La decisión sobre talla necesita información de la prenda y del ajuste que busca la persona.

**La primera pregunta sería «¿Cuál de tus chamarras te queda como te gusta?»** Si ya hay una referencia confirmada, ofrecerla con su foto y permitir cambiarla. Saltar esta opción siempre deja disponibles los outfits. Evitar un perfil corporal y una tarea de etiquetar todo el clóset.

## Hipótesis para quitar trabajo

1. **En tienda.** Si la persona ya se probó la prenda, ese dato es el más útil. Ofrecer recordar, por elección expresa, el modelo y la talla que le gustaron. Una foto de la etiqueta puede proponer los datos visibles para confirmar. Si aún no se la prueba, buscar una referencia comparable.
2. **En línea.** Leer el texto de una captura que la persona elija. Distinguir talla seleccionada de tallas disponibles. Una foto de producto sin referencia o un enlace guardado por sí solos pueden ser insuficientes. No completar datos ausentes por parecido visual.
3. **Comparar.** Verificar modelo, categoría, corte, mercado y guía aplicable a cada variante. Comparar únicamente las dimensiones equivalentes y con unidades normalizadas. Mostrar la evidencia al abrir el detalle. Una talla que coincidió en otra marca o una guía corporal no basta. En segunda mano, una ficha original puede dejar de representar la pieza usada o alterada.
4. **Aprender del resultado.** Si se la prueba, ofrecer «¿Cómo te quedó?» con «Más justa», «Como me gusta» o «Más amplia». Una respuesta se refiere a ese modelo y ocasión de uso. No deducir satisfacción de un clic o una compra. Recordar, corregir y olvidar una referencia son acciones voluntarias y locales. El documento del clóset sigue intacto.

| Evidencia | Qué mostraríamos |
|---|---|
| Mismo modelo y variante ya probados | «En este modelo te gustó la M». |
| Dos fichas de prenda comparables | «La M es la más parecida en ancho a tu playera blanca». Explicar si el largo o el corte difieren y dejar ver las otras tallas. |
| Solo se conoce la letra, hay una guía corporal o falta el modelo | Mantener la comparación visual. Si la persona pregunta por talla, explicar el dato ausente y ofrecer revisar la etiqueta o la ficha. |
| Sin referencia previa | Permitir seguir con el outfit. Después de una prueba física se puede ofrecer recordar qué talla gustó. |

## Lo que muestran las fuentes

- La [guía de Rock and Jeans](https://rj.com.mx/guia-de-tallas/) da 51 cm de ancho para playera S. La [tabla específica de playeras de Algoritmo](https://shopalgoritmo.com/pages/guia-de-tallas) da 51 cm para M regular y 57 cm para M oversize. En ambas tablas el ancho se toma de axila a axila. Son valores nominales. Algoritmo indica un margen de ±2 cm. La coincidencia de ancho no prueba que las prendas se sientan iguales.
- [Zara México](https://www.zara.com/mx/es/help-center/MySize) describe una guía orientada a medidas del cuerpo. No convertir ese contorno en ancho de prenda. [Virtusize](https://docs.virtusize.com/) ya permite comparar contra una prenda conocida. La hipótesis para Tenue es reutilizar la referencia del clóset en tienda física y en línea, junto con los outfits.
- [Apple Vision](https://developer.apple.com/documentation/vision/recognizing-text-in-images) permite reconocer texto en el dispositivo. Eso ayuda a leer una etiqueta. Vincularla con la ficha correcta y conocer las variantes disponibles sigue siendo un problema de cobertura de datos.

## Prueba de escritorio y siguiente experimento

Se transcribieron manualmente los valores públicos. Una comprobación temporal usó la aritmética de [compareJacketMeasurement](../../src/domain/compareJacket.ts) y filtros externos al código de la app. Dio diferencias de 0 y +6 cm. Los filtros descartaron cinco casos con base corporal, dato faltante, contorno, categoría distinta o unidad sin normalizar. Son ejemplos de reglas, sin evaluación de precisión en personas.

El intento local de reconocer texto sintético con Vision en macOS no produjo lecturas. La ruta rápida devolvió un error al crear el búfer de imagen. Queda por probar en iPhone. El [contrato de análisis actual](../../src/ai/contracts.ts) admite el corte de una prenda. No contiene marca, modelo ni talla de etiqueta.

**Próxima prueba propuesta.** Mantener las chamarras del diseño aprobado y tomar una muestra consecutiva de fichas de dos tiendas usadas por las personas participantes. Incluir tanto aciertos como faltantes. Antes de automatizar la consulta, revisar manualmente qué fracción permite identificar modelo y comparar contra una prenda conocida. Con cinco personas, contrastar la primera talla que elegirían sin ayuda, la que sugiere la comparación y la que prefieren tras probarse las opciones. Alternar el orden de presentación. Registrar pasos, correcciones, tiempo, casos sin respuesta y sugerencias equivocadas. Una ronda pequeña detecta fricción. No permite anunciar precisión. Sin fotos personales ni compras reales.

## Liberaciones independientes

- **01.** Comparar y decidir en tienda puede ser útil por sí solo. Antes de ampliar la distribución, cerrar la prueba en iPhone y ocultar cualquier acción sin servicio.
- **02.** Evaluar lectura, confirmación y comparación en la beta. Mostrar talla solo donde haya evidencia útil. Si se deshabilita, la fase 01 sigue completa. No exponer botones de funciones futuras. Cada liberación requiere una decisión de dirección.
- **03 en adelante.** La reventa puede aprovechar la comparación. Para investigar, una tabla interna de guías públicas y revisión manual de fichas podría bastar. Evitar delegar a automatizaciones de bajo código las fotos privadas, la disponibilidad, los pagos y las devoluciones. No se contrató ni configuró ningún servicio.
