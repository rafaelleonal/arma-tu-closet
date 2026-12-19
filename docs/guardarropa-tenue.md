# El guardarropa de Tenue

## Colección integrada

![Catorce variantes de Tenue a 88 puntos en los seis temas](tenue-coleccion.png)

[Tenue](../src/components/Tenue.tsx) dibuja el cuerpo, el degradado y los ojos. [TenueWardrobe](../src/components/TenueWardrobe.tsx) coloca encima una de las [capas transparentes](../assets/garments/tenue-vestido/PROMPTS.md). La ropa mantiene su textura en todos los temas.

En el paso de tema del onboarding aparece la camisa de popelina. En **Agregar o editar prenda → Más detalles → Tipo** y al revisar una propuesta de foto se muestra a Tenue en las categorías con ilustraciones. La captura rápida solo pide categoría y colores y conserva sus dibujos.

| Categoría | Opciones ilustradas |
| --- | --- |
| Arriba | Playera blanca o negra, sin mangas, camisa, polo, blusa de lazos, sudadera y suéter |
| Abajo | Falda plisada, jeans, shorts de mezclilla y joggers |
| Completa | Vestido de lino o camisero de mezclilla |
| Capa | Chamarra, blazer y chaleco |
| Accesorio | Bufanda |

El primer color seleccionado decide dos variantes. Negro activa la playera negra y azul el vestido camisero. Por defecto se muestran la playera blanca y el vestido salvia. Las demás ilustraciones son fijas. Sin tipo o con uno pendiente de ilustrar, Tenue aparece sin ropa en las categorías de la tabla. El calzado conserva todo el espacio para sus opciones.

[Detalle de la colección en Medianoche](tenue-medianoche.png)

Referencias anteriores: [lámina conceptual](tenue-temas.png) y [primera etapa vectorial](tenue-etapa-1.png).

## Qué cambia al elegir un tema

El cuerpo toma `rust` y los ojos toman `paper` de las [paletas](../src/theme/palettes.ts). El azul marino del icono es el cuerpo de Tenue en Niebla, el tema por defecto desde el 10/12/2026; la lámina de la colección es anterior y no lo incluye. Los valores de la tabla corresponden al código y la lámina los aproxima.

| Tema | Cuerpo | Ojos y fondo |
| --- | --- | --- |
| Niebla | #1D2D55 | #F4F2ED |
| Lino | #95462F | #F6F3EC |
| Papel | #373B44 | #FAFAFA |
| Medianoche | #CFBDF7 | #101113 |
| Salvia | #315F4C | #F0F4EF |
| Chicle | #B5175A | #FFF5F8 |
| Malva | #86435C | #F8F2F3 |

## Qué cambia al elegir una prenda

En el selector de temas, mantener la misma camisa para comparar colores. Al añadir ropa, mostrar a Tenue sin vestir hasta que la persona elija un tipo. Si cambia de blusa a vestido, cambiar solo la prenda. Conservar el tema y la expresión. Usar la foto original como vista previa separada. La ilustración representa el tipo de prenda y no predice cómo queda puesta.

El plan para las siguientes etapas abarca las 34 opciones de [prenda](../src/domain/types.ts). El color del personaje no determina género, preferencias ni recomendaciones. Una ilustración por tipo sobre el mismo cuerpo permite cubrir 238 combinaciones en siete temas.

