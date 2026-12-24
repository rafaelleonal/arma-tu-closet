# ADR-014 — Probador: una foto de la persona sale del dispositivo solo para generar la prueba

- Fecha: 5/12/2026.
- Estado: **aceptada** por el titular el 6/12/2026. Abre una excepción a la regla de [ADR-010](0010-colorimetria-en-el-dispositivo.md) y de [AGENTS](../../AGENTS.md), solo para el probador. Todavía no se envía nada: la ruta verificada que pide la decisión no existe.
- Alcance: el probador de chamarras de la beta en iPhone ([plan](../plan-probador.md)). No cambia la colorimetría, el análisis de prendas ni el estilista.
- Ampliación del 17/12/2026, decidida por el titular: cualquier prenda disponible con foto, y una nueva prueba puede partir de un resultado anterior que la persona elige. La confirmación de cada envío, los destinatarios, la retención y los límites no cambian.
- Segunda ampliación del 17/12/2026, también del titular: un **look** de hasta cuatro prendas, una por parte, se genera en una sola imagen, y una ronda prueba hasta tres looks. La confirmación muestra todas las fotos que salen. La persona puede **conservar su foto** para el probador: queda en los documentos privados de la app, fuera del documento y de las fotos del clóset, nunca sale sin confirmar un envío y se borra en Ajustes → Tus datos. Las demás fotos de la sesión se siguen borrando al cerrar.

