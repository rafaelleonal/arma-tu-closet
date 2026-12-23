# Fotos del clóset de ejemplo

Fotos de prendas de ejemplo para el clóset demo y el perchero de **Mi clóset**. No son prendas de una persona usuaria: siempre se muestran marcadas como «Ejemplo».

## Origen y licencia

Las fotos de prendas de la tabla vienen de [Unsplash](https://unsplash.com) con la [Licencia de Unsplash](https://unsplash.com/license): uso gratuito, comercial o no, y modificación permitida, sin pedir permiso. No se pueden vender sin modificaciones importantes ni reunir para montar un servicio parecido o competidor. Se eligieron solo fotos gratuitas (ninguna de Unsplash+), sin personas y sin logos visibles.

| Archivo | Prenda | Autor | Foto original |
|---|---|---|---|
| `playera-blanca.png` | Playera blanca | Avtar Singh (@avtar9w) | [8ACmRoleM24](https://unsplash.com/photos/8ACmRoleM24) |
| `playera-gris.png` | Playera gris | Cristofer Maximilian (@cristofer) | [AqLIkOzWDAk](https://unsplash.com/photos/AqLIkOzWDAk) |
| `sueter-oscuro.png` | Suéter azul marino | Caio Coelho (@smokthebikini) | [rjsee9nKsYE](https://unsplash.com/photos/rjsee9nKsYE) |
| `top-negro.png` | Top negro sin mangas | H&CO (@hngstrm) | [cp-VMJ-mdKs](https://unsplash.com/photos/cp-VMJ-mdKs) |
| `camisa-mezclilla.png` | Camisa de mezclilla | Robert Richman (@linenese_lifestyle) | [vcTKFYNZop4](https://unsplash.com/photos/vcTKFYNZop4) |
| `chamarra-mezclilla.png` | Chamarra de mezclilla | Caio Coelho (@smokthebikini) | [QRN47la37gw](https://unsplash.com/photos/QRN47la37gw) |
| `jeans-azules.png` | Jeans azules | Pesce Huang (@pesce) | [nC4-PXzKZcI](https://unsplash.com/photos/nC4-PXzKZcI) |
| `vestido-blanco.png` | Vestido blanco | Lauren Richmond (@lashleyrich) | [DnOgzmRYFeg](https://unsplash.com/photos/DnOgzmRYFeg) |
| `zapatos-rojos.png` | Zapatos rojos de agujetas | NordWood Themes (@nordwood) | [RxOf8t6S6YM](https://unsplash.com/photos/RxOf8t6S6YM) |
| `botines-cafe.png` | Botines café | mostafa mahmoudi (@mostafa_mahmoudi2) | [3OZr-hLbsq0](https://unsplash.com/photos/3OZr-hLbsq0) |

## Procesamiento

1. Descarga en 1600 px de ancho desde `images.unsplash.com` (27/10/2026).
2. Fondo eliminado en macOS con el recorte de sujeto de Apple Vision (`VNGenerateForegroundInstanceMaskRequest`, la misma función que iOS 17), recortado al contorno de la prenda. Se conserva el gancho.
3. PNG con transparencia, redimensionado a 640 px de alto (calzado: 420 px en su lado mayor). Total aproximado: 3.1 MB.

Se descartaron dos pares de tenis por llevar logo de marca, otro por quedar pegado a una bolsa y otro por tener la marca impresa en la plantilla.

Al reemplazar o agregar una foto, actualiza esta tabla con autor, enlace y licencia.

## Ejemplo del probador

Las imágenes `mirror-original.jpg`, `mirror-denim.jpg` y `mirror-blazer.jpg` son tres vistas sintéticas generadas para Tenue con ImageGen y exportadas desde un tríptico de 1536 × 1024. Se pidió una misma foto vertical frente al espejo, con encuadre y pose constantes, con playera blanca, chamarra de mezclilla y blazer negro. Se usan exclusivamente en el ejemplo local de comparación.

## Comparación de TestFlight

`tenue-try-on-original.jpg` es un recorte de una maqueta sintética de Tenue generada con ImageGen. `tenue-try-on-result.jpg` es la edición de Nano Banana 3 con la chamarra de Caio Coelho acreditada arriba. La instrucción pide conservar la persona, postura, encuadre, fondo y demás ropa de la primera referencia y vestirla con la prenda de la segunda. [Prueba y costo](../../docs/plan-probador.md#primera-generación-real--16122026). Las dos vistas se muestran localmente en desarrollo y en el perfil de TestFlight.

## Espejo de la revisión privada del marketplace · 22/12/2026

Dos imágenes sintéticas generadas con ImageGen para el [recorrido de la chamarra](../../docs/marketplace/README.md). Cada archivo de 1254 × 1254 contiene dos vistas de 627 × 1254. La demo local encuadra una mitad a la vez. No se usaron fotos personales. Las prendas de referencia conservan sus créditos arriba.

Instrucciones de generación resumidas

- [Vestido](market-dress-pair.png). Usar como referencias `tenue-try-on-original.jpg`, `tenue-try-on-result.jpg`, `vestido-blanco.png`, `zapatos-rojos.png` y `chamarra-mezclilla.png`. Crear un díptico cuadrado con la división exacta al centro. Misma persona adulta sintética, pose, encuadre de cuerpo completo y habitación de luz cálida, tomando una foto en el espejo. Vestido blanco largo de encaje sin mangas y zapatos bajos rojos con agujetas. Solo a la derecha añadir la chamarra de mezclilla azul oscuro abierta con cuello color camel. Sin interfaz ni texto.
- [Jeans](market-jeans-pair.png). Usar el primer díptico y las referencias `playera-blanca.png`, `jeans-azules.png` y `chamarra-mezclilla.png`. En ambas mitades sustituir el vestido por una playera blanca fajada y jeans azules de tiro alto y pierna ancha. Mantener zapatos rojos, modelo, pose, fondo y encuadre. La chamarra se lleva solo a la derecha.

## Foto de tienda de la entrega 01 E · 22/12/2026

Imagen sintética generada con ImageGen, integrada como WebP en la [maqueta aprobada](../../scripts/marketplace/approved.html), para la entrada en tienda física del [recorrido simulado](../../docs/marketplace/README.md). No representa una tienda ni una venta real. La foto de referencia conserva el crédito de Caio Coelho y la licencia indicados arriba.

**Prompt resumido:** usar `chamarra-mezclilla.png` como referencia y conservar la misma chamarra índigo sobre un gancho de madera en una boutique, con un perchero a la derecha, pared marfil y luz de sol desde la izquierda. Sin textos ni personas.
