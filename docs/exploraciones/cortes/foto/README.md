# Tu foto en Tenue · segunda exploración

> Esta página conserva la etapa anterior. [Ver la implementación de Cortes y peinados](../../../evidence/cortes-guia/README.md).

La decisión es si la foto sirve para imaginar un cambio de look. La primera propuesta daba acceso solo a retratos de ejemplo y reservaba al fantasma un espacio pequeño en el encabezado. En esta iteración el fantasma se prueba los cortes primero, ayuda a revisar la foto y explica una sugerencia. La app no ha cambiado.

| Primera propuesta | Desde Mi estilo | Desde Espejo |
|---|---|---|
| ![Preferencias antes de elegir una foto propia](../pantallas/inicio2.jpg) | ![Tenue con bob y opciones de foto](home.jpg) | ![Foto reutilizada en una sesión simulada](mirror.jpg) |

**Mi estilo → Cortes y peinados.** Tocar a Tenue alterna entre los tres dibujos existentes. Éste es un gesto de juego, independiente del catálogo y de las preferencias. Elegir mi foto abre el selector. Tomar una selfie solicita la cámara frontal cuando el navegador y el dispositivo lo permiten. Un ejemplo con poca luz deja probar la corrección sin usar fotos personales. Ver ideas sin foto salta a las preferencias.

**Espejo → Probar cortes.** La propuesta recupera la foto de la sesión y abre directamente Ajusta tu foto. La entrada de la demo utiliza un retrato sintético. En la app, volver debería conservar la selección de ropa y la foto de Espejo. Cerrar descartaría solo la copia y los ajustes de este recorrido, según el [ADR-020](../../../adr/0020-ideas-de-corte.md).

## Una ayuda a la vez

| Poca luz | Corrección sugerida | Revisión de la toma |
|---|---|---|
| ![Sugerencia junto al fantasma](dark.jpg) | ![Corrección aplicada](light.jpg) | ![Cambiar la foto de perfil](profile.jpg) |

La demo calcula el brillo medio de la imagen y sugiere una corrección local de luminosidad. Se puede graduar a mano y deshacer. No mide exposición del rostro por separado. La foto oscura se preparó para probar el control. El aviso de perfil solo se activa en un ejemplo conocido. Si la imagen está borrosa o la cara queda oculta, conviene cambiar de foto. La demo no reconstruye detalles ni inventa facciones.

| Foto vertical | Toque sobre la cara | Guía manual |
|---|---|---|
| ![Foto completa del clóset sintético](own.jpg) | ![Zoom sobre el punto elegido](zoom.jpg) | ![Dos puntos para la guía](marks.jpg) |

Al seleccionar una foto vertical se presenta completa para evitar que la cara quede fuera del recorte. Tocar un punto en Encuadre acerca esa zona. Arrastrar o usar las flechas permite mover la foto. El original no se modifica. La siguiente pantalla muestra la miniatura ajustada y permite volver a editar.

| Guía en el ejemplo | Dos ideas con motivo | Guardar la referencia |
|---|---|---|
| ![Guía precalculada](guide.jpg) | ![Tenue explica el criterio](result.jpg) | ![Ideas de la demo](saved.jpg) |

La guía es opcional para cortes. Las fotos elegidas requieren marcar el entrecejo y la barbilla. En los ejemplos se reutilizan los [puntos precalculados en macOS](../README.md). No se ejecuta Vision en vivo. Los peinados sin corte utilizan las preferencias. El archivo, las coordenadas y los ajustes no se incluyen en el estado guardado. Solo se recuerda la referencia de catálogo y el peinado del fantasma. Antes, Mi estilo y Desde Espejo son accesos para revisar la propuesta.

## Decisiones sobre los controles

Estimaciones de utilidad y satisfacción sobre 10 para orientar una prueba, sin datos observados de personas.

| Acción | Para qué sirve y dónde lleva | Utilidad / satisfacción |
|---|---|---|
| Tocar a Tenue | Cambiar el dibujo y descubrir el juego sin elegir un estilo para la persona | 6 / 9 |
| Elegir mi foto o Tomar una selfie | Llevar la imagen a revisión. El selector se puede cancelar | 10 / 9 |
| Probar con un ejemplo o Ver ideas sin foto | Explorar con un retrato sintético o ir directamente a las preferencias | 9 / 8 |
| Encuadre y Giro | Centrar y enderezar sobre el mismo original con gestos o controles visibles | 9 / 8 |
| Mejorar luz | Ver si se distingue mejor el contorno y poder revertir el cambio | 8 / 8 |
| Ver original y Restablecer | Comparar sin perder ajustes o descartarlos de forma explícita | 8 / 8 |
| Usar esta foto | Aceptar el encuadre y pasar a las preferencias sin envío | 10 / 9 |
| Cambiar foto o Seguir sin foto | Resolver una toma inadecuada sin forzar una selfie | 9 / 8 |
| Ajustar | Recuperar la edición desde preferencias sin volver a elegir el archivo | 9 / 8 |

[Otros controles y criterios de marca](../marca.md) · [Referencias](../referencias.md)

## Alcance de la comprobación

Capturas de Chromium con fotos de prueba. Se recorrieron selector de archivos, mejora de luz, comparación, giro, acercamiento por toque, guía, preferencias y guardado de referencia. También se revisó [320 px](home320.jpg). El control de cámara se probó inyectando un archivo sintético en el selector. Quedan pendientes la cámara real, permisos, accesibilidad, pruebas con personas y el ciclo de vida de las fotos en iPhone. No se compiló la app.
