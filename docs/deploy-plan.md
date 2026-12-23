# Plan de despliegue y distribución

23/10/2026 · Plan, no despliegue realizado. Desde el 30/10/2026 el repositorio tiene [eas.json](../eas.json) y variantes de identificador; desde el 9/12/2026 el proyecto está vinculado con EAS (`@rafaelleonal/arma-tu-outfit`) y hay cuenta de Apple Developer con la app creada en App Store Connect; todavía no hay backend público ni binarios firmados, y no consta una cuenta de Google Play.

## Dónde alojar cada parte

| Parte | Propuesta | Por qué y trabajo pendiente |
|---|---|---|
| Aplicación iOS/Android | Binarios con EAS Build; TestFlight y Google Play para distribución | La app se instala en el teléfono. Metro es desarrollo, no hosting de producción. |
| Cuenta, clóset y fotos | Supabase Auth + Postgres + Storage privado | Un proveedor para los datos relacionados, con políticas por usuario. Implementación en [cuentas y datos](cuentas-y-datos.md). |
| Análisis de prendas | Supabase Edge Function autenticada | Mantener claves fuera del móvil y limitar gasto por usuario. Adaptar el handler Node actual a Request/Response; probar librerías npm, payload, timeout y comportamiento en el runtime Deno. No subir `server/index.ts` sin adaptación. |
| Correo de acceso | SMTP de producción, propuesta inicial Resend | Configurar dominio, SPF/DKIM, remitente, entrega y límites. Es una dependencia adicional; todavía no se ha contratado. |
| Privacidad, soporte y eliminación de cuenta | Sitio público estático en EAS Hosting con dominio propio | Mantiene la operación del sitio junto a Expo. Crear estas páginas antes de las fichas de tiendas; no publicar automáticamente la vista web del clóset. |
| Clima | Open-Meteo, llamada por ciudad desde la app | Conservar respaldo manual y caché. Revisar condiciones comerciales antes de monetizar y mover credenciales comerciales al servidor si son necesarias. |

