# Diseño y personalización

Actualizado: 9 de noviembre de 2026. Criterios de diseño de la app local de Expo, incluyendo la revisión de textos e ilustraciones. Prioridad: aprender móvil y explorar el producto. La evidencia de implementación está en [evaluación](evaluacion.md).

## Referencias y traducción al producto

- **Revolut:** su anuncio de Revolut 10, publicado el 10/10/2023, describe temas, fondos, widgets y navegación personalizables. Tomamos la idea de permitir que la persona adapte la interfaz a su uso. Es una referencia histórica oficial; no una auditoría de la app actual de 2026. [Fuente](https://www.revolut.com/blog/post/revolut-10/).
- **Resend:** su guía de diseño propone cercanía con clientes, claridad y resolver problemas concretos. Su filosofía pide una primera experiencia rápida, sin decenas de pasos. Lo traducimos en pocas decisiones, valores iniciales útiles y un resultado visible de inmediato. No copiamos su estética como sustituto de esas decisiones. [Diseño, actualizado el 27/08/2026](https://resend.com/handbook/design/how-we-think-about-design), [filosofía](https://resend.com/philosophy).
- **Tablero High Taste Apps:** [colección de Appllama](https://appllama.io/u/jaimin/high-taste-apps) revisada el 9/11/2026; solo sus pantallas de bienvenida son públicas. Fija el nivel al que apuntamos: una idea por pantalla, un protagonista grande y una sola acción principal. De daplit tomamos la idea de mostrar objetos reales como stickers, no su retícula ni sus textos.

## Dos capas, dos efectos

**Gustos para vestir** afectan el orden de las sugerencias: hasta tres estilos opcionales, colores preferidos, colores a evitar, ocasión y rotación. La disponibilidad y compatibilidad básica se respetan antes de ordenar por gusto. Un estilo no desbloquea categorías ni excluye prendas por género.

**Cómo quiero usar la app** afecta la presentación: temas Niebla (por defecto desde el 10/12/2026: Tenue en el azul marino del icono sobre el hueso del arranque), Lino, Papel, Medianoche, Salvia, Chicle (rosa juguetón) y Malva (rosa empolvado); disposición Compacta o Amplia; opción de mostrar motivos. Elegir Medianoche no convierte el vestuario en oscuro, y Chicle o Malva no favorecen prendas rosas: el tema no cambia la puntuación. Ocultar motivos no oculta advertencias o errores necesarios para decidir.

Un estilo es una preferencia declarada, no una propiedad descubierta en una foto. Con los atributos actuales, el motor solo puede aproximarlo mediante reglas explicables. No inferir material, corte, marca, silueta o ajuste corporal; no decir «aprendimos tu estilo» por completar el formulario.

## Bienvenida y cinco pasos con Tenue

Desde el 9/12/2026 el onboarding lo guía Tenue, el fantasma del icono ([Tenue.tsx](../src/components/Tenue.tsx)). En cada paso comenta en una burbuja y debajo va la pregunta, que es el encabezado para lectores de pantalla. Cambia de expresión según el momento: ojos felices, mirada hacia arriba o un guiño. Tenue toma el acento de cada tema (marino en Niebla, terracota en Lino, lavanda en Medianoche, rosa en Chicle…) y sus ojos el papel; se desvanece hacia abajo. La burbuja se asienta al aparecer y no se mueve con Reducir movimiento.

Primero va la persona y la app, y al final la ropa ([Onboarding.tsx](../src/components/Onboarding.tsx)):

1. **Tu nombre.** Opcional; aparece en Hoy junto a la fecha.
2. **Elige un tema.** Las mismas tarjetas de Ajustes. Al elegir uno, el resto del onboarding cambia en el acto.
3. **¿Qué haces en una semana normal?** La rutina, desde el 10/12/2026: ocho actividades en una cuadrícula de dos columnas, cada una con Tenue vestido para ella (sudadera para En casa, blazer para Trabajo…). Se eligen todas las que se quieran o ninguna; nada viene marcado. El botón dice «Así es mi semana» con alguna elegida y «Continuar» sin ninguna. La rutina no elige el plan de hoy ([ADR-016](adr/0016-rutina-y-plan-del-dia.md)).
4. **Tus colores.** El selector de Mi estilo, con cada color como una tarjeta grande de ese color.
5. **¿Con qué ropa empezamos?** Dos tarjetas: con tu ropa o con el clóset de ejemplo. Al volver a personalizar, este paso termina con **¡Listo!** y no toca la ropa.

Los estilos (Así me visto y Quiero probar) ya no se preguntan aquí: viven en Mi estilo. Tampoco se pregunta qué se complica al vestirse ni la ciudad; el clima automático se activa desde la píldora de Hoy. No se pregunta género: la app no lo usa, y se pediría solo cuando una función lo necesite, diciendo para qué.

En el primer arranque, antes del paso 1, la bienvenida muestra a Tenue grande y contento, «Qué bueno que llegaste.», una frase de qué hace, **Empezar** y que no hace falta cuenta. No se persiste: si la persona cierra la app a mitad del alta, vuelve al paso guardado sin repetirla. Editar preferencias no la muestra. En el pie, la acción principal es una píldora, **Lo hago después** queda al centro y **Atrás** es un botón redondo con flecha.

El [guardarropa de Tenue](guardarropa-tenue.md) incluye 14 variantes de tela para 12 tipos en todos los temas. Tenue lleva camisa al elegir el tema y cambia de ropa en Más detalles según el tipo y, para playera y vestido, el primer color.

## Tono de la app

La referencia es el [onboarding de Letterly](https://x.com/bthreeagency/status/2119753178753507565), observado en video el 9/11/2026. Tomamos su forma de comunicar, no sus frases, personajes ni pantallas de pago.

**Reglas de voz**

1. **Un personaje habla.** Tenue, el fantasma, se presenta y comenta en primera persona. Las prendas no hablan ni tienen nombre: hasta el 9/12/2026 lo hacían Tere, Cami, Chama, Teni y Bufi, y se retiraron para que la app no dependa de la ropa si crece hacia el estilo de vida.
2. **Burbuja y pregunta van separadas.** La burbuja es pequeña y conversa; la pregunta va sola, grande y es el encabezado para lectores de pantalla.
3. **Reacciona a lo que dices.** Usa el nombre cuando lo hay y responde a cada elección diciendo lo que la app hace de verdad.
4. **Los botones avanzan la historia.** «Empezar», «Este me gusta», «Ahora los colores». Saltar se dice sin culpa: «Lo hago después».
5. **La confianza se dice con la misma voz, sin rodeos.** «Sin cuenta. Tus datos se quedan en tu teléfono.»
6. **Cierre con nombre.** «Todo listo, Alex.»
7. **Español natural y neutro.** Cálido y de tú, sin modismos fuertes ni chistes forzados. Se dice «outfit» en lugar de «conjunto».
8. **El inglés no es una traducción literal.** Las mismas reglas con frases propias del inglés: contracciones (*I’m*, *We’re*), «outfit» e «item» en lugar de «garment». Tenue habla igual en inglés: «I’m Tenue.» Los tonos de la colorimetría usan los nombres habituales en inglés (*Light Spring*, *Deep Winter*).

Todo texto visible vive en los catálogos de [src/i18n](../src/i18n/): `es.ts` es la fuente y `en.ts` repite su forma. Un texto nuevo se escribe en los dos ([ADR-012](adr/0012-idiomas-con-catalogos-tipados.md)). El nombre de la app, «Tenue», no se traduce.

**Límites**

- Permisos y envío de fotos, privacidad, tono de piel, errores que afecten datos, validaciones y datos del clima se escriben claros y sin personaje.
- Humor sobre la ropa, nunca sobre la persona. Sin palabras con género para hablarle a quien usa la app; los nombres son de las prendas.
- Una voz amable no sustituye decir «clóset de ejemplo» o «prendas ficticias».
- Un mensaje de error dice primero qué pasó y qué hacer.

## Tradeoffs deliberados

- Cuatro pasos aún cuestan atención: todo lo opcional admite continuar, y los cambios se pueden hacer después.
- Los interruptores pasan por [Toggle.tsx](../src/components/Toggle.tsx): en web el componente estándar no dibuja el riel apagado y pone un botón verde azulado que no pertenece a ningún tema.
- Seis temas aumentan la superficie de verificación: usar roles de color compartidos para paneles, campos, estados, iconos y texto; comprobar especialmente Medianoche. Cambiar solo el fondo dejaría una personalización incompleta.
- La preferencia de estilo puede mejorar el orden sin generar opciones nuevas cuando el clóset es pequeño. Probar con candidatos suficientes y reconocer ese límite.
- Preferir colores es una señal suave; evitarlos restringe. La interfaz debe explicar esa diferencia en lugar de prometer variedad ilimitada.

## Aceptación y evidencia

1. Alta desde almacenamiento vacío: completar sin nombre, estilo ni ciudad, sin que aparezca una solicitud de permisos que la persona no pidió; probar una ruta propia y otra demo por separado.
2. Elegir opciones en cada paso, retroceder y reiniciar a mitad: recuperar decisiones y paso. Finalizar, reiniciar y recuperar preferencias aplicadas.
3. Usar un clóset con varias combinaciones comparables: cambiar estilos o colores preferidos y observar una modificación explicable de puntuación/orden. Un cambio de tema no modifica el ranking. La falta de cambio con un solo candidato no prueba un fallo.
4. Con prendas, fotos, conjuntos e historial existentes: entrar a personalizar y finalizar; comparar esos datos antes y después. Ningún conjunto propio debe convertirse en demo ni desaparecer.
5. Previsualizar y aplicar todos los temas en onboarding, pantallas principales, editor y hojas. Compacta/Amplia debe cambiar la densidad o jerarquía de forma visible sin perder acciones. Texto, selección y foco deben seguir legibles.
6. Desactivar motivos: desaparece la explicación opcional, permanecen advertencias de disponibilidad, compatibilidad y almacenamiento.

Separar evidencia de **código**, **tests** y **uso real**. Typecheck o exportación web no prueban reinicio nativo, cámara, contraste visual ni que la persona entienda sus elecciones. Para el piloto, observar si completa el flujo sin ayuda y puede explicar qué cambió; no medir éxito solo por finalizar cuatro pantallas.

## Hoy como mesa de stickers

Las tres pestañas abren directo en su contenido. La barra inferior flota sobre el margen de seguridad y resalta la pestaña activa con el fondo suave del tema. Hoy muestra el número del día local a 18 pt, Mi clóset usa un gancho y Mi estilo lleva el fantasma. Cada icono conserva su etiqueta visible. Hoy abre en el outfit. Arriba van la fecha, el título y una píldora con el clima y la ocasión, que abre el mismo editor y sigue diciendo «manual» cuando lo es. Con clima automático y dato reciente no hay nada más que decir: la app lo renueva sola. Solo cuando falta el dato aparece, bajo las acciones, una línea sin personaje que dice por qué y que se usa el clima manual, con **Actualizar** al lado.

Desde el 12/12/2026, sin prendas se muestra [Abrimos tu clóset](../src/components/today/ClosetStart.tsx), con Tenue y las cajas a todo el ancho disponible hasta 340 pt. **Agregar mi primera prenda** abre la captura con las mismas opciones de cámara, galería y alta sin foto de Mi clóset. Con prendas insuficientes se explica qué falta y se conserva el acceso a Mi clóset y a revisar el estilo o recuperar ideas descartadas.

Con sugerencias, Hoy presenta primero la mesa de prendas. Debajo van los puntos centrados y después Tenue con los motivos y las advertencias de la página activa. Las hojas de detalle y el estilista conservan sus notas arriba.

Cada idea ocupa una página: se desliza o se tocan los puntos, sin contador escrito. Las prendas van como stickers sobre un fondo de puntos, un poco giradas y grandes; tocar una abre su cambio y el resultado se queda en esa misma página ([useDeckSwaps.ts](../src/hooks/useDeckSwaps.ts)). Una prenda con foto va sin etiqueta: la foto ya dice cuál es y su nombre sigue en la etiqueta accesible. La etiqueta con nombre y colores queda bajo los dibujos, que no muestran color, y en la prenda fija de Combínala. Debajo hay una sola acción principal, **Hoy me lo puse**, con Guardar y **Prefiero otro** como botones de icono. Los tres actúan sobre la idea que está a la vista.

Bajo esas acciones queda lo menos posible, y nada con forma de botón que compita con la principal ([TodayScreen.tsx](../src/screens/TodayScreen.tsx)):

- **Otra vuelta** es una fila con la prenda que la persona quiere usar más como sticker pequeño, su nombre y una flecha; abre Combínala ([WearMoreNudge.tsx](../src/components/today/WearMoreNudge.tsx)). Sin prenda marcada no aparece.
- **Elegir con IA**, que solo existe en desarrollo, es un enlace de texto. Mientras consulta dice «Consultando…»; si la IA eligió, lo dice en una línea; si falló, también.
- El aviso de clima descrito arriba, solo cuando falta el dato.

Con clima manual y sin prenda marcada, la pantalla termina en **Hoy me lo puse**.

Al aparecer, cada sticker «se pega»: llega un poco más grande y girado, y se asienta en unos 0,3 s ([StickerIn.tsx](../src/components/StickerIn.tsx)). En un grupo caen en orden, uno cada 60 ms. Ocurre una vez, cuando el sticker se muestra por primera vez: al abrir Hoy o una hoja con su mesa, al pedir otras ideas, al cambiar una prenda y al elegir una en Armar outfit. En el álbum solo se mueven los primeros doce, lo que cabe en una pantalla, para que un clóset largo no cueste nada. Deslizar entre ideas no lo repite. Con Reducir movimiento los stickers simplemente están. Solo se mueve el dibujo: el botón que lo rodea no cambia de lugar.

| Prenda | Sticker |
|---|---|
| Con recorte (propio o de ejemplo) | La foto sin fondo con un borde claro alrededor. |
| Con foto sin recortar | La foto en un marco claro cuadrado. |
| Sin foto | El dibujo genérico sin carita, sobre su propio papel. Para lectores de pantalla sigue siendo «Ilustración genérica». |

El papel del sticker es claro en todos los temas, como un sticker real sobre cualquier superficie; por eso el dibujo no se tiñe con el tema en Hoy. Lo único del tema que se escribe sobre ese papel es la marca de un sticker de palabra («✦» o «✓»): usa el rol `stickerMark`, que en los temas claros es su acento y en Medianoche conserva el de Lino, porque un acento pensado para fondo oscuro no se lee sobre papel claro. Un test comprueba ese contraste en los siete temas. En iOS cada sticker se rasteriza (`shouldRasterizeIOS`): se dibuja una vez con su borde y su sombra y se reutiliza al desplazarse, porque la sombra de una vista sin fondo es costosa de calcular en cada cuadro. Los colores de la prenda siguen aparte, en la etiqueta con su nombre.

Los motivos van en una burbuja con la voz de Tenue, como en el onboarding: «Hoy vamos en plan urbano.» en lugar de «Estilo: urbano». El dominio devuelve cada motivo como código ([reasons.ts](../src/domain/reasons.ts)) y [describe.ts](../src/i18n/describe.ts) lo dice en el idioma activo sin añadir afirmaciones; un texto que no reconoce se muestra tal cual. Se dicen hasta dos. Las advertencias no cambian de voz ni se ocultan al desactivar los motivos.

**Algo nuevo** aparece junto al indicador de páginas cuando hay un objetivo de estilo; para lectores de pantalla se llama «Hoy me animo a algo nuevo». El aviso de categorías faltantes solo se muestra con ese modo encendido.

La altura de la mesa se calcula con la pantalla para que la acción principal quede a la vista sin desplazarse en un teléfono de 812 puntos; en pantallas más bajas la pantalla se desplaza. La disposición Compacta usa una mesa más baja.

## Mi estilo como tablero

Mi estilo deja de ser una lista de paneles con botón. Arriba, sobre el mismo fondo de puntos, van los estilos como stickers de palabra: **Así me visto** abre una hoja con solo esos estilos y **Quiero probar** abre la hoja Cambiar mi estilo, que ya no repite los actuales; los de objetivo llevan «✦», como Algo nuevo en Hoy. Sin estilos elegidos, cada fila muestra un hueco punteado que dice qué elegir. Cada fila es un solo botón con su texto de acción.

Debajo, **Guardados** es una fila que se desliza con cada outfit como collage pequeño; tocar uno abre el outfit. A ese tamaño los recortes van sin borde, porque mediría menos de un píxel.

**Colores** usa el mismo selector del onboarding ([ColorPicker.tsx](../src/components/ColorPicker.tsx)): una pestaña para «Me gustan» y otra para «Prefiero evitar» sobre una sola cuadrícula, en lugar de dos listas de doce.

La pantalla termina ahí: estilos, guardados y colores son lo que describe a la persona. Lo que solo cambia cómo se ve o se comporta la app va en la hoja **Ajustes** ([SettingsSheet.tsx](../src/screens/SettingsSheet.tsx)), que se abre con el botón redondo junto al título:

- **Tema**: los temas en una fila que se desliza; cada tarjeta es una mini pantalla de Hoy con su paleta y los stickers. La fila abre en el tema en uso, con un poco del anterior a la vista.
- **Vista**, **Explicaciones** y, en el teléfono, **Vibración**.
- **Esperar para repetir una prenda**: Nada, 3, 7 o 14 días. La etiqueta sustituye al párrafo que lo explicaba.
- **Volver a personalizar**: abre los cuatro pasos del inicio; conserva prendas, fotos, guardados e historial.
- **Tus datos**: tres frases sin personaje sobre dónde se guarda todo, qué pasa al borrar la app y que solo Analizar foto envía la foto de una prenda a OpenAI. Debajo, cuántas prendas propias y usos hay, y el crédito de Open-Meteo que pide su licencia.

Un cambio en la hoja se guarda al tocarlo, como antes en la pantalla; no hay botón de aplicar.

## Mi clóset como álbum

Desde el 17/12/2026, Mi clóset es una **vitrina** de dos columnas sobre el color del tema, sin fondo de puntos ([ShowcaseGrid.tsx](../src/components/closet/ShowcaseGrid.tsx)). Cada prenda va como sticker, un poco girada, sobre su propia luz: un brillo suave arriba con el color de tarjeta del tema (`white`) y una sombra en el piso con su tinta. Los filtros son pestañas de texto con una línea bajo la elegida ([CategoryTabs.tsx](../src/components/closet/CategoryTabs.tsx)). El nombre ocupa hasta dos líneas y una prenda en lavandería se ve atenuada con su etiqueta. Las hojas siguen usando el álbum de tres columnas.

Al agregar prendas, cada foto se recorta en el teléfono con el módulo nativo (iOS 17 o posterior); si falla, la prenda conserva su fondo. Para las prendas que ya tenían foto, Mi clóset ofrece **Quitar el fondo a N prendas**, que las recorta una por una sin enviar nada y conserva la foto original.

El clóset de ejemplo usó hasta el 10/11/2026 un perchero con prendas colgadas de canto que giraban de frente al elegirlas. Se retiró a petición de la persona después de probarlo en su teléfono: la animación no convencía y era la única pantalla que no seguía la base de stickers. Con él se fueron el panel de la prenda elegida y su interruptor de disponibilidad en esa vista; la disponibilidad se cambia en el editor.

El clóset vacío muestra, en una burbuja, lo que necesita un outfit y tres stickers de dibujo (arriba, abajo y calzado, este marcado como opcional); debajo van **Agregar prenda** y **Ver el clóset de ejemplo**, que sigue siendo una elección explícita. La cuenta de prendas va sobre el título y **+ Agregar prenda** a su lado.

En desarrollo, abajo a la izquierda hay una etiqueta pequeña «Prueba: Actual» que abre el selector de clósets de prueba ([CONTRIBUTING](../CONTRIBUTING.md)). Una app publicada no la muestra.

Con el clóset vacío, Tenue dice el primer paso: agregar una prenda, y que con una de arriba, una de abajo y calzado arma el primer outfit. Debajo van tres huecos punteados con esos dibujos y **+ Agregar prenda**, con un borde que pasa despacio por los colores del tema ([GlowButton.tsx](../src/components/GlowButton.tsx)); con Reducir movimiento se queda quieto en el acento. **Ver el clóset de ejemplo** es un enlace debajo. Mientras está vacío no aparecen el botón de la cabecera ni **Armar outfit**.

Al guardar una prenda con foto, las seis categorías se ven a la vez, cada una con su dibujo, y ninguna viene elegida: así una chamarra no se guarda como parte de arriba por costumbre ([CategoryGrid.tsx](../src/components/capture/CategoryGrid.tsx)). Los rótulos son «¿Qué prenda es?» y «Color»; la prenda ya no habla en esa pantalla.

## Las hojas

Las hojas siguen la misma base que las pestañas: la prenda como sticker sobre el fondo de puntos y una acción principal. Usan el mismo margen lateral que una pantalla, para que la mesa y los álbumes lleguen a los dos bordes. Cuando la acción principal cierra un formulario o una selección larga, va fija al pie de la hoja y no al final del contenido.

| Hoja | Qué muestra |
|---|---|
| **Tu outfit** | La misma mesa de Hoy con una sola idea: burbuja con los motivos, stickers que abren su cambio, Guardar y **Hoy me lo puse**. Sin **Prefiero otro**, porque no hay otra idea que la reemplace. Un guardado avisa en una línea que se muestra tal como estaba y no considera el clima de hoy. |
| **Cambiar** | Un álbum de stickers de tres columnas con las prendas que pueden entrar. Arriba dice a cuál reemplazan y que solo hay prendas disponibles, sin los colores que la persona evita. |
| **Combínala** | Las ideas en páginas, como en Hoy. La prenda elegida lleva la etiqueta invertida y no se toca; las demás abren su cambio. Al cerrar un cambio se vuelve a la idea que estaba a la vista. |
| **Armar outfit** | Arriba, fija, una mesa pequeña con el outfit que se va formando: un sticker por prenda elegida y un hueco punteado con el nombre de cada categoría obligatoria que falta. Debajo, cada categoría es una fila de stickers que se desliza; tocar uno lo elige o lo quita, y el elegido lleva una palomita. **Guardar outfit** va al pie; si falta algo, dice qué categoría. |
| **Agregar o editar prenda** | Arriba, la prenda como el sticker que verá el resto de la app, con su etiqueta de colores y nombre; cambia al elegir foto, categoría o color. **Guardar** va al pie. Al cerrar con cambios, la pregunta **¿Descartar cambios?** ocupa ese mismo pie. |

En iPhone la hoja empieza bajo la barra de estado y su pie deja libre el indicador de inicio. Con el teclado arriba, el pie queda pegado al teclado y el campo de nombre del editor se desplaza para quedar a la vista. El fondo de puntos se dibuja con el tamaño medido de su contenedor, no con porcentajes: en nativo un porcentaje deja fuera el margen interior y no sigue a un contenedor que crece.

El compositor sigue eligiendo por categorías; no es un lienzo para arrastrar prendas. En **Así me visto** y en Cambiar mi estilo los estilos se eligen como en el onboarding: stickers de palabra, hasta tres, y un cuarto se rechaza diciendo por qué ([StylePicker.tsx](../src/components/style/StylePicker.tsx)). La colorimetría no cambia de contenido.

**¿Qué tienes planeado?** (antes Clima y ocasión) pide solo lo que cambia una sugerencia, en el orden en que más se toca: primero el plan de hoy, uno solo, con los de la rutina primero y **Ver todos los planes** para el resto; tocar el elegido lo quita y deja un día ordinario. Después el clima, con dos pestañas. La píldora de Hoy dice el nombre del plan («22° · En casa») o «Día a día» sin plan. El plan dura solo ese día local; al volver otro día, Hoy abre con un día ordinario, o con la única actividad de la rutina si no es Eventos. En **Manual** hay una tarjeta con la temperatura, que se sube o baja con dos botones y sigue cambiando si se mantienen pulsados, y el interruptor de lluvia. En **Automático** va la ciudad en una fila con **Cambiar**, que despliega la búsqueda y **Usar mi ubicación** con su aviso de privacidad, y una línea que dice qué clima manual se usa cuando no hay dato reciente, con **Cambiar** para ajustarlo. **Ver outfits** va al pie. Ya no se preguntan la ciudad en modo manual ni la estación: ninguna sugerencia las usa, y sus valores guardados se conservan. La hoja tampoco nombra al proveedor del clima; su crédito, que la licencia de los datos exige, está una sola vez en Mi estilo → Almacenamiento.

## Agregar prenda

Lo esencial va primero y se elige mirando, no leyendo listas: la foto, que es opcional; **¿Qué es?**, con los seis dibujos de la app como stickers, donde el elegido queda a color con su palomita y los demás atenuados; y **¿De qué color?**, con las doce muestras en dos filas, cada una con su nombre debajo para no depender solo del color. Una prenda nueva empieza sin color para no guardar «Negro» por accidente.

El nombre es opcional y vive en **Más detalles**, junto a las ocasiones, el abrigo, la lluvia y los estilos; si queda vacío se guarda «Categoría · color» (p. ej. «Capa exterior · café»), con separador para no forzar concordancia de género. La etiqueta bajo el sticker de la vista previa muestra el nombre que se va a guardar.

La vista previa es un sticker sobre el fondo de puntos: el recorte con borde, la foto en su marco o, sin foto, el dibujo genérico de la categoría, que para lectores de pantalla sigue siendo «Ilustración genérica».

Con una foto elegida, en iOS 17+ con la build de desarrollo aparece **Quitar fondo** (se hace en el teléfono; la foto no se envía). El resultado se ve en la vista previa; **Usar la foto con fondo** lo descarta. El álbum y Hoy prefieren el recorte. [ADR-006](adr/0006-recorte-de-fondo-en-dispositivo.md).

**Más detalles** va plegado y con un resumen de los valores actuales. El abrigo inicial depende de la categoría hasta que la persona elige uno. **Disponible** solo aparece al editar: una prenda nueva se agrega disponible y el clóset ya permite cambiarlo. No se añaden campos que el recomendador no use (marca, talla, material); cada uno es fricción sin efecto en las sugerencias.

## El probador como espejo

El probador es la única parte de la app donde la protagonista es una foto de la persona, así que cambia dos costumbres del resto ([`src/components/try-on/`](../src/components/try-on/)):

- **La foto ocupa la pantalla.** Se ve completa, con una copia desenfocada rellenando los lados, y las decisiones van en una bandeja con esquinas redondas sobre ella. Los controles que flotan sobre la foto llevan su propio fondo.
- **Las prendas son fichas de producto, no stickers.** Rectas, sin borde de papel ni giro: la foto de la prenda llenando la ficha, o su recorte sobre un fondo liso. Dos prendas se comparan mejor si se presentan igual. Fuera del probador siguen siendo stickers.
- **Una idea por pantalla y una acción principal:** tu foto, elige hasta dos, confirma, espera, compara. Tenue frente al espejo pide la foto y acompaña la espera. El aviso de qué fotos salen y a dónde se dice claro y sin personaje.
- **Nada simulado pasa por generado.** Un resultado dice «Vista aproximada»; la simulación de desarrollo dice «Simulación».

## Texto e ilustraciones

Usar títulos, acciones y ayudas breves. Antes de dejar una frase en pantalla, pasarla por estas preguntas, que salieron de simplificar Clima y ocasión y se aplicaron después a toda la app:

1. **¿Cambia lo que la persona hace o lo que recibe?** Si solo explica cómo funciona por dentro («Elegir un color lo quita del otro grupo», «El análisis no cambiará el formulario»), sobra.
2. **¿Lo dice ya un control?** Una etiqueta, un botón o un estado visible sustituyen a la frase («Lo evitas» en la muestra, la prenda fija con su etiqueta invertida).
3. **¿Se pide algo que el resultado no usa, o que tiene un valor inicial razonable?** Entonces no se pregunta en el recorrido principal; va a Ajustes o no va.
4. **¿La regla solo importa en un caso?** Se dice en ese caso: la hoja Cambiar nombra los colores evitados solo cuando no queda nada que elegir y la persona evita alguno.

Se quedan, aunque sean texto: permisos y privacidad (qué foto sale del teléfono y a quién), que un clima es manual, que algo es de ejemplo, los errores que afectan datos y los créditos que exige una licencia. Se retiraron eslóganes, títulos promocionales de conjuntos y descripciones decorativas de estilos y temas. Los errores, restricciones y advertencias que ayudan a decidir permanecen visibles.

Las nueve ilustraciones de prendas siguen las referencias de Café Sinónimo aportadas por el usuario: una tinta, trazo redondo e irregular, espacios transparentes y caras pequeñas. Comparten recursos entre el clóset, los conjuntos y las vistas de apariencia. La tinta adapta el dibujo al tema; las muestras de color describen la prenda. Las fotos se muestran sin tintado.

En Hoy cada dibujo se muestra como sticker: la misma ilustración sin carita sobre una silueta clara con borde troquelado. Las prendas con carita (`stickers/crew/`) ya no hablan en el onboarding; la chamarra con carita sigue en el probador, que solo existe en desarrollo. Todos se generan con [garment-stickers.py](../scripts/garment-stickers.py) a partir de los originales, que no cambian.

Los dibujos son genéricos; su selección por categoría y algunas palabras del nombre no analiza la foto ni infiere estilo. La biblioteca todavía no distingue todos los tipos de prendas. [Archivos y prompts](../assets/garments/README.md). El nombre visible «Amplia» conserva el identificador persistido `editorial` para evitar un cambio de esquema innecesario.

La marca dentro de la app es el mismo fantasma del icono ([AppLogo.tsx](../src/components/AppLogo.tsx), que dibuja a [Tenue](../src/components/Tenue.tsx)). Toma el acento del tema y se desvanece hacia abajo; los ojos toman el color del papel. La pantalla de arranque nativa no conoce el tema: muestra el fantasma marino sobre el hueso del icono Niebla. Hasta el 8/12/2026 la marca fue un gancho con destello; sus [propuestas](../assets/brand/propuestas/02-en-el-gancho.svg) se conservan.

Desde el 8/12/2026 el icono de la app es un fantasma que se desvanece, pensado para Tenue, el nombre visible de la app desde ese día. [Niebla](../assets/brand/app-icon.png) (marino sobre hueso) es el icono general y el de iOS en apariencia clara; [Crepúsculo](../assets/brand/app-icon-dark.png) (hueso sobre azul grisáceo) es el de iOS en apariencia oscura. No hay variante tintada ni icono adaptable de Android. Cada PNG mide 1024 px, no lleva transparencia y sale de su SVG vecino (`app-icon.svg`, `app-icon-dark.svg`), exportado con `qlmanage -t -s 1024` y aplanado a RGB.
