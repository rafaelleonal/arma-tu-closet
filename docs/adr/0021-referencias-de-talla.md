# ADR-021 · Referencias de talla en el dispositivo

22 de diciembre de 2026. Aceptada para desarrollo privado de las etapas 02 A y 02 B. El [ADR-022](0022-beta-tienda-ios.md) sustituye solo la restricción a Debug para la beta de iPhone. El [ADR-023](0023-ideas-de-compra-guardadas.md) guarda las ideas de compra, que aquí eran temporales. La entrada se llama ahora **Mis tallas**.

## Contexto

Una persona quiere recordar qué talla se probó y cómo le quedó aunque todavía no haya comprado la prenda. Registrar la prueba como parte del inventario alteraría sugerencias y rotación. La imagen del Espejo tampoco aporta evidencia de ajuste.

## Decisión

- La pestaña [¿Lo compro?](../../src/screens/ShoppingScreen.tsx) existe solo en desarrollo y en la beta de iPhone; su entrada **Mis tallas** reúne las referencias. La talla voluntaria se completa en la vista de compra. La hoja usa un [almacén separado](../../src/storage/fitNotes.ts) en AsyncStorage con clave `@tenue/fit-notes/v1`, versión 1. El documento de clóset conserva versión 3 y su clave original.
- Solo después de confirmar se conserva un identificador local, marca opcional, modelo o nombre, talla, composición opcional y ajuste declarado. Hasta 100 referencias. La identidad para detectar duplicados es marca, modelo y talla. Se puede corregir u olvidar cada una. La cola serializa la lectura, validación y escritura. Un error o versión desconocida impide sobrescribir. No hay borrado automático por antigüedad.
- La [lectura en iOS](../../modules/garment-label/ios/GarmentLabelModule.swift) con Vision requiere una compilación Debug con el módulo disponible. La acción de leer una etiqueta informa primero que se procesa localmente. Confirmar la foto en el selector inicia la lectura sin una segunda confirmación. Desde el historial también se admite **Leer desde una foto**. Al elegir la imagen inicial de compra, el [adaptador](../../src/ai/labelReader.ts) busca el título y los datos impresos en el dispositivo mediante una [copia temporal](../../src/storage/sessionPhotos.ts) de prefijo `label-` que se retira al terminar, incluso si falla la lectura. La foto de compra sigue a cargo del flujo original. Sin lector se puede escribir a mano. Release conserva la clase vacía para el registro automático de Expo.
- El [intérprete local](../../src/domain/garmentLabel.ts) propone campos revisables en español e inglés. Las opciones de una lista de tallas permanecen en memoria durante la edición y requieren una elección explícita. El nombre de una prenda propia se reutiliza al seleccionarla. Solo se persisten los campos confirmados. No hay envío de transcripción ni de fotos por esta ruta. La decisión de envío al Espejo sigue siendo independiente.

### Revisión de la entrada de compra

El título visible puede proponer nombre y categoría. El color se toma del título, de un campo de color explícito o del recorte. Vision clasifica solo el sujeto aislado y validado. El [filtro de categorías](../../src/domain/visualCategory.ts) exige una puntuación de al menos 0.85 y un margen de al menos 0.25 frente a alternativas incompatibles consideradas. Son criterios iniciales sin calibrar en dispositivo. Si el título contradice la categoría, se pide esta última. La combinación es local, corregible y temporal. Una talla identificada en una foto de cámara solo se propone al declarar una prueba física. Las tallas de catálogo nunca se convierten automáticamente en la talla probada.

El recorte de compra usa Vision local en iOS 17+ y Debug cuando la imagen contiene una sola prenda. Vive temporalmente fuera del documento del clóset. Si una persona la lleva puesta, se aplica la [sección siguiente](#prenda-puesta-en-una-persona). La combinación admite únicamente el recorte o un dibujo identificado si falla o no está disponible; no la captura entera. Esto conserva la separación de datos y no añade un proveedor. El Espejo con fotos propias requiere por separado una ruta real activa y el permiso de envío del [ADR-014](0014-probador-con-foto-de-la-persona.md#permiso-único-en-lo-compro). Ambas capacidades nativas siguen sin validación en iPhone.

### Prenda puesta en una persona

Añadido el 23 de diciembre de 2026. Las tiendas suelen fotografiar la ropa en modelos y hasta la build 29 esas fotos se rechazaban enteras. Ahora [WornPiece](../../modules/garment-label/ios/WornPiece.swift) busca en el dispositivo a la persona principal, quita el fondo y a los demás, y separa por zonas del cuerpo lo que lleva: arriba, capa, prenda completa, abajo y calzado. El corte empieza debajo de la cara. Pueden quedar cuello, manos y parte de otra prenda.

- La categoría elige la zona. Sale del título y, si no se lee, se pregunta **¿Qué prenda es?**. El color se mide solo en esa zona y se pregunta cuando no es claro.
- Con dos personas de tamaño parecido, una pose que no se distingue o una zona fuera de la foto, queda el dibujo identificado y se sugiere otra foto. Los accesorios puestos no se recortan.
- La postura solo sirve para cortar. No se guarda, no se envía y no se infieren talla, género ni medidas.
- Los recortes viven en la caché de la sesión y se borran al salir. La idea guardada conserva el de su categoría.

La demo web usa dos fotos sintéticas precargadas para el conjunto de la captura, selector, recorte, clasificación y lectura simulados y referencias en memoria. La entrada por cámara de ejemplo muestra la comparación de recortes sin servicio remoto. No acredita la persistencia ni el procesamiento nativo.

### Revisión de entrada del 22/12/2026

La primera revisión de desarrollo pedía pegar una ficha. La prueba con texto preparado omitía cómo se obtiene esa información en una tienda. Se retiró ese paso y se conservó el mismo formato de almacenamiento y la lectura local. Una captura no implica compra ni prueba física.

## Alternativas y consecuencias

Usar un proveedor remoto implicaría enviar imágenes sin necesidad y un perfil corporal introduciría supuestos que una etiqueta no puede resolver. La clave separada evita migrar el clóset y permite desactivar el piloto. Exige su propio manejo de errores y una decisión de conservación si se retira. El reconocimiento en dispositivo exige recompilar iOS y probar permisos, orientación, cancelación y limpieza. No hay sincronización ni atribución automática de una referencia a otra prenda.

Revisar antes de distribuir, asociar referencias con prendas, incorporar otro lector o sugerir tallas. Ver [alcance y validación](../marketplace/tallas.md) y [evidencia](../evaluacion.md#mis-tallas-en-desarrollo).
