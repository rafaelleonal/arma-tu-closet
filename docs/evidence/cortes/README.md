# ¿Y si me lo corto? · 18 de diciembre de 2026

> Esta página conserva la etapa anterior. [Ver la implementación de Cortes y peinados](../cortes-guia/README.md).

Capturas de la app en Chromium sobre la exportación web. Todas las personas son sintéticas. El clóset de prueba empezó vacío en un contexto de navegador aislado. Se interceptaron las peticiones en `http://localhost:8739` para servir los archivos locales y bloquear cualquier envío o solicitud externa.

## De Mi estilo a la estética

| Elegir el corte | Revisar la foto de ejemplo | Transición cancelable |
|---|---|---|
| ![Tenue con el bob](choose.png) | ![Foto y corte](review.png) | ![Tenue asomado](wait.png) |

| Ver detalle | Comparar con otra prenda | Guardar la referencia |
|---|---|---|
| ![Detalle](result.png) | ![Playera roja](compare.png) | ![Idea guardada](saved.png) |

[Acceso desde Mi estilo](style.png) · [Entrada desde Espejo en desarrollo](entry-picked.png) · [Mis versiones al recargar](collection.png) · [Mostrar en la estética](show.png) · [Inglés a 320 × 568](small.png)

## Prueba local sobre una foto elegida

Se seleccionó [una imagen de cuerpo completo de ejemplo](../../../assets/demo/mirror-original.jpg) mediante el selector de archivos. Dos toques entre los ojos y en la barbilla permiten acercarla. Después se puede arrastrar el dibujo, ajustar su tamaño y comparar. La ilustración se superpone al pelo existente. Las referencias de la ficha siempre proceden de [los ejemplos de la app](../../../assets/hair/README.md).

| Encuadre manual | Original y corte ajustado |
|---|---|
| ![Encuadre](ownframe.png) | ![Comparación con una ilustración](owncompare.png) |

## Alcance de la revisión

- Se recorrieron los tres cortes, las dos prendas de ejemplo, la cancelación de la transición, la vista ampliada para la estética y la reutilización del encuadre con otro corte. Se probó guardar, recargar, quitar y volver a guardar. El clóset, los outfits y el historial siguieron vacíos. Una lista de ideas inválida se mantuvo intacta al reintentar. La prueba de escritura fallida se ejecutó con almacenamiento simulado.
- Se abrió el selector y la comparación en los siete temas, y también en Medianoche con Nochebuena. El flujo principal se revisó en español a 390 × 844. Se probó inglés con movimiento reducido a 320 × 568. En la exportación web de desarrollo se abrió el flujo desde el probador, se eligió su foto, se volvió al editor y se entró por su menú.
- No hubo llamadas a proveedores ni uso de fotos personales. Quedan pendientes pruebas nativas de permisos, gestos, VoiceOver, TalkBack, borrado de caché y cambio entre resultados reales de ropa. Las exportaciones no acreditan estos comportamientos.

[Guía de diseño](../../diseno-personalizacion.md#cortes-en-el-espejo) · [Decisión de almacenamiento](../../adr/0020-ideas-de-corte.md)
