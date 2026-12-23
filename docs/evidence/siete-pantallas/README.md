# Tenue · Revisión de siete pantallas

19 de diciembre de 2026 · Capturas de la app con datos de prueba. Pendientes el visto bueno visual y la [prueba en un iPhone físico](../../prueba-iphone.md#siete-pantallas--19122026).

| Pantalla | Web · Niebla | Simulador de iPhone 17 | Web · Medianoche |
|---|---|---|---|
| 7 · ¿Con qué ropa empezamos? | [390 px](web-7.png) | [iOS](ios-7.png) | [320 px](medianoche-7.png) |
| 11 · Cambiar una prenda | [390 px](web-11.png) | [iOS](ios-11.png) | [320 px](medianoche-11.png) |
| 12 · El plan de hoy | [390 px](web-12.png) | [iOS](ios-12.png) | [320 px](medianoche-12.png) |
| 15 · Estantes | [390 px](web-15.png) | [iOS](ios-15.png) | [320 px](medianoche-15.png) |
| 40 · Mi estilo | [390 px](web-40.png) | [iOS](ios-40.png) | [320 px](medianoche-40.png) |
| 41 · Así me visto | [390 px](web-41.png) | [iOS](ios-41.png) | [320 px](medianoche-41.png) |
| 45 · Recuento de usos | [390 px](web-45.png) | [iOS](ios-45.png) | [320 px](medianoche-45.png) |

## Qué se comprobó

- **7.** En Chromium, empezar con ropa propia dio un clóset vacío. Elegir el ejemplo cargó diez prendas y ningún uso. En iOS se recorrió la entrada hasta Hoy con el ejemplo.
- **11.** Tocar la playera actualizó el conjunto y mostró Deshacer en [web](web-11-cambio.png) y [simulador](ios-11-cambio.png). Se corrigió un texto que quedaba parcialmente cubierto por la hoja. Al cerrar con un toque fuera se mantuvo la nueva pieza. En web se probaron también dos cambios consecutivos, deshacer ambos, [una categoría sin alternativas](web-11-sin-opciones.png) y exclusiones. El cambio dejó guardados e historial en cero. «Me pongo este» registró el conjunto modificado y Deshacer revirtió el uso.
- **12.** La captura web usa una lectura de prueba. Se probó elegir un plan de Más, [ajustar el clima manual](web-12-manual.png), aplicar y descartar otro cambio. En iOS la búsqueda de ciudad requiere tocar «Buscar por nombre» tras «Elegir ciudad». Se corrigió esa suposición del primer recorrido automatizado y se verificó la [apertura del campo](ios-12-ciudad.png). No se solicitó ubicación real.
- **15.** Se revisaron los seis estantes, el detalle con una prenda no disponible y una categoría vacía. En la vista estrecha se redujeron las ilustraciones para mantener visibles las seis categorías.
- **40.** Se abrió Guardados y el detalle de un conjunto. En web se comprobó que el aspecto de Tenue, los estilos y los cinco guardados de prueba persistieron al recargar.
- **41.** Se probaron cancelar, guardar y [elegir un cuarto estilo](web-41-limite.png). El aviso conserva los tres elegidos hasta que se quite uno.
- **45.** Se abrió desde [Ajustes → Tus datos](web-45-acceso.png). La captura web parte de doce usos de prueba. En el simulador se guardó un outfit y el recuento permaneció en cero. Entendido volvió a Ajustes.

## Cómo leer las diferencias

- En Chromium se usaron ventanas de 390 × 844 y 320 × 568 con movimiento reducido, datos locales controlados y el acceso de pruebas de desarrollo oculto. Se revisaron los siete temas en el cambio de prenda y casos adicionales en inglés.
- Frente a la referencia web anterior a esta iteración, en 390 × 844 coincidieron todos los píxeles de la bienvenida, los cuatro pasos anteriores a la 7 y la entrada de Espejo sin foto. En Hoy con la hoja cerrada difirieron 9 de 329 160 píxeles, todos en el borde inferior izquierdo del área del conjunto. Esta comparación cubre esos estados concretos.
- Se usó el cliente de desarrollo existente en un simulador aislado de iPhone 17 con iOS 26.5, Metro y un controlador externo de XCUITest. Las capturas se redujeron a 402 × 874. El tema es Nochebuena. El engrane en la 7 pertenece al cliente de desarrollo. La 15 se tomó sin herramientas de desarrollo ni una ruta disponible para el probador, por eso no muestra la pestaña Espejo. La 40 no muestra Estilista sin servicio configurado. Los datos y el clima difieren de los casos web.
- Pasaron las 268 pruebas de `pnpm test`, `pnpm typecheck`, `pnpm lint`, `pnpm format:check` y `git diff --check`. No se generó ni distribuyó una compilación de Tenue.
- Quedaron fuera de esta revisión el dispositivo físico, Android, VoiceOver, los permisos y servicios reales y la fotografía en Espejo. Las capturas no validan esos recorridos.
