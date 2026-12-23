# Clima y registro asistido

Actualizado: 27/10/2026. Alcance: prototipo local. Decisiones: [servicios opcionales](adr/0004-servicios-externos-opcionales.md) y [ubicación para elegir ciudad](adr/0005-ubicacion-para-elegir-ciudad.md).

## Open-Meteo

1. El clima empieza en Automático. En iOS/Android, la primera visita a Hoy abre una sola vez el permiso de ubicación del sistema y busca la ciudad ([useDeviceCity](../src/weather/useDeviceCity.ts)). Un documento anterior que nunca eligió modo ni ciudad pasa a Automático al cargarse; un Manual elegido se respeta.
2. Para cambiarla, abre Hoy → Cambiar y pulsa **Usar mi ubicación**; si no das permiso o no se encuentra la ciudad, usa **Buscar por nombre** y selecciona un resultado. Una búsqueda escrita no cambia por sí sola la ciudad.
3. Sin ciudad se usa el clima manual, Hoy lo dice y ofrece **Elegir ciudad**. El plan del día se puede aplicar aunque falte.

La búsqueda envía el nombre consultado al geocodificador, con el idioma activo de la app para nombrar las ciudades; la ciudad guardada conserva el nombre con el que se eligió; el pronóstico envía las coordenadas de esa ciudad. La posición aproximada se traduce a un nombre con el servicio del sistema operativo, se busca en Open-Meteo y se elige el resultado más cercano a menos de 50 km. La posición del dispositivo no se guarda ni se envía a Open-Meteo, y la ciudad no se actualiza sola al moverte. Web no ofrece esta opción. Consulta datos actuales, no un pronóstico por horario de salida. La temperatura del aire aparece en la tarjeta; la sensación térmica ordena las recomendaciones. Precipitación incluye lluvia y nieve.

La app guarda una caché por ciudad, refresca después de 30 minutos y comprueba cada minuto mientras está activa, además de al recuperar actividad. Tras un fallo automático espera al menos cinco minutos para reintentar; mientras falta el dato, Hoy lo avisa bajo las acciones y **Actualizar** permite reintentar antes. El límite de cada consulta es diez segundos. A las tres horas —edad de descarga o dato meteorológico— la caché deja de usarse. La pantalla identifica el respaldo manual. Cambiar a Manual conserva los valores que introdujiste y la última ciudad automática.

