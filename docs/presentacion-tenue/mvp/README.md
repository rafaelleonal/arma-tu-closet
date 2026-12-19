# Tenue en nueve segundos

[Ver el MP4](../Tenue-9s.mp4) · [Tablero original de 28 segundos](../index.html)

El corte breve usa los cuadros 01, 02, 03, 06 y 09 a 12. Los zapatos rojos enlazan la pantalla de Hoy con dos conjuntos del clóset de ejemplo. El teléfono enmarca una captura web del prototipo. El movimiento de las prendas forma parte del video. [Fotos y créditos](../../../assets/demo/README.md).

## Ajustar el corte

- [atlas.cjs](atlas.cjs) separa el texto, las prendas y el teléfono de las [composiciones](../composiciones.html). Si cambia el orden del tablero, revisa los índices de las escenas.
- [motion.js](motion.js) dibuja a Tenue y anima las capas en función del tiempo en segundos.
- [score.cjs](score.cjs) sintetiza la música y los efectos en estéreo a 48 kHz.
- [render.cjs](render.cjs) genera los 540 fotogramas y combina imagen y sonido en un MP4 H.264/AAC de 1920 × 1080 a 60 fps.

Para exportar otra versión desde la raíz del proyecto, usa Node.js, Chromium de Playwright y FFmpeg con libx264. El render original usó macOS, Helvetica Neue y Baskerville. Las fuentes disponibles pueden cambiar el encuadre en otros sistemas.

```sh
node docs/presentacion-tenue/mvp/render.cjs docs/presentacion-tenue/Tenue-9s-v2.mp4
```

Si Node no encuentra `playwright-core`, define `PLAYWRIGHT_CORE` con la ruta absoluta a una instalación local compatible con el Chromium instalado. Elige un archivo de salida nuevo en cada ejecución. Estas herramientas de producción quedan fuera de las dependencias de Expo.
