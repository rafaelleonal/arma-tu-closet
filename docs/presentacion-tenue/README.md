# Presentación de Tenue

[Video de 28 segundos](Tenue-28s.mp4) · [Miniatura](Tenue-portada.jpg) · [Tablero](index.html) · [Corte de 9 segundos](Tenue-9s.mp4)

El video sigue los doce cuadros del tablero. La historia empieza con «No tengo nada que ponerme» y muestra dos outfits del clóset de ejemplo con los mismos zapatos rojos. El teléfono usa capturas web del prototipo. Los movimientos al entrar y salir del teléfono son recursos del video. [Fotos y créditos](../../assets/demo/README.md).

## Publicación

- **YouTube.** Usar el MP4 de 28 segundos, horizontal, 1920 × 1080 a 60 fps, H.264, AAC estéreo a 48 kHz y cabecera al inicio. [Referencia de codificación](https://support.google.com/youtube/answer/1722171?hl=es-419). El [plan de marketing](../marketing-tenue.md#textos-para-la-primera-publicación) contiene título y descripción. El sonido es instrumental. Se incluye una [traducción al inglés de los textos](Tenue-en.srt).
- **Web.** Usar la [copia de 720p](../../website/assets/tenue-28s.mp4) a 30 fps. La [landing](../../website/README.md) ya incluye su propio reproductor y la transcripción en ambos idiomas. Se puede publicar de forma independiente del canal.

## Reproducir la edición

Los tiempos de entrada son 0, 3, 5, 8, 10, 13, 16, 18, 20, 22, 24 y 26 segundos. [motion.js](full/motion.js) coordina las capas y [score.cjs](full/score.cjs) compone los 14 compases con los instrumentos del [corte corto](mvp/README.md). Ambos cortes usan las mismas composiciones y el mismo renderizador.

Con las herramientas indicadas en el [MVP](mvp/README.md), desde la raíz y eligiendo un nombre nuevo para la prueba:

```sh
node docs/presentacion-tenue/mvp/render.cjs --full docs/presentacion-tenue/Tenue-28s-v2.mp4
ffmpeg -i docs/presentacion-tenue/Tenue-28s-v2.mp4 -vf "fps=30,scale=1280:720:flags=lanczos" -c:v libx264 -preset slow -crf 22 -pix_fmt yuv420p -c:a aac -b:a 128k -movflags +faststart Tenue-web-v2.mp4
```

Revisar que se lea Combínala, que solo aparezca un par de zapatos en cada cambio y que el guiño coincida con el cierre musical. Si cambia la duración, actualizar los tiempos de los subtítulos y el texto de la web.