| Tipo | Rasgo que identifica la prenda |
| --- | --- |
| `tee`, `shirt`, `polo` | Cuello redondo, cuello abierto con dos botones o cuello de punto con tapeta corta, respectivamente. |
| `blouse`, `tank` | Blusa con mangas abullonadas y lazo, o camiseta de tirantes anchos. |
| `sweater`, `hoodie` | Cuello de canalé o capucha detrás de la cabeza con cordones al frente. |
| `jeans`, `chinos`, `trousers` | Pretina con remaches, bolsillos diagonales o pinzas. Dejar que el bajo se desvanezca. |
| `shorts`, `skirt` | Dos bajos cortos o una sola falda plisada. |
| `joggers`, `leggings` | Cordón en la cintura o banda alta con costuras laterales. |
| `dress`, `jumpsuit` | Vestido de tirantes y vuelo continuo o enterizo con cierre central y dos bajos. |
| `sneakers`, `boots`, `loafers` | Agujetas, caña alta o antifaz sobre el empeine. El degradado entra en el par sin dibujar piernas. |
| `dress-shoes`, `sandals`, `heels` | Puntera lisa, tiras abiertas o tacón visible en tres cuartos. |
| `jacket`, `blazer`, `coat` | Chamarra con cierre, saco con solapas o abrigo largo de doble botonadura. |
| `cardigan`, `vest` | Tejido abierto con botones o chaleco sin mangas en V. |
| `hat`, `sunglasses` | Sombrero ajustado al arco o lentes translúcidos que dejan ver los ojos. |
| `belt`, `scarf`, `bag` | Hebilla central, bufanda con un extremo al aire o bolso cruzado. |
| `watch`, `jewelry` | Reloj sujeto a un puño vacío o collar corto bajo los ojos. |

## Criterios para la siguiente prueba

- Comprobar en dispositivo la playera negra en Medianoche y la blanca en Papel, a 88 puntos. Mantener las fotos originales sin tintar.
- Conservar el nombre de la prenda junto a la ilustración. Si un detalle se pierde, priorizar la etiqueta.

## Prompt de la lámina conceptual

Usar como referencias Tenue con cuello Oxford y con camisa de rayas. Crear una lámina horizontal 3:2 con seis columnas iguales en el orden y los colores de la tabla, encabezadas por sus nombres. Alinear tres filas de fantasmas idénticos con cabeza redonda, lados rectos, ojos ovalados y degradado inferior, sin boca ni extremidades. Primera fila con cuello marfil y dos botones, segunda con blusa azul claro de mangas abullonadas y lazo, tercera con vestido rojo de tirantes y falda plisada. Mantener la ropa igual en todas las columnas. Formas planas, sin contornos gruesos ni sombras.

## Escenas de Tenue

La propiedad `scene` de `Tenue` combina objetos transparentes con el fantasma del tema activo. Por ejemplo, `<Tenue scene="boxes" size={96} />` muestra el clóset vacío.

- `camera` acompaña las opciones de captura cuando la cámara aún no está disponible.
- `boxes` aparece al iniciar el clóset con ropa propia.
- `coffee` identifica «En casa» en el selector de actividades.
- `rain` y `sun` acompañan la lluvia y el cielo despejado en la tarjeta de clima.
- `mirror` acompaña la elección de foto. La generación tiene su propio [espejo de pie](../src/components/atelier/FittingMirror.tsx), con Tenue y un saco de lino.

[Ver las escenas](tenue-escenas.png) · [Comparar los siete temas](tenue-escenas-temas.png)

### Matcha y accesorios

- Estudio usa `matcha` con suéter y Ejercicio usa `shaker` con playera deportiva rosa y moño.
- Tiempo libre usa `oversized` sin otra prenda. Salidas combina `bow` y blusa. Eventos combina `bag` y vestido.
- La tarjeta del clima usa `umbrella` con chamarra cuando llueve y marca 20 °C o más. Por debajo conserva el impermeable.

Estas ilustraciones son iguales para todas las personas y no afectan las recomendaciones.

[Ver colección](tenue-girly.png) · [Ver los siete temas](tenue-girly-temas.png)

### Tu Tenue en Hoy

En **Mi estilo → Tu Tenue** puedes elegir clásico, audífonos, bufanda, matcha, moño, lentes o café. La app guarda la elección en el teléfono. El fantasma aparece junto a los motivos de cada outfit cuando están activados en Hoy.

En la captura de prendas, Tenue usa muestras de color durante el análisis y un gancho al confirmar una prenda. Para varias prendas se muestra el [perchero](../src/components/atelier/ClothesRack.tsx). Las esperas respetan la preferencia de movimiento reducido. [Ver las figuras](tenue-mi-estilo.png).

Los 34 tipos de prenda disponen de una ilustración genérica para cuando falta la foto. Para registros antiguos, la app consulta el nombre dentro de su categoría. Cuando el tipo es desconocido, muestra un gancho o una etiqueta. [Ver las ilustraciones](tenue-prendas.png).
