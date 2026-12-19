# ADR-020 — Mis versiones guarda referencias de cortes

18/12/2026 · Aceptada para el prototipo local de Tenue.

## Contexto

La persona quiere probar un corte y llevar una referencia a la estética. La excepción de [ADR-014](0014-probador-con-foto-de-la-persona.md) cubre vestir a la persona con prendas. No cubre procesar el cabello. El álbum del [ADR-019](0019-memoria-local-del-espejo.md) vincula resultados a prendas disponibles y a una foto base. Una idea de corte debe poder abrirse aunque se retire una prenda o se borre esa foto.

## Decisión

- La prueba se compone en el dispositivo. La persona puede elegir el [ejemplo sintético](../../assets/hair/README.md), una foto o una imagen ya disponible en su sesión de Espejo. La foto elegida aquí se gestiona como temporal. Cambiarla o cerrar descarta la copia de la sesión. Las imágenes prestadas por Espejo siguen bajo el control de esa sesión.
- Guardar escribe solo el identificador del corte en una lista de referencias únicas en la clave local `@tenue/hair-ideas/v1`. El orden corresponde al guardado más reciente. Los textos se resuelven en el idioma activo y las fotos de referencia vienen en la app. No se conservan la foto personal, los puntos del encuadre ni el montaje. No se envían imágenes, datos del rostro ni eventos nuevos.
- La [biblioteca](../../src/storage/hairIdeas.ts) valida toda lectura y serializa las modificaciones. Datos desconocidos o dañados bloquean la escritura sin sustituirlos. La confirmación se muestra tras completar el guardado. Quitar una idea elimina su identificador. No cambia el documento v3, el historial ni la opción Recordar mis pruebas.

## Ampliación de la guía local · 18/12/2026

La misma lista admite los tres identificadores de dibujos anteriores y los [24 identificadores del catálogo](../../src/domain/hair.ts). Una versión anterior que solo reconozca dibujos rechazará una lista con referencias nuevas. No se debe vaciar la clave al volver a una versión anterior.

La corrección de luz y el encuadre se aplican a la vista. El módulo opcional de iOS usa una miniatura orientada en memoria para calcular brillo y, solo al pedirlo, localizar dos puntos con Apple Vision. Requiere un único rostro frontal con puntos utilizables. La persona confirma o corrige cada punto. Sin módulo o sin resultado hay marcado manual y una vía sin foto. Ningún punto, preferencia de pelo, recorte o análisis entra al guardado. Los ejemplos contienen coordenadas fijas de imágenes sintéticas.

## Alternativas y revisión

Guardar capturas conservaría fotos personales adicionales. Incluir la colección en el documento aumentaría el alcance de cada escritura del clóset. La opción elegida limita la colección a las referencias incluidas y permite que cambie su aspecto al actualizar los recursos. Antes de retirar un identificador, migrar la lista y comprobar que siguen abriendo las demás ideas. Revisar el alcance antes de guardar imágenes personales o procesarlas en remoto. [Pruebas](../../tests/hair.test.ts).