Open-Meteo gratuito se usa para este prototipo no comercial. Revisar [planes y condiciones de uso](https://open-meteo.com/en/pricing) antes de monetizar; la UI incluye atribución: un enlace «Clima automático: datos de Open-Meteo» en Mi estilo → Ajustes → Tus datos. Es el único lugar de la app que lo nombra; no quitarlo sin revisar la licencia de los datos.

## Análisis de una foto

El análisis propone **nombre, categoría y colores**, y de forma opcional **tipo, estampado y corte** (`kind`, `pattern`, `fit`). El proveedor devuelve `null` cuando no se ven; el contrato lo trata como ausente. Un valor fuera de las listas invalida la sugerencia completa, igual que cualquier otro campo. Un tipo válido que no pertenece a la categoría propuesta solo se descarta: el resto de la sugerencia llega a la revisión. La persona puede corregir o quitar cada uno antes de aplicarlo. No determina cuánto abriga, si resiste lluvia, material, marca, género, ocasiones ni disponibilidad. Usa una sola prenda o un par de calzado. Varias prendas, una foto ambigua o un objeto que no es ropa producen un mensaje para volver a intentar o continuar a mano. El servidor responde 422 con ese motivo como código (`reason`) además del mensaje en español, y la app lo dice en su idioma. La petición lleva `Accept-Language`: con inglés, el nombre propuesto llega en inglés; cualquier otro valor mantiene el español.

Seleccionar una imagen solo la conserva localmente. Pulsar Analizar foto la envía al proxy local y a OpenAI, después del aviso visible. El resultado aparece en Revisar análisis; se puede corregir o descartar. Aplicar estos datos reemplaza esos tres campos del formulario, sin guardar la prenda. Agregar prenda/Guardar cambios confirma el guardado local. Cerrar, cancelar o cambiar foto invalida una respuesta pendiente.

### Con la API de la app (17/12/2026)

En builds con cuenta, si `GET /api/status` anuncia `garmentAnalysis.enabled`, la captura de prendas ofrece Analizar foto a través del [backend](backend-publico.md) en lugar del servidor local ([`useGarmentAnalysis`](../src/hooks/useGarmentAnalysis.ts), [`garmentRemote`](../src/ai/garmentRemote.ts)). Al tocar la acción se pide iniciar sesión con Apple, se registra una vez el permiso `openrouter:anthropic` y cada foto, reducida a 1536 px y sin metadatos, va con la sesión y su propia `Idempotency-Key`. El aviso nombra a OpenRouter y un modelo Claude de Anthropic; staging pide solo endpoints sin retención (`AI_GARMENT_ZDR`). El formulario de editar prenda sigue usando solo el servidor local.

Verificado con pruebas (`tests/garment-remote.test.ts`, con `fetch` simulado) y una llamada real desde la API con una foto de ejemplo sin personas. Sin verificar: el recorrido en iPhone.

### Preparar el servidor

```bash
cp .env.server.example .env.server
# Configura OPENAI_API_KEY dentro de .env.server con tu editor.
pnpm server
```

- `OPENAI_API_KEY`: solo servidor, nunca `EXPO_PUBLIC_` ni almacenada en el clóset.
- `OPENAI_MODEL`: opcional; valor inicial `gpt-6-luna`.
- `AI_SERVER_PORT`: opcional; 8787 por defecto. Cambiarlo exige actualizar la URL del cliente.
- `EXPO_PUBLIC_AI_API_URL`: URL base del proxy en `.env`. Web local usa `http://127.0.0.1:8787` si falta. En nativo se requiere explícitamente. Reinicia Metro al cambiar variables.

`pnpm server` carga `.env.server` con Node 24. Sin clave arranca y responde un error claro al analizar. `GET /health` indica si están configurados el análisis de fotos (`configured`) y la elección de conjuntos (`outfitChoiceConfigured`), sin verificar credenciales. No se crea ningún modo simulado en el servidor normal.

### Transporte y límites

El servidor escucha solo en `127.0.0.1`. Admite Host local y los orígenes web `http://localhost:8081`, `http://127.0.0.1:8081` y los equivalentes en 8082. Estas comprobaciones no son autenticación de un SaaS. No lo publiques ni lo abras en la LAN como backend de producción.

Un teléfono físico usa su propio loopback: para pruebas necesita un reenvío local de puerto hacia la computadora. Por ejemplo, un dispositivo Android de desarrollo conectado por ADB puede usar `adb reverse tcp:8787 tcp:8787` y la URL explícita `http://127.0.0.1:8787`. La conexión nativa, restricciones HTTP y permisos aún deben verificarse en cada dispositivo. No se promete que Expo Go en cualquier teléfono pueda alcanzar este servidor directamente.

- JPEG, PNG o WebP, hasta 4 MiB; contenido y MIME deben coincidir. No se aceptan URLs remotas.
- El límite agregado de fotos web de 2 millones de caracteres sigue vigente y puede impedir guardar una foto más pequeña que el límite del análisis.
- Dos análisis simultáneos, seis por minuto y cincuenta por proceso del servidor; reiniciarlo reinicia esos contadores. Son topes de desarrollo, no cuotas por usuario.
- Diez segundos para recibir el cuerpo, veinte para el proveedor y treinta en el cliente. Sin reintentos automáticos al proveedor para evitar costo duplicado.
- Clave e imágenes no se escriben en logs. El proxy no persiste imágenes ni resultados. `store: false` desactiva almacenamiento de respuestas de OpenAI; no declara retención cero de todos los sistemas del proveedor.

## Estado de verificación

Consulta [evaluación](evaluacion.md) para pruebas exactas. A petición del usuario no se hizo una llamada real a OpenAI: los tests y el recorrido de confirmación usan una respuesta controlada. Quedan pendientes precisión con prendas reales, disponibilidad del modelo en la cuenta, latencia y costo efectivos. Open-Meteo sí tuvo consulta real.

Antes de un despliegue público se necesitan autenticación, límites por usuario, HTTPS, tratamiento de fotos documentado, monitoreo sin contenido sensible y presupuesto. El clóset manual y el recomendador local no dependen de esa futura operación.

## Elección de conjunto en Hoy

Agrega `OPENROUTER_API_KEY` a tu `.env.server` local. Si el archivo aún no existe, copia `.env.server.example`. `OPENROUTER_OUTFIT_MODEL` es opcional y usa [`anthropic/claude-sonnet-5.5`](https://openrouter.ai/anthropic/claude-sonnet-5.5) por defecto. Si solo configuras OpenAI, el proxy usa esa configuración previa para ambos flujos. Si configuras ambas claves, usa OpenRouter para conjuntos y OpenAI para fotos. Un fallo de OpenRouter vuelve al orden local.

1. Ejecuta `pnpm server`. El arranque debe indicar «Conjuntos: OpenRouter».
2. En el simulador iOS, configura `EXPO_PUBLIC_AI_API_URL=http://127.0.0.1:8787` en `.env` y reinicia Metro. Abre el build de desarrollo de iOS.
3. En **Hoy**, anota la primera propuesta y pulsa **Elegir con IA**. El botón aparece en desarrollo con al menos dos propuestas que cumplen los filtros del contexto. La IA puede elegir la primera opción.

`POST /api/outfit-choice` comparte el proxy, los orígenes permitidos y los límites del análisis de fotos. Acepta de dos a cinco conjuntos, con un tope de 16 KiB. OpenRouter recibe los atributos y el contexto necesarios para devolver un índice. El proxy exige [salida estructurada](https://openrouter.ai/docs/guides/features/structured-outputs), solicita [excluir proveedores que recopilan datos](https://openrouter.ai/docs/guides/routing/provider-selection) y comprueba el índice contra las opciones. La llamada usa esfuerzo bajo y un máximo de 512 tokens de salida. El adaptador se verificó con respuestas simuladas. La primera consulta real queda pendiente.

## Estilista

Usa la misma `OPENROUTER_API_KEY` de `.env.server`. `OPENROUTER_STYLIST_MODEL` es opcional y usa `anthropic/claude-opus-5.5` por defecto. Sin clave de OpenRouter el estilista queda desactivado aunque haya clave de OpenAI, y `POST /api/stylist` responde 503. Al arrancar, `pnpm server` indica «Estilista: OpenRouter» o «desactivado».

- **Qué se envía.** El texto del look, el idioma, la ocasión, la temperatura, la lluvia y hasta 80 prendas con categoría, nombre, colores, estilos, abrigo, lluvia, si encajan con la ocasión y, si existen, tipo, estampado y corte. Nunca fotos, URIs, identificadores, ciudad, historial ni la selfie de la colorimetría. El nombre lo escribe la persona y el modelo lo trata como dato.
- **Qué vuelve.** Un resumen de hasta 240 caracteres, hasta 8 prendas clave, hasta 3 looks con una nota de hasta 160 y hasta 3 piezas que faltan con una descripción de hasta 80. Todo por índice; textos sin saltos de línea.
- **Límites.** Mismos orígenes, Host local, concurrencia y cuotas que el análisis y la elección (las tres rutas comparten los contadores). Cuerpo de hasta 32 KiB, 45 s para el proveedor y 50 s en el cliente. El proxy valida entrada y salida y responde 502 si un índice sale de la lista o el proveedor falla. Salida estructurada estricta, `data_collection: 'deny'`, esfuerzo bajo y un máximo de 2 048 tokens de salida.
- **Códigos del cliente.** `configuration`, `invalid-input`, `not-configured` (503), `rate-limited` (429), `timeout` (50 s o 504), `aborted`, `network`, `response` (502 o salida inválida) y `server` (otros rechazos).

El adaptador y las rutas se verificaron con proveedores simulados en `tests/stylist.test.ts`. La primera consulta real, su latencia, costo y calidad quedan pendientes.

## Probador con cuenta

El probador puede generar la imagen con el [backend público](backend-publico.md) (`arma-tu-outfit-api`, ruta `POST /api/try-ons`). Comparte la sesión de Apple con el análisis remoto de prendas. Es la única función que envía una foto de la persona ([ADR-014](adr/0014-probador-con-foto-de-la-persona.md)). **¿Lo compro?** usa esta misma ruta, sesión y límites. Pide el [permiso una sola vez](adr/0014-probador-con-foto-de-la-persona.md#permiso-único-en-lo-compro) y envía hasta tres looks por ronda, que cuentan en el límite diario de la persona.

- **Configuración.** `EXPO_PUBLIC_API_URL`, `EXPO_PUBLIC_SUPABASE_URL` y `EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY` ([`.env.example`](../.env.example)). Con las tres y `https` (o `http` solo hacia `127.0.0.1` o `localhost`) existe la cuenta; si falta una, no hay cuenta y el probador simula en desarrollo y no aparece en TestFlight ni en la tienda ([`src/account/config.ts`](../src/account/config.ts)).
- **Ruta.** Al abrir la app se lee `GET /api/status`. Antes de cada POST se vuelve a consultar sin sesión ni fotos. Si cambian los destinatarios, el orden, los días de retención o el modo simulado, se bloquea ese envío. Cierra y vuelve a abrir el probador para revisar y confirmar la ruta nueva. Si la consulta falla, tampoco se envían fotos. El control del cliente no cubre un cambio en el servidor entre el GET y el POST. Solo cuenta un probador encendido que diga quién recibe las fotos y cuántos días las conserva; con eso se escribe la confirmación. La ruta se fija al abrir el probador, para que el aviso no cambie a mitad de un envío. Sin el inicio con Apple disponible (web, Android) se usa la simulación en desarrollo ([`src/ai/tryOnRemote.ts`](../src/ai/tryOnRemote.ts)).
- **Sesión.** «Continuar con Apple» aparece en la confirmación, antes de enviar, sin pedir nombre ni correo. La app firma un nonce, Supabase convierte el token de Apple en la sesión y la sesión vive en el llavero del dispositivo (`AFTER_FIRST_UNLOCK_THIS_DEVICE_ONLY`), fuera del documento v3. Se renueva solo con la app en primer plano. Iniciar sesión no envía nada: enviar sigue siendo otro toque ([`src/account/session.ts`](../src/account/session.ts)).
- **Qué se envía.** Por cada look pendiente, la imagen base y las fotos originales de sus prendas (hasta cuatro), reducidas en el teléfono a 1536 px por el lado mayor y recodificadas como JPEG sin metadatos ([`preparePhotoForUpload`](../src/storage/sessionPhotos.ts)). La confirmación muestra cada foto distinta una vez, incluido el fondo de las prendas. El plazo de conservación aparece junto al recuento de fotos. El aviso nombra los servicios de la ruta actual sin tener que tocarlo. Con varios outfits, el botón indica el número pendiente. La cola del probador procesa una petición completa por turno y prepara una imagen a la vez. Expo limita las dimensiones al decodificar y se liberan los recursos al terminar cada foto. Solo se reutiliza la base ya codificada. Una prenda repetida vuelve a prepararse en su turno. Cancelar impide que los turnos pendientes envíen fotos. El tiempo de espera de cada petición empieza después de preparar sus imágenes. El resultado elegido puede ser la base de una nueva prueba con su propia confirmación. Cabeceras: el token y `Idempotency-Key` con la clave de la operación. La copia de sesión se borra al cerrar. En el iPhone se puede conservar una copia privada de cada resultado válido.
- **Errores.** El código del API decide el mensaje y si la misma clave sirve para reintentar. `REQUEST_IN_PROGRESS` conserva la clave; `ALREADY_PROCESSED` (`lost`), `AI_TIMEOUT`, `TRY_ON_REJECTED` y los errores de foto piden una nueva. Perder la red, agotar los 150 s del cliente o cancelar conservan la clave. Una sesión vencida da `auth`.
- **Qué queda en el teléfono.** El clóset no tiene respaldo en la nube. Al continuar con una foto propia en móvil, se conserva una copia privada para el probador, fuera del documento. Se borra en **Ajustes → Tus datos** ([código](../src/storage/tryOnPhoto.ts)). En web no se conserva. Al cerrar se limpian los archivos temporales de la sesión. El plazo comunicado por los proveedores es independiente.
- **Pruebas recordadas**. **Recordar mis pruebas** está en **Mi estilo → Ajustes → Tus datos**. Empieza activada en el iPhone y respeta la última elección. Al confirmar con ella activa, el iPhone conserva hasta 20 resultados de la foto original y prendas del clóset en [archivos privados](../src/storage/tryOnLibrary.ts). La recuperación local comprueba las fotos y las categorías. No necesita otra operación de IA. Agregar prendas no inicia análisis ni envíos. [ADR-019](adr/0019-memoria-local-del-espejo.md) explica el borrado y los límites.
- **Cuenta en Ajustes.** Con sesión, Ajustes muestra **Cerrar sesión** y **Eliminar cuenta**. Eliminar llama a `DELETE /api/me`; si el API pide un inicio de sesión reciente, vuelve a mostrar la hoja de Apple y reintenta. El clóset no se toca.

Verificado con pruebas (`tests/try-on-remote.test.ts`, con `fetch` simulado): lectura de la ruta, cabeceras y cuerpo, una sola preparación por foto, mapa de errores, tiempo agotado, cancelación y eliminación de cuenta. Sin verificar: un inicio de sesión real con Apple y Supabase, la reducción de fotos en un iPhone, cualquier llamada real a `POST /api/try-ons` y la revocación del token de Apple al eliminar la cuenta, que el backend todavía no hace.

## Estadísticas opcionales de la beta

El perfil `testflight-photos` de [EAS](../eas.json) incluye el identificador **público** `EXPO_PUBLIC_TENUE_POSTHOG_TOKEN` del [proyecto Tenue](https://us.posthog.com/project/826598/activity/events). Nunca usar una clave personal o secreta. Sin esa variable, el cliente no ofrece la opción ni transmite eventos. El resto de los perfiles no la configura. El [adaptador](../src/analytics/posthog.ts) utiliza el endpoint de EE. UU. de [Capture v1](https://posthog.com/docs/api/capture-v1), sin solicitudes previas al consentimiento. El parámetro de versión y compilación procede de `expo-constants`.

Para QA web usar un identificador ficticio e interceptar la red. Verificar rechazo, consentimiento, recarga, revocación y ausencia de fotos, rutas, texto libre e identificadores de cuenta. En TestFlight verificar con la compilación instalada que la opción esté disponible y que aparezcan los eventos aceptados en el proyecto de Tenue. [Decisión y límites](adr/0017-estadisticas-beta.md) · [Eventos](beta-cinco-personas.md).
