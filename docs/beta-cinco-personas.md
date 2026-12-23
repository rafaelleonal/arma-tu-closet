# Primera beta de Tenue con cinco personas

**19/12/2026 · Invitaciones pendientes.** La pausa de Cortes es posterior a la versión 26. Antes de distribuir, seguir la [revisión de la beta](revision-beta/README.md) y el [recorrido en iPhone](prueba-iphone.md).

## Historial de comprobaciones

En la build 18, comprobar **Navidad automática** e **Ícono Nochebuena** en **Mi estilo → Ajustes**. Activar el ícono, revisar el aviso de iOS y la pantalla de inicio. Apagar Navidad y verificar que se recuperan el tema y el ícono habituales al reabrir. Comprobar que el saludo solo se repite al tocarlo ese día.

La build 17 suma la transición de tema, cuatro prendas de Tenue, el encuadre asistido y el cambio de outfits completos en Espejo. Mantiene la personalización, las categorías del clóset y el permiso de estadísticas de PostHog. Primero la prueba el titular en su iPhone. Las invitaciones siguen pendientes.

Actualizar desde TestFlight sin desinstalar Tenue. En **Mi estilo → Ajustes → Volver a personalizar**, cambiar una preferencia y comprobar que se conservan las prendas y los outfits. En **Mi clóset**, abrir la lista de categorías, deslizar hasta Calzado y soltar. Probar también la selección con un toque. La bienvenida completa se ve en la primera instalación.

En **Ajustes**, alternar Niebla y Lino con Navidad activada y desactivada. Comprobar el cambio de fondo y de acentos con y sin Reducir movimiento.

En la build 20, seguir la [prueba del Espejo y el Álbum](prueba-iphone.md). Comprobar que se puede pasar de una prueba a otra y volver a abrirlas sin conexión. Con **Recordar mis pruebas en este iPhone** activado, confirmar que se puede borrar la biblioteca sin perder los outfits guardados. El gesto prolongado enseña la original. La prueba inicial sigue reservada al titular.