EAS construye binarios y permite distribuirlos; las Edge Functions tienen un runtime y límites propios. Esta combinación es una recomendación para reducir operación, no una prueba de compatibilidad del servidor existente. Si la adaptación de IA no resulta viable, evaluar un servicio Node gestionado y conservar el contrato del cliente. [EAS Build](https://docs.expo.dev/build/introduction/), [Edge Functions](https://supabase.com/docs/guides/functions), [límites](https://supabase.com/docs/guides/functions/limits), [EAS Hosting](https://docs.expo.dev/eas/hosting/introduction/), [SMTP](https://supabase.com/docs/guides/auth/auth-smtp), [Open-Meteo](https://open-meteo.com/en/pricing).

El [plan del backend público](backend-publico.md) (9/11/2026) recomienda NestJS, Postgres y cuentas opcionales con Supabase, con la API en un contenedor en Cloud Run. Si se acepta, sustituye la fila de análisis con Edge Function de esta tabla.

## Entornos y configuración

- **Local:** datos de prueba, Metro y servidor IA en loopback. Nunca exponer el proxy actual por un túnel público.
- **Staging:** proyecto Supabase separado, claves y cuotas pequeñas, usuarios de prueba, fotos sintéticas, build de prueba y canal de actualización propio.
- **Producción:** proyecto y credenciales independientes, dominio, contactos reales y políticas de datos aprobadas. Las variables `EXPO_PUBLIC_` son públicas dentro del bundle; no alojan secretos.

El proyecto de EAS pertenece a la cuenta personal `rafaelleonal` (`owner` y `extra.eas.projectId` en [app.json](../app.json)); conserva el `slug` `arma-tu-outfit`. El identificador de tiendas es `mx.rafaleon.outfit` en iOS y Android ([app.json](../app.json)), decidido el 9/12/2026 en lugar de `com.armatuoutfit.prototype`: es el que el titular ya tenía registrado en Apple, con la app «Tenue» creada en App Store Connect y sin builds subidas. Hasta la primera subida se puede cambiar, y después no. En Android falta registrarlo; ahí aparece en la URL de la ficha de Play. Registrar credenciales y recuperación en un gestor seguro, no en el repositorio.

Configuración preparada el 30/10/2026:

| Perfil de `eas.json` | Uso | Identificador y nombre |
|---|---|---|
| `development` | Build con dev client, distribución interna | `….dev`, «Tenue (dev)» |
| `development-simulator` | Igual, para el simulador de iOS | `….dev` |
| `preview` | Build de release instalable sin Metro; APK en Android | `….preview`, «Tenue (prueba)» |
| `testflight` | Hereda de producción. `EXPO_PUBLIC_TRY_ON_EXAMPLE=1` añade la [comparación local con IA](plan-probador.md#primera-generación-real--16122026) sin habilitar envíos de fotos personales. | Identificador de `app.json` |
| `production` | Binario para tiendas; número de build incrementado por EAS (`appVersionSource: remote`) | Identificador de `app.json` |

[app.config.js](../app.config.js) aplica el sufijo según `APP_VARIANT`. El perfil de EAS y los comandos de [prueba privada en iPhone](prueba-iphone.md#instalar-tenue-dev) seleccionan la variante de desarrollo. Un proyecto iOS ya generado puede conservar el identificador de tienda. `eas submit --profile production` envía Android a la pista interna como `draft`. `ios.config.usesNonExemptEncryption: false` declara que la app solo usa el cifrado estándar del sistema (HTTPS); revisarlo si se añade cifrado propio.

El icono del fantasma está configurado en `app.json`, con variante clara y oscura en iOS. La versión de la app es 1.0.0, la misma que la versión 1.0 creada en App Store Connect; las builds de prueba anteriores salieron como 0.1.0. La pantalla de arranque muestra el fantasma sobre el hueso del icono Niebla ([splash.png](../assets/brand/splash.png), con su SVG al lado) y se queda hasta que la app lee el clóset guardado, con un límite de 4 s. `expo-splash-screen` está fijado en 58.0.11, la versión que trae el SDK. Pendiente antes de enviar a revisión: icono adaptable de Android, `scheme` y política de privacidad pública.

Decisiones del 8/12/2026 para la primera versión de tienda:

- **Sin iPad.** `ios.supportsTablet` es `false`: no hacen falta capturas ni revisión en iPad.
- **Sin Analizar foto.** La build de `production` no define `EXPO_PUBLIC_AI_API_URL` ni `EXPO_PUBLIC_SHOW_COMING_SOON`, así que no muestra la acción ni su aviso «Ya casi…», y **Ajustes → Tus datos** no nombra un servicio que esa build no alcanza. Los perfiles `preview` y `testflight` sí muestran el aviso.
- **Sin respaldo.** Se publica con datos solo en el teléfono. La ficha de la tienda debe decirlo, por ejemplo: «Tu clóset se guarda solo en tu teléfono; si desinstalas la app, se pierde». La app ya lo dice en **Ajustes → Tus datos**.
`.env*` está ignorado, así que una build de EAS no incluye la URL local del análisis. EAS Build instala con pnpm 11, que falla si un paquete trae scripts de instalación sin decidir: [pnpm-workspace.yaml](../pnpm-workspace.yaml) deja apagados los de `esbuild` y `unrs-resolver`, herramientas de desarrollo que funcionan sin ellos. Un paquete nuevo con scripts necesita su propia entrada ahí. Google exige subir el primer AAB a mano en Play Console; las siguientes pueden usar `eas submit`. `expo-doctor` (30/10/2026) pasa 19/20: cinco paquetes tienen parches de SDK 58 pendientes (`npx expo install --check`).

## Camino de distribución

| Paso | Entrega | Criterio de salida |
|---|---|---|
| 1. Prueba personal | Expo Go compatible y [guía de iPhone](prueba-iphone.md) | Cámara, permisos, foto y datos después de cierre; registro de resultados reales. |
| 2. Build propia | Development build para depurar módulos y preview instalable sin Metro | Permisos del producto, arranque frío sin red, teclado, accesibilidad y persistencia en iPhone/Android. |
| 3. Staging cloud | Cuenta, respaldo, borrado y análisis autenticado | Aislamiento entre cuentas, restauración y costos acotados verificados. No habilitar endpoints públicos sin estas protecciones. |
| 4. Beta | TestFlight y pista interna/cerrada de Play | Pruebas con personas, fallos reproducibles resueltos y soporte operativo. |
| 5. Producción | Binarios firmados, fichas completas y revisión de tiendas | Aprobación de cada tienda y decisión explícita de liberar. Lanzamiento gradual y revisión de errores. |

Se puede distribuir una beta solo local antes del paso cloud, indicando que no hay respaldo. Publicar cuentas cambia las obligaciones de eliminación y privacidad. Subir una build y publicarla son pasos distintos: en iOS EAS Submit la entrega a TestFlight; en Android se elige pista y estado. Usar `draft` para evitar un rollout accidental. [EAS Submit](https://docs.expo.dev/deploy/submit-to-app-stores/).

## Apple

1. Inscribir al titular correcto en Apple Developer Program; resolver identidad y, para organización, requisitos empresariales. La membresía figura en **99 USD/año**, con variación regional. [Inscripción](https://developer.apple.com/programs/enroll/).
2. Crear Bundle ID y registro en App Store Connect; configurar firma y versiones. Probar la build en un iPhone físico. Expo Go no verifica los textos de permisos configurados para el binario propio.
3. Subir a TestFlight. Empezar con testers internos; la distribución externa puede requerir revisión de beta. Preparar instrucciones de prueba y acceso del revisor si hay cuenta. [TestFlight](https://developer.apple.com/testflight/).
4. Completar nombre, categoría, edad, capturas reales, soporte, política de privacidad y declaraciones de datos según el flujo implementado: cuenta, fotos, ciudad e intercambio con IA. Mantener el consentimiento específico antes de enviar una foto.
5. Si hay creación de cuentas, permitir iniciar su eliminación dentro de la app. Si se añade login social, revisar la regla 4.8. Resolver preguntas de cifrado/exportación según la build efectiva. [Revisión](https://developer.apple.com/app-store/review/guidelines/), [eliminación](https://developer.apple.com/support/offering-account-deletion-in-your-app/).
6. Enviar a App Review y liberar después de la aprobación. Las suscripciones digitales requerirán evaluar las reglas de compra vigentes por región antes de elegir un proveedor; no forman parte del piloto.

## Google Play

1. Crear Play Console con el titular y tipo de cuenta correctos; completar verificación de identidad y dispositivo cuando corresponda. La inscripción figura en **25 USD, pago único**. [Registro](https://support.google.com/googleplay/android-developer/answer/6112435).
2. Reservar el nombre de paquete definitivo; generar AAB, configurar Play App Signing y proteger la clave de subida. Probar primero en pista interna y en un Android físico.
3. Para cuentas personales creadas después del 13/11/2023, la regla consultada exige al menos **12 testers inscritos continuamente durante 14 días** en prueba cerrada antes de solicitar acceso a producción. Cumplir el plazo permite solicitarlo, no garantiza aprobación. [Requisitos de prueba](https://support.google.com/googleplay/android-developer/answer/14151465).
4. Completar ficha, clasificación, Data safety, acceso de revisión y política de privacidad. Si se crean cuentas, proporcionar eliminación desde la app y enlace web para solicitarla. [Eliminación de cuentas](https://support.google.com/googleplay/android-developer/answer/13327111).
5. Revisar el target API y requisitos vigentes al preparar la release; no asumir que una exportación Expo cumple los requisitos de la tienda. Validar firma, permisos y el informe previo al lanzamiento. [Target API](https://support.google.com/googleplay/android-developer/answer/11926878).
6. Solicitar producción cuando corresponda y publicar gradualmente tras la revisión. El flujo y los resultados de iOS no sustituyen esta validación.

## Presupuesto de referencia

Importes de referencia consultados el 23/10/2026; revisar moneda, impuestos, cupos y condiciones al contratar.

| Concepto | Referencia / forma de estimarlo |
|---|---|
| Apple Developer | 99 USD/año, variación regional. |
| Google Play Console | 25 USD una vez. |
| Supabase | Free para explorar sus límites; Pro desde 25 USD/mes. Staging, compute adicional, almacenamiento y tráfico pueden aumentar el total. [Precios](https://supabase.com/pricing). |
| Expo EAS | Plan y consumo de builds, actualizaciones y hosting según uso. No asumir builds ilimitadas ni tiempos garantizados en Free. [Precios](https://expo.dev/pricing). |
| IA, correo y clima comercial | Calcular por solicitudes, imágenes, correos y usuarios; fijar topes antes de abrir la beta. |
| Dominio y respaldo de fotos | Cotizar dominio, almacenamiento adicional y restauraciones. No están incluidos automáticamente en el costo base de la base de datos. |

Para dimensionar fotos: 50 personas × 100 prendas × 0.5 MB ≈ 2.5 GB de originales, antes de miniaturas, copias y tráfico. Es un supuesto de planeación, no una medición actual. Registrar llamadas y errores de IA sin guardar imágenes ni tokens; cortar solicitudes al llegar al presupuesto configurado y conservar alta manual.

## Releases, recuperación y operación

- Fijar dependencias y ejecutar TypeScript, tests, exportación y prueba nativa antes de construir. Revisar avisos de dependencias antes de distribuir; esta entrega no convierte el prototipo en una release auditada.
- CI propuesta: checks → staging → prueba en dispositivos → aprobación de release → producción. Todavía no hay pipeline ni automatización de publicación configurados.
- OTA solo para JavaScript/recursos compatibles con la build. Usar `runtimeVersion` y canales separados; cambios nativos o permisos exigen otro binario. Una actualización OTA no sustituye la revisión que requiera la tienda. [Runtime versions](https://docs.expo.dev/eas-update/runtime-versions/).
- Conservar la build anterior y poder detener un rollout. Una vuelta atrás de JavaScript no revierte una migración de base de datos: diseñar migraciones compatibles y recuperación separada.
- Verificar un backup restaurado, incluidos objetos de fotos. Vigilar arranque, fallos de guardado, cargas pendientes, disponibilidad de acceso y gasto. No registrar nombres de prendas, fotos ni credenciales por defecto.
- Antes de publicar: titular y soporte definidos, licencia de distribución, dominio, políticas que describan los datos reales, eliminación comprobada, secretos aislados, alertas de gasto y evidencias de ambos sistemas operativos.

Las condiciones de tiendas y proveedores cambian. Revalidar los enlaces oficiales al iniciar la fase correspondiente, especialmente compatibilidad de Expo Go, pruebas de Play, target API y requisitos de Xcode/iOS.

### TestFlight con fotos propias

El perfil `testflight-photos` fija la URL y la clave publicable de Supabase de `tenue staging` en `eas.json`. Requiere `EXPO_PUBLIC_API_URL` en EAS production. Con esa misma variable en la terminal, ejecutar `pnpm exec node --import tsx scripts/check-testflight.mjs` para validar Apple, las claves de firma y el estado remoto sin enviar imágenes. No sustituye una prueba autenticada en iPhone. El control de configuración detecta valores ausentes. Antes de compilar, comprobar también el acceso a Apple, la conexión a Supabase y que `GET /api/status` anuncia el probador habilitado, sin simulación, con procesadores y retención verificados. La clave de OpenRouter queda exclusivamente en el backend. Usar el perfil de envío `testflight` con el ID explícito de la build verificada.

### Beta de compra y tallas

Para un envío autorizado desde la Mac con sesión de Expo y firma configuradas, ejecutar `pnpm testflight:shop`. El [comando](../scripts/testflight-shop.sh) comprueba el servicio del Espejo, ejecuta pruebas y verifica el empaquetado. Luego compila localmente con el perfil `testflight-shop`, comprueba la firma, el identificador, el número de build y la presencia del recorrido y del lector en el IPA. El envío usa ese archivo exacto con el perfil `testflight`.

Si el envío falla, conserva el IPA temporal e imprime el comando de reintento. Comprueba primero si Apple recibió la build para evitar duplicados. Tras un envío correcto se elimina el IPA temporal. Verifica el procesamiento y los grupos con acceso en App Store Connect antes de la [prueba en iPhone](prueba-iphone.md#compra-y-tallas-en-testflight). El perfil habitual de fotos sigue disponible para una versión sin el piloto.

### Compilar Tenue en la Mac para TestFlight

La [compilación local de Expo](https://docs.expo.dev/build-reference/local-builds/) usa Xcode, CocoaPods, Fastlane y el espacio en disco de la Mac. Expo sigue proporcionando el perfil de firma, la versión remota y el entorno. Este método evita depender del cupo de compilaciones en la nube. Para TestFlight se mantiene el acceso del titular al programa de desarrolladores de Apple.

1. Comprobar la sesión de Expo, la cuenta del proyecto y la configuración de producción. Ejecutar las pruebas de la app. No incluir claves de firma, archivos de sesión ni fotos personales en el proyecto.
2. Desde la raíz, preparar un destino fuera de la copia de trabajo. El perfil incrementa automáticamente la versión de compilación remota. Si falla después de reservar un número, comprobar el estado antes de volver a intentarlo.
3. Comprobar la versión del archivo firmado y el identificador `mx.rafaleon.outfit` antes de subir. El último paso se ejecuta solo para el envío autorizado.

```sh
pnpm dlx eas-cli@28.2.0 whoami
pnpm dlx eas-cli@28.2.0 env:exec production 'node --import tsx scripts/check-testflight.mjs'
export TENUE_ARTIFACT_DIR="$(mktemp -d)"
pnpm dlx eas-cli@28.2.0 env:exec production 'pnpm dlx eas-cli@28.2.0 build --platform ios --profile testflight-photos --local --non-interactive --output "$TENUE_ARTIFACT_DIR/Tenue.ipa"'
```

Para el [envío a TestFlight](https://docs.expo.dev/submit/ios/) se puede usar el archivo local con el perfil de la app. Con este comando no se solicitan grupos ni invitaciones. Revisar las reglas de distribución automática existentes en App Store Connect antes de ampliar la beta.

```sh
pnpm dlx eas-cli@28.2.0 submit --platform ios --profile testflight --path "$TENUE_ARTIFACT_DIR/Tenue.ipa" --non-interactive --no-auto-testflight-setup
```

Si la importación del certificado de distribución falla, comprobar la cadena de certificados y sus fechas. En esta Mac faltaba el intermedio [Apple WWDR G3](https://www.apple.com/certificateauthority/). Se validó con macOS la copia incluida en Xcode y se agregó al llavero de inicio de sesión sin cambiar la confianza. El acceso de firma de Tenue ya estaba configurado en Expo. Una solicitud de acceso de Apple se atiende en la interfaz oficial. No guardar contraseñas, códigos ni la clave privada en el repositorio.
