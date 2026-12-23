# Diseño y personalización

**Revisión privada · 22/12/2026.** Se aprobó el diseño de la entrada en tienda, la web, la captura y el espejo del [prototipo de compra](marketplace/README.md). El recorrido sigue simulado: esta aprobación de diseño no autoriza publicar ni operar compras o ventas. La propuesta separa la chamarra de tienda de los outfits del clóset y permite comparar sus medidas. En la app, tema e idioma siguen en Mi estilo → Ajustes. La venta tiene un ensayo independiente.

Actualizado: 22 de diciembre de 2026. Criterios de diseño de la app local de Expo, incluyendo la revisión de textos e ilustraciones. Prioridad: aprender móvil y explorar el producto. La evidencia de implementación está en [evaluación](evaluacion.md).

## Referencias y traducción al producto

- **Revolut:** su anuncio de Revolut 10, publicado el 10/10/2023, describe temas, fondos, widgets y navegación personalizables. Tomamos la idea de permitir que la persona adapte la interfaz a su uso. Es una referencia histórica oficial; no una auditoría de la app actual de 2026. [Fuente](https://www.revolut.com/blog/post/revolut-10/).
- **Resend:** su guía de diseño propone cercanía con clientes, claridad y resolver problemas concretos. Su filosofía pide una primera experiencia rápida, sin decenas de pasos. Lo traducimos en pocas decisiones, valores iniciales útiles y un resultado visible de inmediato. No copiamos su estética como sustituto de esas decisiones. [Diseño, actualizado el 27/08/2026](https://resend.com/handbook/design/how-we-think-about-design), [filosofía](https://resend.com/philosophy).
- **Tablero High Taste Apps:** [colección de Appllama](https://appllama.io/u/jaimin/high-taste-apps) revisada el 9/11/2026; solo sus pantallas de bienvenida son públicas. Fija el nivel al que apuntamos: una idea por pantalla, un protagonista grande y una sola acción principal. De daplit tomamos la idea de mostrar objetos reales como stickers, no su retícula ni sus textos.

## Dos capas, dos efectos

**Gustos para vestir** afectan el orden de las sugerencias: hasta tres estilos opcionales, colores preferidos, colores a evitar, ocasión y rotación. La disponibilidad y compatibilidad básica se respetan antes de ordenar por gusto. Un estilo no desbloquea categorías ni excluye prendas por género.

**Cómo quiero usar la app** afecta la presentación: temas Niebla (por defecto desde el 10/12/2026: Tenue en el azul marino del icono sobre el hueso del arranque), Lino, Papel, Medianoche, Salvia, Chicle (rosa juguetón) y Malva (rosa empolvado); disposición Compacta o Amplia; opción de mostrar motivos. Elegir Medianoche no convierte el vestuario en oscuro, y Chicle o Malva no favorecen prendas rosas: el tema no cambia la puntuación. Ocultar motivos no oculta advertencias o errores necesarios para decidir.

Un estilo es una preferencia declarada, no una propiedad descubierta en una foto. Con los atributos actuales, el motor solo puede aproximarlo mediante reglas explicables. No inferir material, corte, marca, silueta o ajuste corporal; no decir «aprendimos tu estilo» por completar el formulario.

## Bienvenida y cinco pasos con Tenue

Tenue ocupa el centro de [una misma escena](../src/components/onboarding/StoryStage.tsx) durante la bienvenida y los [cinco pasos](../src/components/Onboarding.tsx). La referencia para la continuidad es [el onboarding de Eliza](https://x.com/elizaognyanova1/status/2133285253166874936). El personaje permanece a la vista mientras cambian la pregunta y los controles de abajo. La pregunta es el encabezado para lectores de pantalla. Los cinco indicadores de avance comparten una etiqueta de progreso y el paso actual se distingue por su forma.

En el primer inicio, «Hola, soy Tenue.» presenta al fantasma flotando sobre su sombra. **Empezar** lo acerca al indicador de avance. Si el probador está disponible, sigue el acceso a **Probar con mi ropa** y el aviso de privacidad correspondiente. Reabrir después de avanzar al segundo paso o a uno posterior recupera el paso guardado. Volver a personalizar empieza por el nombre.

1. **Tu nombre.** Es opcional. Tenue baja la mirada al escribir y sonríe al hacer una pausa. El nombre aparece en Hoy junto a la fecha.
2. **Elige un tema.** Se usan las tarjetas de Ajustes. Al elegir otro tema, una onda de color desciende desde la esquina superior derecha en 850 ms. El cuerpo de Tenue cambia con la pantalla y la camisa mantiene su color. En Ajustes se usa la misma transición. Se respeta Reducir movimiento y no se reproduce al cargar una preferencia guardada. En iOS, el módulo [ThemeInk](../modules/theme-ink/ios/ThemeInkModule.swift) conserva durante la animación una vista en memoria, sin archivos. En web se usa la transición del navegador cuando está disponible. En Android se conserva el fundido de la bienvenida.
3. **¿Cómo es tu semana?** Se pueden elegir de cero a ocho actividades. Tenue se viste para la última marcada. Si se quita, vuelve a la anterior. El orden de los toques solo vive en esta sesión. Al reanudar se usa el orden del catálogo. La rutina no decide el plan de hoy ([ADR-016](adr/0016-rutina-y-plan-del-dia.md)).
4. **Tus colores.** El selector de Mi estilo se presenta en tres columnas. Las muestras de la pestaña activa aparecen alrededor de Tenue y las de **Prefiero evitar** llevan un signo menos. Las tarjetas conservan el nombre y el estado de cada color.
5. **¿Con qué ropa empezamos?** [Tenue con suéter y dos tarjetas](../src/components/onboarding/StartStep.tsx) dan el mismo peso a la ropa propia y al ejemplo. Solo la elección explícita del ejemplo incorpora ropa de muestra. **Con mi ropa** abre el clóset vacío. Al volver a personalizar, el cierre conserva la ropa, las fotos, los guardados y el historial, sin ofrecer el ejemplo.

**Atrás** está junto al progreso. **Lo hago después** y la acción principal quedan al pie de los cuatro primeros pasos. La escena deja espacio al teclado y las opciones se pueden desplazar. Con Reducir movimiento se muestran los estados finales sin flotación, desplazamientos ni esperas.

Los estilos (Así me visto y Quiero probar) ya no se preguntan aquí: viven en Mi estilo. Tampoco se pregunta qué se complica al vestirse ni la ciudad; el clima automático viene activado y busca la ciudad al llegar a Hoy. No se pregunta género: la app no lo usa, y se pediría solo cuando una función lo necesite, diciendo para qué.

El [guardarropa de Tenue](guardarropa-tenue.md) incluye 18 variantes de tela para 16 tipos en todos los temas. Tenue lleva camisa al elegir el tema y cambia de ropa en Más detalles según el tipo y, para playera y vestido, el primer color.

## Nochebuena

Del 1 al 25 de diciembre, inclusive, Tenue lleva el gorrito en la bienvenida, el saludo y el probador. La temporada usa la [fecha local](../src/hooks/useLocalDay.ts) del plan del día. Se revisa al abrir la app, al regresar y al pasar la medianoche. A partir del 26 vuelve la apariencia elegida. El [tema](../src/theme/christmas.ts) usa rojo y pino en Niebla, canela y pino sobre el fondo arena de Lino, y dorado y verde en Medianoche. Los selectores y la transición usan las mismas paletas que las pantallas. La ropa y las reglas del recomendador se conservan.

En **Mi estilo → Ajustes**, **Navidad automática** controla el tema y las escenas. En las builds compatibles de iPhone, **Ícono Nochebuena** permite vincular también la pantalla de inicio. Requiere activarlo una vez. Al desactivar Navidad, la app restaura el ícono habitual y recuerda si se eligió seguir la temporada para la siguiente activación. iOS muestra su propio aviso. Si Tenue está cerrada, el cambio espera a la próxima apertura. Los [dos íconos](../assets/brand/nochebuena.svg) y [el gorro](../assets/brand/nochebuena-hat.svg) proceden de la propuesta vectorial aprobada. El [plugin de Expo](../scripts/withChristmasIcon.js) registra las variantes del ícono en iOS al regenerar el proyecto.

En Hoy el gorro de Tenue es el único saludo de temporada. El [saludo animado](../src/components/christmas/Greeting.tsx) se puede reproducir en Ajustes. La [nevada](../src/components/christmas/ChristmasLights.tsx) mueve dos grupos y alterna el brillo de diez focos durante 5.4 segundos. Al perder el primer plano, se detiene. Reducir movimiento deja la ilustración estática. El aviso de outfit guardado añade nieve solo después de la escritura. Ver [decisión de persistencia](adr/0018-nochebuena.md).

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

## Hoy y Espejo

Las pestañas abren directo en su contenido. Son tres, y cuatro en desarrollo y en la beta de compra, con **¿Lo compro?** junto a Hoy. La barra inferior flota sobre el margen de seguridad y resalta la pestaña activa con el fondo suave del tema. Hoy muestra el número del día local a 18 pt, Mi clóset usa un gancho y Mi estilo lleva el fantasma. Cada icono conserva su etiqueta visible. Hoy abre en el outfit. Arriba van Tenue, el título y un control de clima y ocasión sin marco, que abre el mismo editor y sigue diciendo «manual» cuando lo es. Con clima automático y dato reciente no hay nada más que decir: la app lo renueva sola. Solo cuando falta el dato aparece, bajo las acciones, una línea sin personaje que dice por qué y que se usa el clima manual, con **Actualizar** al lado.

Desde el 12/12/2026, sin prendas se muestra [Abrimos tu clóset](../src/components/today/ClosetStart.tsx), con Tenue y las cajas a todo el ancho disponible hasta 340 pt. **Agregar mi primera prenda** abre la captura con las mismas opciones de cámara, galería y alta sin foto de Mi clóset. Con prendas insuficientes se explica qué falta y se conserva el acceso a Mi clóset y a revisar el estilo o recuperar ideas descartadas.

**¿Lo compro?** responde con la persona, no con una ficha. La foto ocupa casi toda la pantalla; debajo, Tenue dice con qué se combina en una frase corta y la ropa usada aparece en miniatura. El Tenue de todo el recorrido es el que la persona eligió en Mi estilo, con su café, sus lentes o su ropa. No hay ficha previa, confirmación aparte ni botón por foto: las vistas llegan juntas y se deslizan. Las dudas y los fallos se dicen en una línea, con una sola acción. Código: [ShoppingFlow](../src/components/purchase/ShoppingFlow.tsx), [WornViews](../src/components/purchase/WornViews.tsx) e [IdeaPage](../src/components/purchase/IdeaPage.tsx).

Hoy abre con una sugerencia. Entre las ideas del día tienen prioridad la elección de la persona y después una combinación que ya tenga imagen para su foto base. [DayCover](../src/components/today/DayCover.tsx) reutiliza solo coincidencias completas de la memoria local. Cada foto de IA lleva su aviso. Tocar la foto abre esa misma combinación en Espejo. **Ver prendas** y **Ver foto** alternan las vistas. Las flechas y el gesto horizontal cambian de conjunto.

Sin una imagen coincidente, [el espejo espera](../src/components/today/MirrorCover.tsx): las prendas en columna, de los hombros a los pies, junto a la foto guardada de la persona, atenuada. La ropa nunca va encima de la persona, porque parecería un resultado. Tocar una prenda permite cambiarla. Debajo, entre las flechas, el nombre del outfit, si ya se probó y su lugar («Aún no te lo pruebas · 1 de 3»). [coverState](../src/components/today/coverState.ts) decide qué se ofrece:

| Situación | Nota | Acción principal |
|---|---|---|
| Prendas y persona con foto | Aún no te lo pruebas | **Ver cómo me queda**, directo a la confirmación |
| Falta la foto de la persona | Aún no te lo pruebas | **Poner mi foto**; el espejo lleva a Tenue y «Aquí vas tú» |
| El Espejo no viste todas sus prendas | No todo se puede probar | **Probar en Espejo**, al editor |
| Ninguna prenda tiene foto (clóset de ejemplo) | Pruébate tu ropa con fotos | **Me pongo este** |
| Ya probado | Así te queda | **Me pongo este**, con **Ver prendas** |
| Sin Espejo en el dispositivo | Toca una prenda para cambiarla | **Me pongo este**, sobre la mesa de puntos |

Desde Hoy, la confirmación ofrece **Ahora no** y la flecha vuelve a Hoy; **Editar** abre el editor. Nada se envía sin confirmar. El corazón guarda la combinación en Mi estilo. **Me pongo este** registra el uso tras comprobar las prendas actuales y ofrece **Deshacer** una vez guardado. Las advertencias de clima y abrigo siguen visibles aunque se oculten las explicaciones. El detalle siempre permite consultar los avisos de uso reciente.

[Hoy](../src/screens/TodayScreen.tsx) deja las acciones secundarias debajo del conjunto.

- **Otra vuelta** es una fila con la prenda que la persona quiere usar más como sticker pequeño, su nombre y una flecha; abre Combínala ([WearMoreNudge.tsx](../src/components/today/WearMoreNudge.tsx)). Sin prenda marcada no aparece.
- **Elegir con IA**, que solo existe en desarrollo, es un enlace de texto. Mientras consulta dice «Consultando…»; si la IA eligió, lo dice en una línea; si falló, también.
- El aviso de clima descrito arriba, solo cuando falta el dato.

La foto aprovecha la altura disponible y conserva el cuerpo completo. La preferencia de tamaño de la composición se aplica a la mesa de prendas. Tocar el [título del outfit](../src/components/today/OutfitSummary.tsx) abre sus prendas, el uso reciente, los motivos si están activos y la opción **Descartar esta idea** cuando corresponde. Para recorrer las ideas sin descartarlas se usan las flechas o el gesto horizontal.

Al aparecer, cada sticker «se pega»: llega un poco más grande y girado, y se asienta en unos 0,3 s ([StickerIn.tsx](../src/components/StickerIn.tsx)). En un grupo caen en orden, uno cada 60 ms. Ocurre una vez, cuando el sticker se muestra por primera vez: al abrir Hoy o una hoja con su mesa, al pedir otras ideas, al cambiar una prenda y al elegir una en Armar outfit. En el álbum solo se mueven los primeros doce, lo que cabe en una pantalla, para que un clóset largo no cueste nada. Deslizar entre ideas no lo repite. Con Reducir movimiento los stickers simplemente están. Solo se mueve el dibujo: el botón que lo rodea no cambia de lugar.

| Prenda | Sticker |
|---|---|
| Con recorte (propio o de ejemplo) | La foto sin fondo con un borde claro alrededor. |
| Con foto sin recortar | La foto en un marco claro cuadrado. |
| Sin foto | El dibujo genérico sin carita, sobre su propio papel. Para lectores de pantalla sigue siendo «Ilustración genérica». |

El papel del sticker es claro en todos los temas, como un sticker real sobre cualquier superficie; por eso el dibujo no se tiñe con el tema en Hoy. Lo único del tema que se escribe sobre ese papel es la marca de un sticker de palabra («✦» o «✓»): usa el rol `stickerMark`, que en los temas claros es su acento y en Medianoche conserva el de Lino, porque un acento pensado para fondo oscuro no se lee sobre papel claro. Un test comprueba ese contraste en los siete temas. En iOS cada sticker se rasteriza (`shouldRasterizeIOS`): se dibuja una vez con su borde y su sombra y se reutiliza al desplazarse, porque la sombra de una vista sin fondo es costosa de calcular en cada cuadro. Los colores de la prenda siguen aparte, en la etiqueta con su nombre.

Los motivos van en una burbuja con la voz de Tenue. Por ejemplo, «Hoy vamos en plan urbano.» en lugar de «Estilo: urbano». El dominio devuelve cada motivo como código ([reasons.ts](../src/domain/reasons.ts)) y [describe.ts](../src/i18n/describe.ts) lo dice en el idioma activo sin añadir afirmaciones; un texto que no reconoce se muestra tal cual. Se dicen hasta dos. Las advertencias no cambian de voz ni se ocultan al desactivar los motivos.

**Algo nuevo** aparece junto al indicador de páginas cuando hay un objetivo de estilo; para lectores de pantalla se llama «Hoy me animo a algo nuevo». El aviso de categorías faltantes solo se muestra con ese modo encendido.

La altura de la mesa se calcula con la pantalla para que la acción principal quede a la vista sin desplazarse en un teléfono de 812 puntos; en pantallas más bajas la pantalla se desplaza. La disposición Compacta usa una mesa más baja.

## Mi estilo como tablero

El [tablero](../src/components/style/StyleBoard.tsx) empieza con **Guardados**, la vista previa del primer conjunto y el recuento. Al tocarlo se abre la misma cuadrícula de conjuntos que en Mi clóset. Sin guardados se muestra un corazón y la hoja explica cómo empezar.

Cada fila abre una sola tarea. **Así me visto** muestra los estilos elegidos, **Quiero probar** abre el objetivo y **Tu Tenue** muestra el aspecto actual del fantasma. **Mi semana** edita la rutina. **Mis colores** reúne las preferencias. **Estilista** solo aparece cuando está disponible.

**Mis colores** usa el mismo selector del onboarding ([ColorPicker.tsx](../src/components/ColorPicker.tsx)): una pestaña para «Me gustan» y otra para «Prefiero evitar» sobre una sola cuadrícula, en lugar de dos listas de doce.

Lo que solo cambia cómo se ve o se comporta la app va en la hoja **Ajustes** ([SettingsSheet.tsx](../src/screens/SettingsSheet.tsx)), que se abre con el botón redondo junto al título:

Rediseñada el 22/12/2026 a petición de Rafael. Cabe en una pantalla: cada [fila](../src/components/settings/rows.tsx) dice lo elegido y sus opciones se abren debajo al tocarla. Una opción nueva es una fila más, sin párrafo; si necesita explicarse, el texto va dentro de la fila.

- **Tema**: Tenue sobre el papel de cada tema, en una fila que se desliza. El onboarding conserva la mini pantalla de Hoy.
- **Idioma**, **Repetir una prenda** (sin esperar, 3, 7 o 14 días), **Vista**, **Explicaciones**, **Vibración** en el teléfono y **Navidad**. Ocultar explicaciones no oculta advertencias.
- **Volver a personalizar**: abre los pasos del inicio; conserva prendas, fotos, guardados e historial.
- **Tus datos** es una [página de la misma hoja](../src/components/settings/DataSettings.tsx), con flecha para volver. Dice dónde vive el clóset y reúne **Recordar mis pruebas**, **Fotos en ¿Lo compro?**, **Estadísticas de uso**, **Qué se envía**, cada [borrado](../src/components/settings/DeleteRow.tsx) con su confirmación, la cuenta y el crédito de Open-Meteo. Solo aparece lo que existe en esa build y lo que hay por borrar. **Usos registrados** abre [el detalle de usos](../src/components/style/WearCount.tsx). Cuenta las entradas de historial que se conservan en el dispositivo. Guardar un conjunto y registrar que se usó son acciones independientes.

Un cambio en la hoja se guarda al tocarlo, como antes en la pantalla; no hay botón de aplicar.

## Mi clóset con Estantes

[Prendas](../src/components/closet/Shelves.tsx) muestra seis estantes cuando hay ropa. Los cuatro primeros enseñan hasta dos stickers y cuántas prendas están disponibles. Prenda completa y Accesorios ocupan la última fila con sus totales. El detalle incluye las prendas no disponibles para que se puedan editar y muestra un aviso si el estante está vacío.

**Outfits** abre las combinaciones guardadas, independientemente de si se usaron. **Espejo** abre el probador cuando está disponible. **Agregar** queda arriba y **Armar outfit** se mantiene junto a la navegación al recorrer el clóset propio con prendas. El clóset vacío conserva su invitación a agregar la primera prenda.

Al agregar prendas, cada foto se recorta en el teléfono con el módulo nativo (iOS 17 o posterior); si falla, la prenda conserva su fondo. Para las prendas que ya tenían foto, Mi clóset ofrece **Quitar el fondo a N prendas**, que las recorta una por una sin enviar nada y conserva la foto original.

El clóset de ejemplo usó hasta el 10/11/2026 un perchero con prendas colgadas de canto que giraban de frente al elegirlas. Se retiró a petición de la persona después de probarlo en su teléfono: la animación no convencía y era la única pantalla que no seguía la base de stickers. Con él se fueron el panel de la prenda elegida y su interruptor de disponibilidad en esa vista; la disponibilidad se cambia en el editor.

El clóset vacío muestra, en una burbuja, lo que necesita un outfit y tres stickers de dibujo (arriba, abajo y calzado, este marcado como opcional); debajo van **Agregar prenda** y **Ver el clóset de ejemplo**, que sigue siendo una elección explícita. La cuenta de prendas va sobre el título y **+ Agregar prenda** a su lado.

En desarrollo, abajo a la izquierda hay una etiqueta pequeña «Prueba: Actual» que abre el selector de clósets de prueba ([CONTRIBUTING](../CONTRIBUTING.md)). Una app publicada no la muestra.

Con el clóset vacío, Tenue dice el primer paso: agregar una prenda, y que con una de arriba y una de abajo, o una prenda completa, arma el primer outfit. El calzado es opcional y se incluye si está disponible. Debajo van tres huecos punteados con esos dibujos y **+ Agregar prenda**, con un borde que pasa despacio por los colores del tema ([GlowButton.tsx](../src/components/GlowButton.tsx)); con Reducir movimiento se queda quieto en el acento. **Ver el clóset de ejemplo** es un enlace debajo. Mientras está vacío no aparecen el botón de la cabecera ni **Armar outfit**.

Al guardar una prenda con foto, las seis categorías se ven a la vez, cada una con su dibujo, y ninguna viene elegida: así una chamarra no se guarda como parte de arriba por costumbre ([CategoryGrid.tsx](../src/components/capture/CategoryGrid.tsx)). La vista previa muestra la foto completa. Con varias fotos, el [Álbum](../src/components/capture/AlbumReview.tsx) muestra una fila por prenda y solo despliega los controles de la seleccionada. Guardar confirma el lote completo cuando todas las filas tienen categoría y color. **Analizar foto** ofrece una propuesta editable para cada foto pendiente y explica quién recibe las imágenes. Se pide una prenda por foto, sin personas.

### El perchero al guardar varias prendas

Desde dos prendas, el [perchero](../src/components/capture/SavingRack.tsx) acompaña la preparación de las fotos. Los ganchos giran en secuencia y toman color. Las dos o tres prendas dibujadas son ilustraciones. La cuenta debajo indica la foto en preparación, con un punto por foto. Al terminar la preparación todavía falta escribir el documento.

«En tu clóset» aparece después de confirmar esa escritura. Se puede volver de inmediato o esperar el cierre automático. Un fallo devuelve a la revisión con los datos de cada prenda para reintentar. Con una sola foto se conserva la confirmación individual.

## Las hojas

Las hojas siguen la misma base que las pestañas: la prenda como sticker sobre el fondo de puntos y una acción principal. Usan el mismo margen lateral que una pantalla, para que la mesa y los álbumes lleguen a los dos bordes. Cuando la acción principal cierra un formulario o una selección larga, va fija al pie de la hoja y no al final del contenido.

| Hoja | Qué muestra |
|---|---|
| **Tu outfit** | La misma mesa de Hoy con una sola idea: burbuja con los motivos, stickers que abren su cambio, Guardar y **Hoy me lo puse**. Sin **Prefiero otro**, porque no hay otra idea que la reemplace. Un guardado avisa en una línea que se muestra tal como estaba y no considera el clima de hoy. |
| **Cambiar** | En Hoy, la [fila de prendas](../src/components/today/SwapTray.tsx) deja el conjunto a la vista. Tocar prueba la pieza al instante. Deshacer retrocede un cambio cada vez. Tocar fuera, tocar la barra o deslizarla hacia abajo conserva el resultado en Hoy. No registra usos ni guarda un outfit. Las otras rutas conservan su álbum. |
| **Combínala** | Las ideas en páginas, como en Hoy. La prenda elegida lleva la etiqueta invertida y no se toca; las demás abren su cambio. Al cerrar un cambio se vuelve a la idea que estaba a la vista. |
| **Armar outfit** | Arriba, fija, una mesa pequeña con el outfit que se va formando: un sticker por prenda elegida y un hueco punteado con el nombre de cada categoría obligatoria que falta. Debajo, cada categoría es una fila de stickers que se desliza; tocar uno lo elige o lo quita, y el elegido lleva una palomita. **Guardar outfit** va al pie; si falta algo, dice qué categoría. |
| **Agregar o editar prenda** | Arriba, la prenda como el sticker que verá el resto de la app, con su etiqueta de colores y nombre; cambia al elegir foto, categoría o color. **Guardar** va al pie. Al cerrar con cambios, la pregunta **¿Descartar cambios?** ocupa ese mismo pie. |

En iPhone la hoja empieza bajo la barra de estado y su pie deja libre el indicador de inicio. Con el teclado arriba, el pie queda pegado al teclado y el campo de nombre del editor se desplaza para quedar a la vista. El fondo de puntos se dibuja con el tamaño medido de su contenedor, no con porcentajes: en nativo un porcentaje deja fuera el margen interior y no sigue a un contenedor que crece.

El compositor sigue eligiendo por categorías. [Así me visto](../src/components/style/StylePicker.tsx) usa dos columnas de opciones, con una marca y un contador de hasta tres. Al intentar agregar un cuarto estilo, explica cómo sustituir uno. Solo **Guardar estilos** confirma el borrador. Quiero probar y la colorimetría conservan sus selectores.

**El plan de hoy** muestra una fila con el clima efectivo. Si la lectura es válida, aparecen la ciudad y la hora de actualización. Sin ella se identifica el clima manual. Al desplegar se pueden ajustar modo, ciudad o respaldo y consultar el aviso antes de usar la ubicación. Los controles de temperatura admiten pulsación prolongada.

Los accesos rápidos incluyen la selección vigente y priorizan la rutina. **Más** despliega el resto. Al quitar el plan se usa la única actividad habitual si corresponde o Día a día, según el [ADR-016](adr/0016-rutina-y-plan-del-dia.md). **Ver outfits** aplica el borrador del día. Cerrar lo descarta.

## Agregar prenda

Lo esencial va primero y se elige mirando, no leyendo listas: la foto, que es opcional; **¿Qué es?**, con los seis dibujos de la app como stickers, donde el elegido queda a color con su palomita y los demás atenuados; y **¿De qué color?**, con las doce muestras en dos filas, cada una con su nombre debajo para no depender solo del color. Una prenda nueva empieza sin color para no guardar «Negro» por accidente.

El nombre es opcional y vive en **Más detalles**, junto a las ocasiones, el abrigo, la lluvia y los estilos; si queda vacío se guarda «Categoría · color» (p. ej. «Capa exterior · café»), con separador para no forzar concordancia de género. La etiqueta bajo el sticker de la vista previa muestra el nombre que se va a guardar.

La vista previa es un sticker sobre el fondo de puntos: el recorte con borde, la foto en su marco o, sin foto, el dibujo genérico de la categoría, que para lectores de pantalla sigue siendo «Ilustración genérica».

Con una foto elegida, en iOS 17+ con la build de desarrollo aparece **Quitar fondo** (se hace en el teléfono; la foto no se envía). El resultado se ve en la vista previa; **Usar la foto con fondo** lo descarta. El álbum y Hoy prefieren el recorte. [ADR-006](adr/0006-recorte-de-fondo-en-dispositivo.md).

**Más detalles** va plegado y con un resumen de los valores actuales. El abrigo inicial depende de la categoría hasta que la persona elige uno. **Disponible** solo aparece al editar: una prenda nueva se agrega disponible y el clóset ya permite cambiarlo. No se añaden campos que el recomendador no use (marca, talla, material); cada uno es fricción sin efecto en las sugerencias.

## El probador como espejo

La guía pide una foto propia de cuerpo completo, con ropa y buena luz, sin otras personas ni datos privados.

- Al elegir una foto nueva en iPhone, [Apple Vision](https://developer.apple.com/documentation/vision/vndetecthumanrectanglesrequest/upperbodyonly) busca una sola persona de cuerpo completo en una copia reducida. El encuadre automático conserva la proporción y deja espacio para cabeza y pies. Con **Ver sin recorte** se puede volver a la foto entera. Si la detección falla o no está disponible, se conserva la foto original. Una foto guardada se abre tal cual y admite **Centrar mi cuerpo** antes de la primera prueba.
- Desde Hoy, [Espejo](../src/components/try-on/ResultCarousel.tsx) amplía la foto que se tocó. Sin una selección concreta abre la imagen disponible más reciente. Deslizar cambia el outfit completo. Mantener la foto o pulsar **Ver original** permite comparar con la foto inicial. **Comparar** muestra dos resultados. El resultado que tocas se expande desde su lado y vuelve a ocupar el espejo. La cámara abre **Mi foto**, con acceso a cambiarla, revisar **Fotos del Espejo** y consultar otras opciones.
- **Cambiar prendas** abre el clóset con las partes visibles. Cada categoría muestra sus opciones y permite quitar la prenda o fotografiar otra. Una prenda completa cubre la parte de abajo. El menú **⋯** reúne las acciones secundarias. Mezclar respeta colores excluidos y disponibilidad.
- **Ver en el espejo** recupera una imagen disponible. Una combinación nueva pasa por la revisión de fotos antes del envío. La memoria opcional en el iPhone conserva hasta 20 imágenes según el [ADR-019](adr/0019-memoria-local-del-espejo.md).
- El corazón guarda las prendas en Mi estilo. **Ver guardados** recupera los conjuntos. **Me pongo este** registra el uso de un conjunto completo del clóset y vuelve a Hoy. Desde el editor, **Ver prendas en Hoy** vuelve con la selección sin registrar uso ni enviar fotos.
- **Otra opción** permite preparar hasta tres conjuntos. **Editar** vuelve a las prendas antes de enviar. Mientras se prepara la imagen, un [reflejo](../src/components/try-on/MovingFrame.tsx) recorre la foto y **Cancelar** sigue visible.
- El perchero y el espejo comparten el ritmo y la firma de la bienvenida. Las ilustraciones usan trazos locales, independientes de las fotos. Con Reducir movimiento se muestra la composición final estática. La animación nunca determina si terminó el trabajo.
- **Vista aproximada** identifica el resultado de IA. La simulación de desarrollo indica «Simulación». Usar como base permite continuar sobre una imagen generada. Cada nueva prueba vuelve a pedir confirmación.

[Componentes del probador](../src/components/try-on/)

## Cortes en el Espejo

**En pausa desde el 19/12/2026, después de la versión 26.** El [punto de entrada compartido](../src/components/hair/Entry.tsx) mantiene desactivadas la tarjeta de Mi estilo y las acciones del Espejo. Las descripciones de permisos en español e inglés cubren clóset y Espejo. La pausa no elimina ideas guardadas. Para volver a mostrarlo hay que revisar también esos textos y [probar el editor](prueba-iphone.md) en un iPhone físico.

### Recorrido conservado para una posible reactivación

Con la función activa, **Mi estilo → Cortes y peinados** admite un clóset vacío. **Probar cortes** en Espejo abre el editor con la imagen disponible de la sesión, desde el menú de la foto o las opciones del editor. Cerrar devuelve a la selección de prendas.

1. Tenue se prueba un corte. Tocar o deslizar cambia el peinado del fantasma sin elegir preferencias por la persona. **Elegir mi foto** abre el selector. **Tomar una selfie** solicita cámara frontal. Se puede ensayar con un ejemplo o **Ver ideas sin foto**.
2. **Ajusta tu foto** conserva la proporción. En Encuadre, tocar acerca y arrastrar mueve la imagen ampliada. También hay botones de ajuste. **Aclarar foto** en Luz modifica la luminosidad de la vista. El brillo medio de la imagen completa orienta la sugerencia cuando está disponible en web e iOS. El ejemplo oscuro lleva una atenuación intencional. **Ver original** conserva los ajustes y **Restablecer** los descarta. El aviso de perfil solo se muestra con el ejemplo de perfil.
3. La persona decide si quiere cortar o peinar. El largo corresponde al que busca para un corte y al actual para un peinado. Textura y esfuerzo son opcionales. Sin preferencias se identifican las referencias generales. El [catálogo](../src/domain/hair.ts) contiene 18 cortes y 6 peinados. Las dos láminas organizan los recursos y nunca se filtran por género.
4. **Ajustar la guía facial** es opcional para cortes. Con foto propia se confirman entrecejo y barbilla mediante toque o flechas. En iOS con módulo actualizado **Sugerir puntos en este dispositivo** solicita una propuesta local de Vision. Ante una toma incompatible se conserva el ajuste manual. Los dos ejemplos frontales usan puntos precalculados. La línea gira según los puntos y su altura se ajusta en relación con la distancia entre ambos. Elegir la mirada o la mandíbula y mover la línea cambia el orden de los cortes compatibles. Los peinados usan solo preferencias.
5. Se muestran hasta dos referencias con efecto, esfuerzo y cómo pedirlas o hacerlas. Si no hay coincidencias se pueden editar los criterios o abrir las 24 referencias. El orden es editorial. La guía permite hablar del largo y no predice cómo caerá el pelo. **Guardar idea** escribe el identificador. **Mis versiones** abre la ficha o quita la referencia. Solo se confirma el éxito tras la escritura. Tenue acompaña la foto, explica el criterio y confirma el guardado. Las esperas corresponden a operaciones reales.
6. **Probar los tres dibujos** conserva capas, bob y pixie. El montaje sobre una foto propia se mueve y escala. Comparar usa el mismo encuadre. Los dos outfits del ejemplo vienen preparados. Esta prueba y la guía del catálogo son independientes.

[Capturas de la app](evidence/cortes-guia/README.md) · [Exploración previa](exploraciones/cortes/foto/README.md) · [Implementación](../src/components/hair/HairFlow.tsx) · [ADR-020](adr/0020-ideas-de-corte.md).

## Texto e ilustraciones

Usar títulos, acciones y ayudas breves. Antes de dejar una frase en pantalla, pasarla por estas preguntas, que salieron de simplificar Clima y ocasión y se aplicaron después a toda la app:

1. **¿Cambia lo que la persona hace o lo que recibe?** Si solo explica cómo funciona por dentro («Elegir un color lo quita del otro grupo», «El análisis no cambiará el formulario»), sobra.
2. **¿Lo dice ya un control?** Una etiqueta, un botón o un estado visible sustituyen a la frase («Lo evitas» en la muestra, la prenda fija con su etiqueta invertida).
3. **¿Se pide algo que el resultado no usa, o que tiene un valor inicial razonable?** Entonces no se pregunta en el recorrido principal; va a Ajustes o no va.
4. **¿La regla solo importa en un caso?** Se dice en ese caso: la hoja Cambiar nombra los colores evitados solo cuando no queda nada que elegir y la persona evita alguno.

Se quedan, aunque sean texto: permisos y privacidad (qué foto sale del teléfono y a quién), que un clima es manual, que algo es de ejemplo, los errores que afectan datos y los créditos que exige una licencia. Se retiraron eslóganes, títulos promocionales de conjuntos y descripciones decorativas de estilos y temas. Los errores, restricciones y advertencias que ayudan a decidir permanecen visibles.

Las nueve ilustraciones de prendas siguen las referencias de Café Sinónimo aportadas por el usuario: una tinta, trazo redondo e irregular, espacios transparentes y caras pequeñas. Comparten recursos entre el clóset, los conjuntos y las vistas de apariencia. La tinta adapta el dibujo al tema; las muestras de color describen la prenda. Las fotos se muestran sin tintado.

En Hoy cada dibujo se muestra como sticker: la misma ilustración sin carita sobre una silueta clara con borde troquelado. Las prendas con carita (`stickers/crew/`) ya no hablan en el onboarding; la chamarra con carita sigue en el probador. En desarrollo puede usarse una simulación. En distribución la entrada depende de la ruta disponible o de pruebas locales previas. Todos se generan con [garment-stickers.py](../scripts/garment-stickers.py) a partir de los originales, que no cambian.

Los dibujos son genéricos; su selección por categoría y algunas palabras del nombre no analiza la foto ni infiere estilo. La biblioteca todavía no distingue todos los tipos de prendas. [Archivos y prompts](../assets/garments/README.md). El nombre visible «Amplia» conserva el identificador persistido `editorial` para evitar un cambio de esquema innecesario.

La marca dentro de la app es el mismo fantasma del icono ([AppLogo.tsx](../src/components/AppLogo.tsx), que dibuja a [Tenue](../src/components/Tenue.tsx)). Toma el acento del tema y se desvanece hacia abajo; los ojos toman el color del papel. La pantalla de arranque nativa no conoce el tema: muestra el fantasma marino sobre el hueso del icono Niebla. Hasta el 8/12/2026 la marca fue un gancho con destello; sus [propuestas](../assets/brand/propuestas/02-en-el-gancho.svg) se conservan.

Desde el 8/12/2026 el icono de la app es un fantasma que se desvanece, pensado para Tenue, el nombre visible de la app desde ese día. [Niebla](../assets/brand/app-icon.png) (marino sobre hueso) es el icono general y el de iOS en apariencia clara; [Crepúsculo](../assets/brand/app-icon-dark.png) (hueso sobre azul grisáceo) es el de iOS en apariencia oscura. No hay variante tintada ni icono adaptable de Android. Cada PNG mide 1024 px, no lleva transparencia y sale de su SVG vecino (`app-icon.svg`, `app-icon-dark.svg`), exportado con `qlmanage -t -s 1024` y aplanado a RGB.
