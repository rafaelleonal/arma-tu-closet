# Prueba en iPhone

23/10/2026 · El usuario confirmó iPhone y Expo Go instalado desde App Store. Modelo, versión de iOS y resultados de hardware pendientes.

## Cortes y peinados · pendiente en iPhone

Usar [fotos sintéticas](../assets/hair/README.md) y cotejar con el [recorrido web](evidence/cortes-guia/README.md).

1. En Mi estilo, probar reducción de movimiento, texto grande, VoiceOver, cámara frontal y denegación del permiso. Cancelar la selección y comprobar las rutas con ejemplo y sin foto.
2. Comprobar primero que la foto elegida se ve nítida en **Ajusta tu foto** y que **Probar este outfit** no deja la pantalla en blanco con la primera foto; ambos fallaban hasta el 19/12/2026. Abrir una foto vertical desde Espejo. Acercar, mover, girar y aclarar. Alternar original y ajustes. Revisar que las proporciones se mantengan y que cerrar conserve el conjunto y la imagen de partida.
3. En iOS con el módulo actualizado, solicitar puntos con una toma frontal. Verificar posición después del zoom, corregir y confirmar los puntos. Repetir con foto de perfil, sin rostro y con dos rostros. Comprobar que se puede marcar a mano u omitir la guía. En Expo Go comprobar la ruta manual.
4. Cambiar la altura, revisar los motivos y guardar una idea. Forzar una escritura fallida en una copia de prueba y reintentar. Reabrir Mis versiones y comprobar una referencia anterior junto a otra nueva. Verificar descarte de la copia temporal y ausencia de tráfico de la guía.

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
