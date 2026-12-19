# Cortes y peinados · 18 de diciembre de 2026

[Abrir la comparativa de ocho pasos](index.html) · [Versión anterior](../cortes/README.md) · [Propuesta aprobada](../../exploraciones/cortes/foto/README.md)

Capturas de la app exportada a web en Chromium. Todas las imágenes de personas son sintéticas. Las pantallas de Espejo usan la ruta de desarrollo simulada. La comparativa permite recorrer capturas, no accede al selector ni analiza fotos.

| Mi estilo | Luz | Guía | Ideas |
|---|---|---|---|
| ![Inicio de cortes](welcome.png) | ![Foto aclarada](light.png) | ![Fleco en la guía](guide.png) | ![Dos referencias](ideas.png) |

## Qué cambió tras la revisión

| Decisión revisada | Aplicación en Tenue |
|---|---|
| ¿Por dónde entro? | Mi estilo funciona con el clóset vacío. [Espejo](mirror.png) abre la foto disponible y conserva la selección al volver. |
| ¿Qué hace el fantasma? | Se prueba los dibujos. Tocar o deslizar cambia el pelo y su frase. Su siguiente intervención ayuda con la toma, la altura o el motivo de la idea. No asigna una puntuación a la persona. |
| ¿Qué pasa con la foto? | **Aclarar foto** identifica el ajuste concreto. Ver original conserva la edición y Restablecer la descarta. Se añadieron botones de precisión junto a los deslizadores. Las fotos verticales se muestran completas antes de acercar. |
| ¿Qué está cargando? | Se retiró la espera artificial de los [tres dibujos](illustration.png). La selección, la lectura, la escritura y la sugerencia local de puntos tienen estados de espera asociados a operaciones reales. Se reutiliza el ajuste de movimiento de Tenue. |
| ¿Qué cambia con la guía? | El ejemplo de la mirada ordena primero un fleco corto. Al elegir [mandíbula y bajar la línea](jaw.png), se propone [un bob ondulado](jaw-ideas.png). La guía es opcional y las preferencias tienen prioridad. La app empieza con preferencias abiertas. |
| ¿Qué conservo? | [Mis versiones](saved.png) combina referencias y dibujos anteriores. El reintento tras un [error de escritura simulado](write-failure.png) conservó el bob previo. Se guardaron únicamente los identificadores. |

## Alcance de las pruebas

- Chromium a 390 × 844 en español. Se usó una [foto sintética vertical](../../../assets/demo/mirror-original.jpg) desde el selector, dos toques para acercar a 4×, marcado manual, cambio de objetivo, guía y salida. Se recorrieron iluminación, comparación con el original, giro, restablecimiento, perfil, preferencias, peinados, catálogo y los tres dibujos. Se abrió una referencia guardada al recargar y se quitó. Una lista dañada permaneció intacta al reintentar. No se observaron peticiones externas en estos recorridos.
- Se recorrieron el inicio, el ajuste de luz y la guía con reducción de movimiento en los siete temas y Nochebuena. Ejemplos en [tema claro](mist.png), [temporada](christmas.png) y [Medianoche en inglés a 320 × 568](small-guide.png). En pantalla pequeña se desplaza el contenido para ver las acciones inferiores.
- En macOS, la función Swift aislada devolvió puntos sobre M06 y F05 y descartó M02 de perfil. Se verificaron los tipos de esa función con el SDK del simulador de iOS y se comprobó la sintaxis del módulo. Las dos fotos de ejemplo de la app usan puntos precalculados. Las fotos elegidas usan marcado manual en web y Android.
- Quedan pendientes la [prueba en iPhone](../../prueba-iphone.md), Android, los permisos y la cámara reales, VoiceOver, hápticos y la ejecución del módulo en la app nativa. La revisión de marca y las pruebas sintéticas no miden satisfacción ni validan profesionalmente la selección de cortes.
