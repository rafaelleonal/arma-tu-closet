# ADR-019 — Memoria local del Espejo

Aceptada el 18/12/2026. Sustituye la parte del [ADR-014](0014-probador-con-foto-de-la-persona.md) que limitaba todos los resultados a una sesión en el iPhone.

## Contexto

Volver a probar lo mismo pedía reenviar la foto personal y las prendas, esperar y consumir cuota. Una nueva prenda tampoco debería invalidar las pruebas de las demás.

## Decisión

La build 20 ofrecía **Recordar mis pruebas en este iPhone** inicialmente desactivada. En la revisión del 18/12/2026, por decisión del titular, la opción **Recordar mis pruebas** empieza activada cuando la prueba se puede reutilizar. Se distingue de la confirmación obligatoria de cada envío. La persona puede desactivarla en **Mi estilo → Ajustes → Tus datos** incluso antes de la primera prueba. La confirmación de envío no modifica esa decisión. La [preferencia](../../src/storage/fittingPreference.ts) se conserva aunque aún no haya resultados y aunque se borren después. La pausa que la build 20 guardó dentro de la biblioteca se traslada a un marcador independiente de las fotos en el directorio privado de documentos. Sin un marcador anterior no se puede deducir una elección de la build 20. Si no se puede leer la preferencia, se desactiva el guardado en esa sesión.

La [biblioteca privada](../../src/storage/tryOnLibrary.ts) conserva hasta 20 resultados reales recientes con la foto original y prendas del clóset. Desactivar la opción detiene el guardado futuro. Ajustes permite borrar las pruebas o eliminar la foto junto con todas ellas.

- Los archivos y sus metadatos viven en el directorio privado del probador, fuera del documento v3. Se guardan identificadores de prendas, categorías y huellas locales de contenido. Las huellas comprueban cambios de archivo. No son credenciales y no se envían.
- La [restauración](../../src/components/try-on/recall.ts) valida los archivos, la base y las piezas disponibles en su orden. Un resultado inválido no impide abrir los demás. Cada foto recuperada entra en la sesión mediante una copia temporal.
- Con resultados válidos se abre el Espejo. La confirmación solo reúne combinaciones pendientes. Las fotos temporales, simulaciones, resultados sobre otra generación y peticiones canceladas quedan fuera de la biblioteca.
- La memoria no concede permiso para enviar imágenes ni para registrar uso. El servidor sigue sin persistir fotos. El aviso da el número de fotos, los procesadores configurados y el plazo antes de enviar. Guardar un outfit conserva la selección de prendas por separado.

Desde el 22/12/2026, ¿Lo compro? guarda un permiso de envío propio ([ADR-014](0014-probador-con-foto-de-la-persona.md#permiso-único-en-lo-compro)). Es independiente de esta memoria: sus vistas no entran en la biblioteca y solo se conservan si la persona guarda la idea ([ADR-023](0023-ideas-de-compra-guardadas.md)).

## Alternativas y consecuencias

Guardar todo en el documento ampliaría sus escrituras. Un caché remoto exigiría nuevos permisos de almacenamiento. Generar todas las combinaciones al importar gastaría cuota y enviaría fotos sin confirmar. Se elige comparar localmente los archivos de las prendas que ya aparecen en las pruebas.

La biblioteca ocupa espacio y las copias temporales añaden lecturas al abrir. Una imagen desactualizada deja de mostrarse y puede permanecer en el almacenamiento hasta su rotación o borrado. Revisar esta decisión si aumenta el límite, se habilita sincronización, se comparten dispositivos o se incorpora otra plataforma. Ver [pruebas](../../tests/try-on-library.test.ts) y [evidencia](../evidence/tenue-20/index.html).
