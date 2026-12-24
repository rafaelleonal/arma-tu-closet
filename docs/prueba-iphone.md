# Prueba en iPhone

23/10/2026 · El usuario confirmó iPhone y Expo Go instalado desde App Store. Modelo, versión de iOS y resultados de hardware pendientes.

## Compra y tallas en TestFlight

Cuando esté disponible la [beta de compra](deploy-plan.md#beta-de-compra-y-tallas), comprobar el número de build en TestFlight y actualizar Tenue sin desinstalarla. Usar un iPhone con iOS 17 o posterior para probar también el recorte. No hace falta Metro.

1. Con tu clóset propio, abre la pestaña **¿Lo compro?** y toca **Tomar foto**. Prueba una prenda sola, sin texto visible. La primera vez revisa el aviso: qué fotos salen, quién las recibe y que no se vuelve a preguntar. Al aceptar deben llegar tres vistas; desliza entre ellas. Cada vista gasta una de tus pruebas del día.
2. Toca **Con otra ropa** y **Comparar**. Guarda con **Guardar y pensarlo**, cierra la app por completo y comprueba que la idea vuelve con sus vistas.
3. Elige otra prenda: ya no debe preguntar. En **Mi estilo → Ajustes → Tus datos → Fotos en ¿Lo compro?**, toca **Volver a preguntar** y comprueba que la siguiente sí pregunta.
4. Abre una idea y toca **Ya la compré**. La prenda debe entrar a Mi clóset una sola vez y la idea debe irse. Con otra, prueba **Mejor no**.
5. Con **Elegir sin foto**, o si el recorte no sale limpio, revisa categoría, color y dibujo. Si la señal es insuficiente, comprueba si pide únicamente el dato que falta. Repite con una captura donde alguien lleve la prenda puesta: debe verse solo esa parte, sin cara, y el precio en la idea guardada.
6. Tras probarte la prenda, toca **Me la probé en tienda**. Si ya se ve una talla única en la foto de cámara, revísala. Si falta, usa **Leer etiqueta con la cámara**. Compara con la etiqueta, corrige si hace falta e indica cómo te quedó. Guardar la referencia es opcional.
7. Prueba también una captura de tienda con varias tallas y una etiqueta borrosa. Ninguna debe quedar marcada como tu talla por defecto. Comprueba que puedes seguir combinando sin guardar nada.

Anota aciertos, correcciones y casos sin propuesta por separado para categoría, color y talla. Registra también cualquier talla inventada. Conserva las fotos personales fuera del informe. Leer una etiqueta en el dispositivo no requiere enviar imágenes al Espejo.

## Instalar Tenue (dev)

Es una app aparte con identificador `mx.rafaleon.outfit.dev`. Conserva la app TestFlight instalada. Cada una tiene su propio clóset. Usa un iPhone con iOS 17 o posterior para incluir el recorte.

1. Desde la carpeta del proyecto en Terminal, ejecuta `pnpm iphone:dev`. El [control local](../scripts/check-iphone-dev.mjs) comprueba el perfil interno, la variante y el descubrimiento del lector. Luego EAS recibe las fuentes para compilar en la nube con el perfil `development`. Consume una compilación del plan de Expo. No ejecuta `submit` ni modifica grupos de TestFlight.
2. Usa las cuentas Expo y Apple del proyecto. Si EAS pide registrar el iPhone, elige **Website**, abre el QR con Safari en ese teléfono y sigue las instrucciones de registro. Si la lista solo contiene otros dispositivos, cancela antes de compilar, ejecuta `pnpm dlx eas-cli@28.2.0 device:create` y repite el primer paso. Si Apple indica que el registro está en proceso, espera a que se complete.
3. En **Select devices for the ad hoc build**, deja marcado únicamente ese iPhone. Usa la barra espaciadora para desmarcar otros dispositivos y confirma con Intro. Si ofrece reutilizar un perfil con más teléfonos, pide seleccionar los dispositivos de nuevo. Mantén privado el enlace de instalación.
4. Cuando EAS termine, abre el enlace de instalación desde el iPhone e instala **Tenue (dev)**. Si iOS lo pide, activa **Ajustes → Privacidad y seguridad → Modo de desarrollador**, reinicia y confirma.
5. Usa la misma Wi-Fi de confianza en el Mac y el iPhone. Mantén Terminal abierta, permite la red local y abre el QR de Metro con Cámara. El QR de Metro abre el código de desarrollo. En sesiones posteriores basta `pnpm iphone:start`. Solo vuelve a compilar al cambiar código o configuración nativos.

Referencias de Expo para [registro e instalación](https://docs.expo.dev/tutorial/eas/ios-development-build-for-devices/), [modo de desarrollador](https://docs.expo.dev/guides/ios-developer-mode/) y [conexión a Metro](https://docs.expo.dev/develop/development-builds/use-development-builds/).

## Compra y tallas en desarrollo privado

Usar una compilación Debug con el módulo de lectura y un iPhone con iOS 17 o posterior. Identificar versión y equipo. Mantener intacto el clóset existente y usar prendas de prueba. No subir imágenes ni registrar fotos personales.

Para la primera prueba, deja el selector de QA en **Actual**. Si el clóset de desarrollo está vacío, basta una prenda completa, por ejemplo un vestido, para combinar una chamarra. Abre **¿Lo compro? → Tomar foto**. Para guardar una referencia usa **Me la probé en tienda → Leer etiqueta con la cámara**. Solo se lee una talla impresa. La persona decide cómo le quedó. Este recorrido local no requiere activar **Analizar foto** ni enviar fotos al Espejo.

1. Partir de una tienda y comparar una captura con título, referencia y varias tallas, una foto sin texto y una foto de prenda con etiqueta. Medir tiempo hasta la primera combinación **correcta**, datos repetidos y correcciones. Anotar aparte permisos y selector de iOS.
2. Incluir una manga cortada, fondo cargado, foto de una persona, varias prendas y texto contradictorio. Revisar cuándo se abstiene, qué queda por elegir y si se reconoce un dibujo de referencia. Comprobar que nunca aparece la captura completa sobre el conjunto.
3. Pedir que se identifique la prenda de tienda, cambiar el color, cancelar una sustitución y recuperar la misma idea. Verificar con VoiceOver, texto grande y ambas apariencias que se puede corregir sin orientación y distinguir la idea temporal del ajuste guardado.
4. Confirmar que la galería no propone una talla probada. Tras declarar una prueba física, revisar una etiqueta con M, una ilegible y otra con varias tallas. Cancelar, corregir y verificar que cambiar la talla pide de nuevo el ajuste. Guardar, reabrir y olvidar. Comprobar archivos temporales al salir.
5. Comparar con la versión anterior alternando el orden entre participantes. Si aumentan los errores inadvertidos o el trabajo de corrección elimina el ahorro, revisar la propuesta antes de distribuir. El número de toques por sí solo no decide la experiencia.

## Beta sin Cortes · después de la versión 26

Usar una actualización de prueba que incluya la pausa. La versión 26 todavía muestra Cortes. Registrar número, dispositivo, iOS y procedencia del binario antes de empezar. [Evidencia local y límites](revision-beta/README.md).

1. Actualizar sobre datos de prueba sin desinstalar. Revisar prendas, preferencias, guardados y usos. En Mi estilo, comprobar que se puede elegir el aspecto de Tenue y llegar a Guardados sin la tarjeta de cortes ni Mis versiones.
2. En el Espejo, revisar sin foto, con foto y en ambas hojas de opciones. No deben aparecer enlaces a Cortes. Con instalación de prueba aparte, revisar los permisos de cámara y fotos en ambos idiomas.
3. Usar dos imágenes de ejemplo diferentes. Elegir A, verla completa, entrar a prendas, cambiar foto y cancelar. Comprobar visualmente que sigue A. Elegir B y comprobar que sustituye a A, confirmar el uso de B, salir y reabrir. Probar una foto HEIC y la denegación de permisos. Si hay un recuadro vacío o una imagen vieja, detener la prueba y guardar el estado, sin borrar datos.
4. Seguir la [prueba de decisión y persistencia](revision-beta/README.md#antes-de-invitar). Registrar por separado el envío consentido y el resultado real. La simulación nunca cubre ese paso.

## Cortes y peinados · solo para evaluar una reactivación

Usar [fotos sintéticas](../assets/hair/README.md) y cotejar con el [recorrido web](evidence/cortes-guia/README.md).

1. En Mi estilo, probar reducción de movimiento, texto grande, VoiceOver, cámara frontal y denegación del permiso. Cancelar la selección y comprobar las rutas con ejemplo y sin foto.
2. Comprobar primero que la foto elegida se ve nítida en **Ajusta tu foto** y que **Probar este outfit** no deja la pantalla en blanco con la primera foto; ambos fallaban hasta el 19/12/2026. Abrir una foto vertical desde Espejo. Acercar, mover, girar y aclarar. Alternar original y ajustes. Revisar que las proporciones se mantengan y que cerrar conserve el conjunto y la imagen de partida.
3. En iOS con el módulo actualizado, solicitar puntos con una toma frontal. Verificar posición después del zoom, corregir y confirmar los puntos. Repetir con foto de perfil, sin rostro y con dos rostros. Comprobar que se puede marcar a mano u omitir la guía. En Expo Go comprobar la ruta manual.
4. Cambiar la altura, revisar los motivos y guardar una idea. Forzar una escritura fallida en una copia de prueba y reintentar. Reabrir Mis versiones y comprobar una referencia anterior junto a otra nueva. Verificar descarte de la copia temporal y ausencia de tráfico de la guía.

## Siete pantallas · 19/12/2026

Usar un clóset de prueba. Conservar las fotos y preferencias personales. [Guía de diseño](diseno-personalizacion.md) y [capturas de revisión](evidence/siete-pantallas/README.md).

| Pantalla | Comprobación en el dispositivo |
|---|---|
| 7 · Elección inicial | Las dos opciones tienen el mismo peso. Solo el ejemplo carga prendas. Editar el perfil conserva el clóset. |
| 11 · Cambiar una prenda | Probar dos prendas, deshacer dos veces, cerrar arrastrando y volver a abrir. Verificar la selección, también con una sola opción, colores excluidos, historial previo y vista compacta. No debe guardar ni registrar uso. |
| 12 · El plan de hoy | Alternar automático y manual, elegir un plan de Más y cerrar sin aplicarlo. Repetir con Ver outfits. Probar con ciudad, sin conexión y con una sola actividad habitual. |
| 15 · Estantes | Comparar total y disponibilidad. Abrir una categoría vacía y una con ropa en lavandería. Volver sin perder prendas. |
| 40 · Mi estilo | Abrir Guardados vacío y con prendas, cambiar Tu Tenue y revisar Mi semana y Mis colores tras reiniciar. |
| 41 · Así me visto | Tocar una cuarta opción. Comprobar el límite, descartar y después guardar una selección. Quiero probar debe conservar su valor. |
| 45 · Usos | Tocar **Usos registrados** en Ajustes → Tus datos. Comprobar que guardar no suma, que usar sí suma y que deshacer lo revierte. Entendido vuelve a Ajustes. |

## De Hoy a Espejo y de vuelta · 18/12/2026

[Antes y después de Hoy, Espejo y Mi clóset](evidence/tenue-estantes/index.html) · [Referencia anterior](evidence/hoy-espejo/README.md)

Antes de compilar, cotejar estas pantallas y el recorrido con la propuesta aprobada. Verificar el modo compacto, el uso reciente, las explicaciones activas y la temporada. Si falta un cambio, resolverlo y volver a mostrar la evidencia. Esperar la validación visual de Rafa. Desde la raíz, ejecutar `shasum -a 256 -c docs/evidence/tenue-estantes/pantallas.sha256` para detectar archivos distintos o ausentes frente a la revisión local. Si cambian, revisar las diferencias y renovar la evidencia correspondiente. Esta lista cubre los componentes y textos del recorrido. Antes de enviar, comprobar por separado que la versión firmada contiene el código revisado.

1. Con una imagen local de una sugerencia, abre Hoy. Alterna **Ver prendas** y **Ver foto**. Abre la foto y confirma que se amplía ese outfit, sin pedir envío. Repite con Reducir movimiento.
2. Desliza entre resultados completos. En **Comparar** toca el de la derecha. Verifica que se amplíe el elegido y que **Ver original** muestre la foto inicial.
3. Guarda con el corazón. Comprueba que aún puedes pulsar **Me pongo este**. Al hacerlo, revisa que Hoy muestre la misma elección. Deshaz el uso y verifica que siga guardada.
4. Cambia una prenda en el editor. Vuelve con **Ver prendas en Hoy** y verifica la selección sin registrar uso. Con una combinación nueva, revisa las fotos y vuelve con **Editar**. No debe enviarse nada hasta confirmar.
5. Repite sin memoria local y sin conexión, con una prenda sin foto, con texto grande y en Medianoche. Comprueba que jamás se atribuya la imagen de otro conjunto al actual.

## Mi clóset con Estantes

1. Abre **Prendas** con un clóset vacío y con uno que tenga prendas en lavandería. Comprueba los conteos, abre un estante, edita una prenda y regresa. Revisa también categorías por debajo del primer renglón en pantalla chica.
2. Abre **Outfits** y comprueba el conjunto guardado en el Espejo. Abre **Armar outfit** y verifica que permite seleccionar prendas disponibles.
3. Entra en **Espejo** desde el clóset y revisa la cámara y **Fotos del Espejo**. Repite en Medianoche con lector de pantalla y texto ampliado.

## Prueba de Espejo y Álbum · 18/12/2026

1. Agrega tres fotos de prendas. Revisa categoría y color. Corrige una y guarda el lote. Comprueba que aparece una sola copia de cada prenda.
2. En **Mi estilo → Ajustes → Tus datos**, comprueba que **Recordar mis pruebas** empieza activado en un iPhone sin pausa anterior. Apágalo, reinicia y verifica que sigue apagado. Actívalo de nuevo. Abre el probador, elige una foto de cuerpo completo y prendas. En **Revisar envío**, comprueba que el aviso nombra a quién van las fotos sin tocar nada. **Editar** debe devolver a las prendas sin enviar. Revisa el plazo y confirma con **Ver cómo me queda**. Si hay varias opciones, comprueba que el botón muestra el número de outfits pendientes.
3. Guarda un outfit, cambia la capa y genera el segundo. Desliza entre ambos. Abre **Ver guardados** después de guardar el segundo. Todavía no debe haber usos registrados.
4. Cierra la app y vuelve a abrirla en modo avión. El Espejo debe mostrar el resultado local sin pedir otro envío. Cambia a la otra combinación ya generada. No debe pedir fotos ni mostrar espera de IA.
5. Agrega otra prenda. Vuelve a la combinación anterior. Debe seguir disponible. Al probar una combinación nueva, revisa las fotos antes de autorizar cualquier envío.
6. En **Ver guardados**, abre un conjunto y toca **Hoy me lo puse** solo si corresponde. Comprueba el historial. Si decides borrar la memoria de pruebas, revisa que permanezcan el clóset y las combinaciones guardadas.

## Compatibilidad

Actualizado 27/10/2026. El proyecto principal usa **Expo SDK 58** (React Native 0.88) y abre directamente en Expo Go: se comprobó en el simulador iPhone 15 Pro con iOS 17.5 y Expo Go instalado por `expo start --ios`, y la persona lo usa en su iPhone con Expo Go de App Store. Ya no hace falta una copia con otro SDK. [Compatibilidad oficial](https://docs.expo.dev/troubleshooting/expo-go-version-mismatch/).

Para abrirlo en el teléfono:

```bash
npx expo start --go --lan
```

Expo Go sirve para probar flujo, cámara, ubicación, archivos y haptics. La cámara de Agregar prenda usa `expo-camera`: una development build anterior al 16/11/2026 no la incluye y hay que recompilarla. No valida los textos de permiso de `app.json` ni el arranque sin Metro; eso requiere una development build o una build propia, según el [plan de distribución](deploy-plan.md).

**Histórico (23/10/2026):** cuando el proyecto estaba en SDK 55 y Expo Go de App Store se quedaba en SDK 54, `scripts/prepare-expo-go-preview.mjs` preparaba una copia temporal SDK 54 servida en el puerto 8083 ([QR de entonces](evidence/expo-go-iphone-qr.png), ya caducado). El script se conserva como referencia; no se usa con SDK 58.

## Abrir en el teléfono

1. Mac y iPhone en la misma Wi-Fi, sin red de invitados que aísle dispositivos. Mantener la Mac despierta y Metro abierto.
2. Escanear el QR con Cámara de iOS y abrir Expo Go. Permitir acceso a la red local si iOS lo solicita.
3. Completar el onboarding y elegir **Con mi ropa** para esta prueba. Un clóset vacío es el resultado esperado: el clóset del navegador no se sincroniza con el teléfono.
4. Si no conecta, abrir en Safari la dirección `http://<IP de la Mac>:<puerto>` que muestra Expo para comprobar acceso LAN. Si tampoco responde, revisar misma red, permiso de red local de Expo Go, IP vigente y firewall de la Mac. No borrar datos ni reinstalar Expo Go para intentar solucionarlo.
5. Si muestra incompatibilidad de SDK, actualizar Expo Go desde App Store y confirmar que el enlace sea el del proyecto principal. Registrar el mensaje y la versión de Expo Go.

El servidor de análisis no está iniciado ni expuesto. La prueba de cámara y almacenamiento es manual; no requiere clave ni llamadas reales de IA.

## Recorrido y resultados esperados

| Prueba | Pasos | Resultado esperado | Estado |
|---|---|---|---|
| Onboarding | Escribir un nombre, cambiar de tema, elegir dos actividades, quitar la última, elegir un color y pasarlo a Prefiero evitar. Repetir con Reducir movimiento. | Tenue permanece visible, recupera la prenda anterior y muestra la exclusión con un signo menos. Los controles siguen accesibles con el teclado. Con Reducir movimiento se ven directamente los estados finales. | Pendiente en iPhone |
| Cámara permitida | Mi clóset → Agregar prenda → Permitir cámara → permitir → disparar | La cámara ocupa la pantalla; al disparar aparece la foto con **Soy** y **Mi color**. Todavía no hay una prenda guardada ni una foto copiada. | Pendiente en iPhone |
| Cancelar cámara/galería | En la cámara, Elegir foto y cancelar; tomar una foto y tocar Repetir foto; cerrar con × | Vuelve a la cámara o al clóset sin guardar ninguna prenda. Editar la foto de una prenda existente y cancelar no cambia la foto anterior ni el resto de los campos. | Pendiente en iPhone |
| Cámara denegada | Si el permiso aún no se pidió, denegarlo; si ya se permitió, desactivar Cámara en los ajustes de la app y volver a Agregar prenda | Mensaje en la misma pantalla, Abrir Ajustes cuando no se puede volver a solicitar; **Elegir foto** y **Sin foto** siguen disponibles. | Pendiente en iPhone |
| Recuperar permiso | Abrir Ajustes → activar Cámara → regresar → Agregar prenda | Muestra la cámara. El sistema puede reiniciar la app al cambiar permisos; si ocurre, registrar el comportamiento. | Pendiente en iPhone |
| Galería | Elegir foto con el selector del sistema | Acceso a la selección elegida; no exigir acceso completo a la biblioteca solo para seleccionar una imagen. | Pendiente en iPhone |
| Validación | Quitar el único color, o abrir Más detalles y quitar la única ocasión, y guardar | Error junto al campo y desplazamiento hacia él. El nombre es opcional: vacío se guarda como «Categoría · color». | Web comprobado; nativo pendiente |
| Cierre accidental | Escribir nombre/cambiar foto → Cerrar → Seguir editando | Conserva cambios. Descartar cambios cierra sin modificar el clóset guardado. Un editor intacto cierra directamente. | Web comprobado; nativo pendiente |
| Guardar y cerrar | Guardar una prenda con foto y esperar **Prenda guardada**. Cerrar Expo Go desde el selector de apps; abrir el mismo proyecto | Nombre, atributos y foto siguen presentes. Repetir editando disponibilidad. | Pendiente en iPhone |
| Vibración | Cambiar pestaña o tema; guardar una prenda. Mi estilo → Ajustes → Vibración: desactivar y repetir | Selección al cambiar valor; éxito al terminar la escritura; desactivada no vibra. No vibrar por cada letra ni al tocar de nuevo la misma pestaña. | Pendiente en iPhone |
| Movimiento | Comparar con Reducir movimiento de iOS activado/desactivado | Con reducción, no hay desplazamiento de entrada, escala al pulsar, slide de hojas ni stickers que se asientan al aparecer. Los controles siguen respondiendo. | Pendiente en iPhone |
| Accesibilidad | VoiceOver, texto ampliado y teclado visible | Nombres y selecciones comprensibles, acciones alcanzables y sin texto cortado. | Pendiente en iPhone |

Expo Go controla sus propios textos de permisos; el texto configurado en `app.json` se prueba en una build propia. El micrófono no es necesario. La ubicación se pide una sola vez al llegar a Hoy y, después, solo al pulsar **Usar mi ubicación** (Hoy → Cambiar → Automático); basta la aproximada. Probar permitir, no permitir y **Abrir Ajustes**: sin permiso debe quedar disponible la búsqueda por nombre. iOS puede omitir haptics por bajo consumo, ajustes del sistema o cámara activa; comprobarlos fuera de captura. [ImagePicker](https://docs.expo.dev/versions/latest/sdk/imagepicker/), [Location](https://docs.expo.dev/versions/latest/sdk/location/), [Haptics](https://docs.expo.dev/versions/latest/sdk/haptics/).

Las fotos se copian a documentos de la app antes de asociarlas a una prenda. El JSON se guarda con AsyncStorage y una cola de escrituras. Esperar el aviso distingue una escritura confirmada de un formulario visible. Si hay error de escritura, conservar la app abierta y reintentar: no interpretar el cierre del editor como éxito.

No desinstalar Expo Go, borrar sus datos ni cambiar de proyecto para comprobar persistencia: son escenarios diferentes y pueden perder información. El funcionamiento sin Metro y el arranque frío sin red se validarán con una build propia instalada, no se presumen de la recarga de desarrollo.

## Registrar evidencia

Anotar modelo, iOS, versión de Expo Go, SDK del proyecto, fecha y cada resultado como aprobado/fallido/no ejecutado. Si falla, registrar pasos, mensaje y si ocurrió antes o después de **Prenda guardada**. No hace falta compartir fotos personales: usar una prenda de prueba sin personas ni datos visibles.

La exportación de bundles y el manifiesto LAN están comprobados. Cámara, permisos, vibración y conservación de archivos después de cerrar Expo Go quedan pendientes hasta recibir el resultado del teléfono.

## Punto de pausa

El usuario pidió pausar el 23/10/2026 y confirmó que todavía no hizo la prueba. Se detuvo Metro de la copia: el QR guardado no estará operativo hasta reiniciarlo. La copia preparada está en `/var/folders/3k/xsbqq6zd5nncvmnfyxkzq1j00000gn/T/outfit-expo54-g27aE7`; puede desaparecer por limpieza del sistema. Si ya no existe, usar de nuevo el script de preparación. Al retomar, comprobar IP y puerto, reiniciar el servidor y renovar el QR antes de pedir la prueba. No hay resultados de cámara, permisos ni persistencia en iPhone que dar por aprobados.
