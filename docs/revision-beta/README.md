# Tenue antes de invitar a cinco amigos

19 de diciembre de 2026 · [Abrir la revisión visual](index.html) · [Prueba en iPhone](../prueba-iphone.md)

**Esperaría para enviar las invitaciones.** La versión 26 todavía muestra Cortes. La pausa se verificó localmente. Todavía falta probar una actualización que la incluya en un iPhone físico con el clóset de prueba del titular. No hubo distribución ni invitaciones en esta revisión.

La mejor expresión de la marca aparece cuando Tenue ayuda a decidir, confirma la acción y deja corregirla. El fantasma que dice «Listo» al registrar el uso aporta más que otra pantalla de preferencias. Lo más débil es pasar de una prenda propia a una sugerencia útil y entender qué se conservó después.

## Cómo leer las notas

Cada decisión suma hasta dos puntos por claridad, continuidad y retorno, utilidad para vestirse, voz de marca y confianza ante errores. Cero significa que la decisión queda bloqueada o el criterio está ausente, uno que se resuelve en parte y dos que se entiende y se puede completar. Se admiten medios puntos. La media simple es **432 / 54 = 8,0 sobre 10**. Una vista puede tener varios estados y hay funciones condicionadas a la configuración. Estas notas son juicio de diseño. La fiabilidad en distribución y la utilidad observada con personas permanecen sin calificar.

| Revisión detallada | Estados | Nota | Qué conservar | Qué comprobar primero |
|---|---:|---:|---|---|
| [Entrada y Hoy](entrada-hoy.md) | 14 | 8,3 | Elegir clóset propio o ejemplo, registrar y deshacer | Mostrar qué prenda falta. Al registrar, el contador de la muestra cambió de 3 a 4 y volvió a 3 al deshacer. |
| [Mi clóset](closet.md) | 12 | 7,9 | Partir de una pieza con Combínala | Tras el alta con foto, [el acceso directo](../../src/screens/ClosetSheets.tsx) pide tres prendas disponibles. Una prenda completa o arriba y abajo ya son una base válida. |
| [Espejo](espejo.md) | 13 | 8,0 | Comparar con el original y decidir | Diferenciar una foto temporal, una guardada y un envío confirmado. Probar permisos, fallos de red y una generación real. |
| [Mi estilo y Ajustes](estilo.md) | 15 | 7,8 | Identidad del fantasma y acceso a Guardados | El recuento de usos recibe 6/10. Es una cifra en Ajustes. Un fallo al consultar las fotos locales también podría ocultar los controles para borrarlas. |

**Orden recomendado.** Primero verificar que una persona puede añadir su ropa y obtener una idea sin ayuda. Después revisar el aviso al fallar la lectura de fotos en [SavedPhotoSetting](../../src/components/SavedPhotoSetting.tsx). Probar si se entiende el recuento de usos antes de diseñar un historial. El único cambio de producto de esta entrega es la pausa de Cortes, incluidos los permisos.

## Qué comprobamos

| Entorno | Evidencia | Límite |
|---|---|---|
| Código | Siete revisiones individuales. Cuatro de experiencia, una de accesos a Cortes, una de nombres y una de Swift. Se revisaron las notas y se contrastaron los estados descritos en esta tabla. | Los 54 estados no se ejecutaron individualmente. |
| Web de desarrollo | [Mi estilo antes](capturas/estilo-antes.png) y [ahora](capturas/estilo-ahora.png). [Menú antes](capturas/menu-antes.png) y [ahora](capturas/menu-ahora.png). Selección de foto y conservación de referencias de prueba al recargar. | El Espejo usa simulación local. |
| Web de distribución local | Los siete temas, [Medianoche a 320 px en inglés](capturas/medianoche.png), guardar, registrar, deshacer y recargar. Con [versión desconocida](capturas/error.png) se mantuvieron los datos. | Sin ruta disponible ni biblioteca anterior, la bienvenida no ofrece Espejo. Esta exportación no permite validar la configuración de TestFlight. |
| iPhone 17 simulado, iOS 26.5, Debug | [Foto elegida](capturas/foto.png), [menú](capturas/menu.png), [cancelación](capturas/cancelar.png) y [segunda foto en vista previa](capturas/cambio.png). Se cerró sin continuar con la segunda. El [primer Hoy](capturas/hoy.png) conservó la primera. [Estantes](capturas/estantes.png), [Mi estilo](capturas/estilo.png), [uso](capturas/usado.png) y [deshacer](capturas/deshecho.png). Se leyeron los textos de permisos compilados en español e inglés. | Imágenes de ejemplo, datos de muestra y compilación local. Faltan cámara física, actualización, accesibilidad, cuenta y proveedor reales. |
| Automatización | Pasaron las 265 pruebas de `pnpm test`, `pnpm typecheck`, `pnpm lint`, `pnpm format:check` y `git diff --check`. La exportación de Expo generó los paquetes de iOS, Android y web. | Android solo se exportó. Los tests no miden qué tan fácil se usa. |

## Antes de invitar

1. Comparar la versión candidata con lo revisado y actualizar sobre un clóset de prueba sin borrar la instalación. Revisar la pausa, las fotos y las preferencias al reabrir.
2. Usar fotos de prueba. Añadir una prenda completa y después probar otra base con una pieza de arriba y una de abajo, sin calzado. Obtener una sugerencia en ambos casos. Cambiar una pieza, guardar, registrar el uso, deshacer y reabrir. El guardado debe sobrevivir sin un uso duplicado.
3. Cancelar el selector, denegar permisos y simular una escritura fallida en datos de prueba. Verificar mensaje, reintento y conservación. En el Espejo, comprobar qué imagen queda visible y cuál se conserva después de cerrar.
4. Si se ofrece el Espejo en la beta, probar en ese mismo binario autenticación, confirmación, generación real, comparación, regreso y borrado. Registrar por separado qué sucede sin red. Verificar acceso al grupo de TestFlight antes de invitar.

## Sesión de diez minutos

Dar una sola tarea a cada participante. «Mañana sales. Con la ropa que tienes, elige algo que sí te pondrías y guarda otra idea». Evitar señalar pestañas o explicar iconos. Usar imágenes de ejemplo cuando una persona prefiera no dar fotos. Anotar el tiempo, el primer bloqueo, si necesitó instrucciones, si distingue guardar de usar y qué cree que pasó con sus fotos. Al día siguiente preguntar si volvió a la idea y qué se puso.

Como criterio inicial para ampliar el grupo, buscar al menos cuatro de cinco personas capaces de elegir sin instrucciones y ningún caso de pérdida de datos o envío inesperado. Son criterios propuestos. No se ha realizado la sesión.

## Decisiones independientes

- [Nombres](nombres.md) · Conservar Tenue en privado. Comparar Kasumu, Mofuli y Prendía por dictado y recuerdo. Revisar coincidencias antes de elegir públicamente.
- [Coste y dificultad de Swift](swift.md) · Mantener Expo. La prueba de valor requiere menos trabajo que reescribir iPhone y conserva Android y web. Medir un problema concreto antes de extraer otro módulo nativo.
