# Fotos del clóset de ejemplo

Fotos de prendas de ejemplo para el clóset demo y el perchero de **Mi clóset**. No son prendas de una persona usuaria: siempre se muestran marcadas como «Ejemplo».

## Origen y licencia

Las 10 fotos vienen de [Unsplash](https://unsplash.com) con la [Licencia de Unsplash](https://unsplash.com/license): uso gratuito, comercial o no, y modificación permitida, sin pedir permiso. No se pueden vender sin modificaciones importantes ni reunir para montar un servicio parecido o competidor. Se eligieron solo fotos gratuitas (ninguna de Unsplash+), sin personas y sin logos visibles.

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
