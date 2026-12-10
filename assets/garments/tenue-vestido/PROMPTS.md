# Tenue vestido — prompts para generar

Borrador del 9/12/2026. Las imágenes se generan con la misma herramienta que la familia de prendas (`image_gen`). Cuando estén aprobadas, se registran en [prompts.json](../prompts.json) con su prompt final y se integran en la app.

## Referencias que se adjuntan

1. [`assets/brand/app-icon.png`](../../brand/app-icon.png): la forma y el color de Tenue.
2. [`assets/garments/stickers/tee.png`](../stickers/tee.png): el trazo de la familia de prendas.

## Prompt base

Pega esto en cada imagen y añade al final la línea de la prenda.

> Ilustración de un personaje: Tenue, el fantasma de la imagen 1. Conserva exactamente su forma: cabeza redonda, lados rectos y la parte de abajo que se desvanece. Conserva su color: azul marino sólido #1D2D55, que se va volviendo transparente hacia abajo. Tiene dos ojos pequeños de color #F7F5F0 y no tiene boca, brazos ni piernas. Tenue lleva puesta la prenda que se indica abajo, ajustada a su cuerpo como si de verdad la trajera puesta: debe seguir su silueta, no flotar encima. La prenda va con el trazo de la imagen 2: contorno grueso, redondeado y un poco irregular, en azul marino #1D2D55, relleno #F7F5F0 y pocos detalles interiores. La prenda no tiene cara. Una sola figura de frente y centrada, con fondo transparente. Sin sombra, texto, marcas ni logotipos. Formato cuadrado de 1024 px.

## Una línea por prenda

| Archivo | Línea que se añade |
|---|---|
| `tenue-tee.png` | Lleva una playera de manga corta; las mangas asoman a los lados del cuerpo. |
| `tenue-shirt.png` | Lleva una camisa con cuello y botones. |
| `tenue-sweater.png` | Lleva un suéter tejido con puños y cuello redondo. |
| `tenue-jacket.png` | Lleva una chamarra abierta con solapas y dos bolsillos. |
| `tenue-dress.png` | Lleva un vestido de tirantes que se abre en la parte de abajo, donde Tenue se desvanece. |
| `tenue-trousers.png` | Lleva un pantalón; como no tiene piernas, el pantalón cuelga desde su cintura y le da forma de piernas. |
| `tenue-sneakers.png` | Dos tenis asoman justo donde Tenue se desvanece, como si flotara sobre ellos. |
| `tenue-boots.png` | Dos botas asoman justo donde Tenue se desvanece, como si flotara sobre ellas. |
| `tenue-scarf.png` | Lleva una bufanda enrollada en el cuello, con una punta que cuelga al frente. |

## Al revisar

- La forma y el azul de Tenue deben ser iguales en todas las imágenes. Descarta la que cambie de silueta, agregue boca o brazos, o use otro azul.
- La prenda debe reconocerse a 64 px, el tamaño de las tarjetas de categoría.
- Sin texto ni marcas. Fondo transparente de verdad, no blanco.

## Colección integrada · Texturas reales

Esta dirección sustituye al borrador de trazo para la ropa de Tenue. Los stickers del clóset se mantienen aparte. Las capas son PNG transparentes de 480 × 480, alineadas con el encuadre de 800 unidades del personaje. Los ojos y el cuerpo los dibuja la app.

### Prompts de producción resumidos

Referencia de la camisa: icono de Tenue. Para el camisero, la camisa de popelina. Para las siete prendas de la colección, el camisero de mezclilla.

Keep the flat arched navy Tenue ghost, ivory oval eyes, no limbs or mouth. Dress it below the eyes in photorealistic miniature fashion, fitted to the wide cylindrical mascot, tactile fabric, soft daylight, real seams and folds. Transparent square, no text, logos, floor or cast shadow. Leave visible ghost fade under the hem.

| Archivo | Indicación de prenda |
| --- | --- |
| shirt.png | Powder blue cotton poplin button-down, pearl buttons, rolled cuffs and curved tails. |
| denim.png | Casual light washed chambray A-line shirt dress, pointed collar, folded sleeves, chest pocket and ivory snaps. |
| hoodie.png | Heather gray heavyweight oversized hoodie, cream drawcords, ribbed cuffs, kangaroo pocket. |
| sweater.png | Warm ivory fisherman wool sweater, braided cables, chunky ribbed crew neck and folded cuffs. |
| jacket.png | Cropped vintage indigo trucker jacket, twin flap pockets, metal buttons, tobacco stitching. |
| blazer.png | Oatmeal linen blazer, notched lapels, single horn button and ruched sleeves. |
| scarf.png | Cherry, apricot and cream check wool scarf, one wrap, short fringed ends swept right. |
| tee.png | White heavyweight cotton crewneck tee, relaxed boxy cut and double needle seams. |
| dress.png | Sage washed linen sundress, broad straps, square neck and gathered A-line skirt. |

Se aisló la tela de los originales para superponerla al cuerpo de cada tema. Las cinco piezas siguientes se generaron directamente como capas usando la playera blanca como guía.

Output only the front of the garment, remove all ghost, eyes, person and background. Transparent neckline and negative space. Photorealistic miniature product for a wide cylindrical mascot, soft even light, detailed fabric, short length, centered front view.

| Archivo | Indicación de prenda |
| --- | --- |
| tank.png | Ribbed ivory cotton sleeveless tank top, broad straps, deep scoop neckline and straight hem. |
| black.png | Jet black cotton basic crew neck T-shirt, plain boxy short sleeves, subtle folds. |
| blouse.png | Blush pink poplin blouse, two tied bows down center, short puff sleeves and cropped peplum. |
| vest.png | Tailored sleeveless espresso brown linen waistcoat, deep V, three tortoiseshell buttons and pointed split hem. |
| skirt.png | Burgundy pleated tennis skirt, flat waistband, silver side buckle and wide box pleats. |
