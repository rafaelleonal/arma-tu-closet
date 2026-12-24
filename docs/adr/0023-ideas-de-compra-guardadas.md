# ADR-023 · Ideas de compra guardadas en el dispositivo

22 de diciembre de 2026. Aceptada para la beta de compra en iPhone. Sustituye la conservación en memoria de la idea que describían el [ADR-021](0021-referencias-de-talla.md) y la [guía de compra](../marketplace/README.md).

## Contexto

Al probar la build 28, Rafael guardó una idea y después no la encontró. Vivía en memoria: al cambiar de pestaña desaparecía. Un botón que dice **Guardar idea** promete encontrarla otro día, a menudo de vuelta en la tienda.

## Decisión

- Un [almacén propio](../../src/storage/purchaseIdeas.ts) en AsyncStorage, clave `@tenue/purchase-ideas/v1`, versión 1, con hasta 30 ideas. El documento del clóset conserva su versión 3 y su clave. Una idea no es una prenda: no entra en Hoy, en la rotación ni en los outfits.
- Se conservan hasta nueve vistas con la prenda puesta, categoría, colores, nombre, enlace, precio, las prendas propias de la combinación, la vista elegida, la referencia de talla y la fecha. La [foto y el recorte](../../src/storage/purchaseIdeaFiles.ts) se copian a `purchase-ideas/` en los documentos privados de la app, solo al guardar la idea. En el documento va el nombre del archivo, no la ruta: iOS mueve la carpeta de la app al actualizarla.
- Los archivos se escriben antes que el documento y los anteriores se borran después. Si algo falla, quedan las ideas y fotos previas y la hoja sigue abierta con el aviso. Un documento inválido o de otra versión se informa y no se sobrescribe. Al cargar se borran los archivos que ninguna idea menciona.
- Las ideas viven en la pestaña **¿Lo compro?**: la última en grande y las demás debajo. Abrir una enseña sus vistas sin generar otras. Cambiar su foto la convierte en otra idea.
- **Mejor no** la quita con sus fotos y vistas, tras confirmar. **Ya la compré** la pasa al clóset con su foto, su color y la talla si la hay, y después la quita de las ideas.
- **Ajustes** permite borrar todas las ideas con sus fotos, y todas las tallas, tras confirmar. Funciona también si los datos no se pueden leer.
- El **precio** es opcional, desde el 23 de diciembre de 2026. Lo [lee](../../src/domain/purchasePrice.ts) el dispositivo en la captura y se corrige o se quita en **Editar**. Con un precio rebajado se toma el que se paga; mensualidades, envíos y cupones no cuentan, y con varios productos queda vacío. Se guarda el importe y la moneda si la tienda la escribe. No se envía, no cambia combinaciones y las ideas anteriores se abren sin él. Al pasar la prenda al clóset no se conserva: el documento del clóset no tiene ese dato.
- En la web y en los clósets de prueba las ideas viven en memoria y la hoja lo dice.

## Alternativas y consecuencias

Guardarlas en el documento del clóset obligaría a migrarlo por una función en beta. Guardar solo los datos, sin foto, dejaría un dibujo genérico en lugar de lo que la persona vio. El costo es otra carpeta de fotos que mantener; por eso el límite y el borrado en Ajustes. No hay copia en la nube ni envío por esta ruta: la foto solo sale para verla puesta, con el permiso del [ADR-014](0014-probador-con-foto-de-la-persona.md#permiso-único-en-lo-compro).

Revisar si se amplía el límite o si se retira la beta. Las reglas están en las [pruebas del almacén](../../tests/purchase-ideas.test.ts).