El 18/12/2026 el [despliegue de pruebas](https://github.com/rafaelleonal/arma-tu-closet-backend/actions/runs/50327384842) verificó una sola cuenta con uso y le asignó 20 generaciones diarias. Las cuentas nuevas mantienen 10. Las ventanas se calculan en UTC. Continúan el límite mensual de 40 y los presupuestos del servicio. Una imagen recuperada del teléfono no solicita otra generación.

## Pregunta de la semana

¿Alguien vuelve a abrir Tenue por iniciativa propia para decidir qué ponerse? Una prueba terminada indica que el probador funciona. Preguntar qué se pusieron después ayuda a saber si les sirvió.

## Antes de invitar

1. **Investigar el cierre al confirmar siete fotos.** El mismo teléfono pudo enviar tres, contando la foto de la persona. Buscar la versión, hora y proceso de Tenue en los [informes de Apple](https://developer.apple.com/documentation/xcode/diagnosing-issues-using-crash-reports-and-device-logs). Si no hay un fallo normal, revisar si un [informe Jetsam](https://developer.apple.com/documentation/xcode/identifying-high-memory-use-with-jetsam-event-reports) identifica a Tenue como el proceso que iOS cerró.
2. **Probar en iPhone con material sintético.** Comparar 3, 7 y 13 fotos, incluidas imágenes grandes. Medir memoria al confirmar y al recibir resultados. Repetir con imágenes compartidas entre outfits, cancelar durante la preparación y volver a intentar. Comprobar que no se pierda la selección ni se duplique el envío. Si sigue el cierre, acotar temporalmente el envío a un tamaño validado y explicarlo antes de confirmar.
3. **Comprobar el recorrido de una instalación nueva.** Probar los permisos denegados, entrada con Apple, la ruta de IA, cuota disponible para las cinco personas, borrado de la foto base y un error de conexión. Revisar que la experiencia se entienda sin explicar los botones. El clóset debe funcionar aunque se rechace la analítica o la prueba con IA.
4. **Preparar TestFlight.** En App Store Connect, completar la descripción de la beta, correo de comentarios, instrucciones y acceso para revisión. Confirmar que ya existe un grupo interno o crearlo primero. Crear el grupo externo «Tenue · Primera semana», mantener habilitados los comentarios y añadir la compilación validada. Esperar la aprobación para pruebas externas. Si se quiere controlar el momento de la invitación, desactivar la notificación automática y, tras la aprobación, añadir los cinco correos y notificar al grupo manualmente. Un enlace público se puede reenviar. [Guía de Apple para grupos externos](https://developer.apple.com/help/app-store-connect/test-a-beta-version/invite-external-testers).

### Qué sabemos del cierre

En una prueba local del [cliente del probador](../src/ai/tryOnRemote.ts) con preparación y respuestas simuladas, dos outfits de tres prendas distintas o tres de dos alcanzaron **siete preparaciones simultáneas** con una foto base común. Un outfit de dos alcanzó tres. No se ejecutó el procesamiento nativo ni se midió memoria del iPhone.

En la build 15, [el cliente](../src/ai/tryOnRemote.ts) procesa un outfit por turno. [La preparación](../src/storage/sessionPhotos.ts) limita la decodificación a 1536 px por lado y libera los recursos después de cada imagen. Las pruebas automatizadas con 3, 7 y 13 fotos registraron una sola preparación activa. Cancelar evita enviar las opciones pendientes. Una petición ya recibida por el proveedor podría terminar.

**Repetición con siete fotos.** En la build 16 usa Espejo y en el nuevo carrusel usa Clóset. Elige una prenda de arriba, una de abajo y calzado. Toca Otra opción y elige tres prendas distintas de las anteriores. Revisa que se vean las seis prendas y tu foto antes de enviar. Al terminar, prueba Comparar, elige una opción y toca Guardar outfit. Cierra y comprueba que la combinación continúa en Mi estilo → Guardados.

## Qué medir con permiso

**TestFlight** aporta sesiones y fallos por versión. [Apple explica dónde consultarlos](https://developer.apple.com/help/app-store-connect/test-a-beta-version/view-build-status-and-metrics/). El [proyecto de Tenue](https://us.posthog.com/project/826598/activity/events) recibió dos eventos sintéticos de verificación. El perfil de la beta usa la [API de eventos](adr/0017-estadisticas-beta.md) sin grabar la pantalla. El envío requiere permiso y se puede desactivar en Ajustes.

Revisar el aviso de privacidad y las [declaraciones de datos de Apple](https://developer.apple.com/app-store/app-privacy-details/) antes de distribuir la versión instrumentada.

| Evento                         | Cuándo contarlo                                                                    | Qué ayuda a decidir                               |
| ------------------------------ | ---------------------------------------------------------------------------------- | ------------------------------------------------- |
| `app_opened`                   | Al activar las estadísticas o volver del segundo plano                             | Qué instalaciones vuelven en días distintos       |
| `onboarding_completed`         | Tras guardar la primera personalización                                            | Si logran terminar la configuración               |
| `section_viewed`               | Al entrar a Hoy, Mi clóset, Mi estilo o Probador, una vez por entrada              | Qué secciones descubren y a cuáles vuelven        |
| `garments_saved`               | Tras guardar correctamente, con cantidad                                           | Si consiguen crear su clóset                      |
| `try_on_started`               | Al elegir el modo manual o automático                                              | Qué camino prefieren                              |
| `try_on_slot_selected`         | Al seleccionar una prenda, con su categoría en el selector manual                  | Si llegan a elegir la parte de abajo o el calzado |
| `try_on_confirmed`             | Una vez por confirmación, con número de fotos distintas y de outfits               | Qué tamaños de envío funcionan                    |
| `try_on_stage`                 | Al iniciar preparación, envío o lectura de respuesta                               | Dónde se interrumpe la prueba                     |
| `try_on_result_viewed`         | La primera vez que se muestra un resultado por envío                               | Si quien confirmó llegó a verlo                   |
| `try_on_finished`              | Al terminar, con resultado completo, parcial, cancelado o error y tiempo por rango | Qué se puede recuperar y cuánto esperan           |
| `outfit_saved` y `outfit_worn` | Por separado, solo tras persistir cada acción                                      | Qué terminan guardando y qué registran como usado |

La vista de pestañas se controla desde [App](../App.tsx) y [HomeShell](../src/screens/HomeShell.tsx). El [probador](../src/screens/TryOnFlow.tsx) cambia de etapa dentro de una misma pantalla. Registrar transiciones reales y evitar eventos por cada redibujado. Guardar directamente un outfit completo desde el probador todavía es una propuesta.

**Límites de datos.** Además de los campos indicados, usar versión, plataforma y códigos de error predefinidos. Evitar fotos, capturas, rutas de archivo, nombres de prendas, texto libre, ubicación, credenciales y cuerpos de peticiones. Como mejora futura para investigar una salida inesperada, dejar localmente una marca mínima de etapa y cantidad, borrarla al terminar o cancelar y detectar si quedó pendiente en la siguiente apertura. Clasificarla como interrupción posible. Una persona también puede haber cerrado la app voluntariamente.

**Tres vistas para revisar.** Contar instalaciones distintas con permiso por sección y día, seguir el recorrido desde la confirmación hasta el primer resultado visible y separar las interrupciones por versión y cantidad de fotos. Excluir las pruebas propias. Contar en números absolutos y anotar cuántas personas aceptaron participar en la medición. La muestra sirve para encontrar obstáculos, sin extrapolar porcentajes.

## Instrucciones para el campo «Qué probar»

> Agrega una playera y un pantalón de tu clóset. Intenta elegir qué ponerte mañana y cambiar solo una prenda. Si quieres usar el probador, revisa antes qué fotos se enviarán. También puedes probar el clóset sin enviar fotos.
>
> Si algo te confunde, abre TestFlight, elige Tenue y toca Enviar comentarios sobre la beta. Cuéntame qué intentabas hacer, qué esperabas y qué pasó. Puedes omitir la captura. Si se cerró, dime la hora aproximada y cuántas fotos habías elegido.

Apple también recibe los comentarios. Evitar adjuntar imágenes personales. [Instrucciones de TestFlight](https://testflight.apple.com/) y [bandeja de comentarios en App Store Connect](https://developer.apple.com/help/app-store-connect/test-a-beta-version/view-tester-feedback/).

## Después de la prueba

- **Primer día.** Observar un primer intento sin guiarlo. Revisar instalaciones, cierres y cualquier paso donde se pierda la selección.
- **A los dos o tres días.** Preguntar en privado «¿Qué te pusiste al final?» y «¿En qué momento dudaste qué tocar?». Si alguien no usó el probador, preguntar qué le hizo decidirlo.
- **Al terminar la semana.** Revisar quién volvió por iniciativa propia antes del recordatorio, qué acción le sirvió y qué problema se repitió. Priorizar cierres o pérdida de datos, luego bloqueos para decidir y por último preferencias visuales.
- **Cuando llegue Android.** Empezar con [prueba interna en Google Play](https://support.google.com/googleplay/android-developer/answer/9845334?hl=es), configurar correo o enlace de comentarios y revisar [Android vitals](https://support.google.com/googleplay/android-developer/answer/9859174?hl=es). Reutilizar los mismos eventos y separar los resultados por plataforma.