- Tercera ampliación del 22/12/2026, decidida por el titular: en **¿Lo compro?** el permiso de envío se pide **una sola vez** ([detalle](#permiso-único-en-lo-compro)). En Hoy y Mi clóset se sigue confirmando cada envío.

El [ADR-019](0019-memoria-local-del-espejo.md) sustituye desde el 18/12/2026 únicamente la regla de eliminación de resultados en el iPhone si la persona decide conservarlos. Se mantiene la confirmación por envío y el servidor sigue sin guardar imágenes.

## Contexto

El probador muestra una chamarra del clóset sobre una foto de la persona para elegir entre dos opciones. Esa imagen solo la puede producir un editor de imágenes externo, así que la foto de la persona tendría que salir del teléfono. Al escribir esta decisión lo impedían tres reglas: ADR-010, la regla 3 de AGENTS de este repositorio y la regla 1 de AGENTS del backend («Qué nunca entra»). La regla 8 del backend además limita la IA a contratos cerrados con salida estructurada, y una imagen generada no lo es.

Lo que ya existe no envía nada: el flujo de la app usa una simulación en desarrollo y no tiene ruta en builds de TestFlight o tienda (`tryOnRoute` en [`src/ai/tryOn.ts`](../../src/ai/tryOn.ts)).

## Decisión

- **Una excepción acotada.** Solo el probador puede enviar una foto de la persona, junto con la foto de cada prenda a probar, y solo para generar esas imágenes. La colorimetría sigue en el dispositivo y el estilista sigue sin fotos.
- **Cada envío se confirma.** La confirmación muestra todas las fotos que salen (la de la persona y la de cada prenda elegida) y nombra a la vista, sin tocar nada, los servicios que las reciben y el plazo de conservación. Elegir o cambiar una foto no envía nada. Una prenda que ya tiene su imagen no se vuelve a enviar. Solo ¿Lo compro? guarda un permiso.
- **El aviso sale de la ruta.** El texto se compone desde `TryOnRoute` (procesadores y días de retención). Cambiar de proveedor obliga a cambiar ese valor, y con él el aviso, en la misma entrega.
- **Solo una ruta verificada.** Se habilita con un proveedor fijado, `data_collection: 'deny'` y retención comprobada en la documentación de OpenRouter y del proveedor final. Sin esa comprobación la ruta no existe.
- **Interruptor propio.** El probador tiene su propia capacidad; activarlo no enciende el análisis, la elección ni el estilista.
- **Nada se conserva.** La app guarda las fotos de la sesión en su caché privada, fuera del documento v3, y las borra al cerrar o al arrancar de nuevo. El servidor no guarda imágenes ni las escribe en registros; quita los metadatos antes de reenviarlas.
- **La persona es quien usa la app.** La beta pide una foto propia. Las fotos de otras personas y de menores quedan fuera.
- **Una imagen de prueba no es un dato del clóset.** No crea prendas, conjuntos ni usos, y siempre se muestra como «Vista aproximada».

## Permiso único en ¿Lo compro?

En una tienda la persona elige una prenda para verla puesta. Confirmar otra vez lo mismo en cada prenda estorbaba esa respuesta, así que el titular eligió un aviso único el 22/12/2026.

- **Qué autoriza.** Al elegir una prenda en ¿Lo compro?, se envían la foto de la persona, la de esa prenda y las de la ropa propia que combina con ella. Son hasta tres imágenes por ronda. **Con otra ropa** pide otra ronda con el mismo permiso.
- **La primera vez** se ve la confirmación de siempre: las fotos que salen, quién las recibe, cuánto las conserva y que no se volverá a preguntar. Sin aceptar no sale nada.
- **Vale para esas condiciones.** Se [guarda](../../src/storage/purchaseConsent.ts) en `@tenue/purchase-consent/v1`, fuera del documento del clóset, con los destinatarios y los días de retención. Si cambian, si no se puede leer o si no coincide exactamente, se vuelve a preguntar.
- **Se retira** en Ajustes → Tus datos → **Fotos en ¿Lo compro?**, con **Volver a preguntar**. La espera se puede cancelar.
- **No se extiende.** No vale para Hoy ni Mi clóset, no inicia sesión por la persona y no permite enviar una imagen sin recorte limpio de la prenda. Si la tienda la muestra en una persona, sale solo [la zona de esa prenda](0021-referencias-de-talla.md#prenda-puesta-en-una-persona), cortada debajo de la cara; nunca la captura completa.

## Alternativas

| Alternativa | Motivo de descarte |
|---|---|
| Componer la prenda recortada sobre la foto en el dispositivo | No envía nada y no cuesta, pero el resultado es un recorte encima de la foto, no una prenda puesta. Es lo que hace hoy la simulación de desarrollo; puede servir de respaldo sin red. |
| Maniquí o persona sintética en lugar de la foto propia | Evita el envío, pero la pregunta de la beta es si verse a una misma con la prenda ayuda a decidir. |
| Un modelo de prueba virtual en el dispositivo | No hay uno utilizable en Expo sin un módulo nativo propio y decenas o cientos de MB de modelo. |
| Consentimiento una sola vez, guardado | Menos pasos, pero la persona deja de ver qué fotos salen en cada envío. Se adoptó el 22/12/2026 solo en ¿Lo compro?, con las condiciones de arriba; sigue descartado en el resto. |

## Consecuencias

- La regla 3 de AGENTS en este repositorio se actualizó al aceptarla. Siguen pendientes las reglas 1 y 8 del AGENTS del backend, que van con el endpoint. El aviso de privacidad y la bienvenida cambian en la entrega que encienda la ruta: «Tus datos se quedan en tu teléfono» deja de ser cierto para quien use el probador, y hasta entonces lo sigue siendo.
- El backend no está listo para esto: no devuelve imágenes, limita cada foto a 1.5 MiB, espera 20 s al proveedor, no quita metadatos y no guarda la respuesta de una petición con foto, así que una respuesta perdida no se recupera ([auditoría del plan](../plan-probador.md#auditoría-del-5122026)).
- La beta deja de ser «sin cuenta» para esta función: el backend solo acepta sesiones de Supabase no anónimas.
- En la tienda hay que declarar las fotos como dato enviado a terceros y revisar la regla de Apple sobre compartir datos personales con IA de terceros (5.1.2) al enviar la build.
- Los editores pueden negarse a editar una foto de una persona o alterar su cara o su cuerpo. La app lo trata como error (`rejected`) y la evaluación descarta un modelo que cambie la identidad.

## Revisar

Se aceptó antes de elegir modelo, así que estas dos comprobaciones pasan a ser requisito para encender la ruta: ruta y retención verificadas con el modelo elegido, y costo por imagen medido. Después de la beta: si las testers leen la confirmación, cuántas veces se rechaza una foto y si alguien pide borrar algo que el sistema no tenga cómo borrar. Código: [`src/ai/tryOn.ts`](../../src/ai/tryOn.ts), [`src/components/try-on/`](../../src/components/try-on/), [`src/hooks/useTryOn.ts`](../../src/hooks/useTryOn.ts), [`src/storage/sessionPhotos.ts`](../../src/storage/sessionPhotos.ts).
