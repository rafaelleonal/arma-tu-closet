# Probador con ropa propia

Propuesta del 4 de diciembre de 2026 para la primera beta externa en iPhone. Auditada el 5 de diciembre: los cambios están en [Auditoría](#auditoría-del-5122026) y el avance en [Estado](#estado-al-6122026).

**Decisión que queremos facilitar.** «Hoy llevo estos jeans. ¿Me pongo la chamarra verde o la de mezclilla?» La persona conserva una foto base, ve dos opciones sobre sí misma y decide qué ponerse. La comparación ilustra combinaciones de color y estilo. El ajuste físico, el largo real y la talla requieren probarse la prenda.

La [revisión de la confirmación](evidence/espejo-simple/index.html) posterior a la build 20 distingue la memoria local, que empieza activada si no hay una pausa guardada, del envío a servicios de IA, que siempre requiere una acción explícita.

Para la build 20, consultar el [flujo actual](diseno-personalizacion.md#el-probador-como-espejo), la [memoria opcional del iPhone](adr/0019-memoria-local-del-espejo.md) y las [capturas](evidence/tenue-20/index.html). Las secciones siguientes conservan la propuesta original.

## Visor de resultados y ejemplo local

En **Mi clóset → Ver ejemplo del probador** se puede probar el visor aun con el clóset vacío. Las tres fotos de ejemplo vienen en la app y nunca entran al clóset ni al servicio de generación. «Ver animación» recorre las vistas cada 1,6 segundos. Elegir una vista manualmente pausa el recorrido.

El mismo visor aparece al recibir resultados del probador. Abre en **Carrusel** y permite tocar una miniatura o deslizar la foto. **Espejo** oculta las miniaturas y permite deslizar en la zona del torso o usar las flechas. El selector conserva la foto elegida. El fundido dura 190 ms y se omite con Reducir movimiento. Los gestos recorren la foto original y las capas ya listas, sin pedir nuevas imágenes. El ejemplo está disponible independientemente de la ruta remota.

## Primera sesión y navegación

| Dónde | Interacción propuesta | Destino |
|---|---|---|
| Bienvenida, antes del paso 1 | Una comparativa precargada con persona sintética, marcada «Ejemplo». Acciones «Probar con mi ropa» y «Personalizar mi clóset». | La primera abre el probador con el clóset propio vacío. La segunda conserva los cuatro pasos actuales. El ejemplo se visualiza sin insertar prendas. |
| Hoy | Una tarjeta «Probador» encima de las sugerencias. Con dos chamarras elegibles muestra sus miniaturas. | Abre el mismo flujo. Quien terminó el onboarding antes encuentra la función aquí. |
| Mi clóset, encima de las prendas | Tarjeta «Probador» con Tenue frente al espejo cuando hay prendas y el probador está disponible. | Abre el flujo de foto, selección y comparación. |
| Mi clóset, detalle de una chamarra con foto | Acción «Ver cómo me queda» junto a «Combínala». | Abre con esa pieza seleccionada, directamente en la elección de foto personal. |
| Salida | Cerrar vuelve al punto de entrada. Al salir de la bienvenida se puede continuar la personalización o entrar al clóset propio por elección explícita. | Reanudar y volver a personalizar conservan progreso, fotos y prendas. |

Mantener las tres pestañas Hoy, Mi clóset y Mi estilo. La beta cubre chamarras y sobrecamisas fotografiadas. Usar las opciones de categoría y tipo existentes, comprobarlas durante diseño y permitir identificar manualmente la capa cuando falte el tipo. Una prenda recién fotografiada sirve para esta sesión sin completar el alta. Si el clóset está vacío, ofrecer «Fotografiar una chamarra». Si el usuario pide ideas, elegir entre prendas disponibles, con foto y sin colores excluidos. Usar el orden local de recomendaciones cuando haya conjuntos válidos. Si faltan piezas para un conjunto, se puede comparar igualmente una chamarra elegida a mano. El catálogo público y los cambios de outfit completo quedan para una iteración posterior.

## Diseño del recorrido

| Vista | Composición y acción principal | Estado que debe resolverse |
|---|---|---|
| Preparar | Foto vertical grande con cuerpo completo visible. Debajo, miniatura de chamarra seleccionada y carrusel de alternativas con nombre. «Elegir foto» permite cámara o fototeca. | Permiso denegado, foto faltante y prenda con solo ilustración. Dar alternativa para elegir otra foto. |
| Confirmar | Mostrar ambas miniaturas. Explicar que las dos fotos se enviarán a OpenRouter y al proveedor concreto, para qué y cuánto tiempo se conservan según la ruta verificada. «Enviar fotos y generar» o «Volver». | Cambiar proveedor exige actualizar la información antes del envío. Al preparar o cambiar una foto, el envío sigue pendiente. |
| Generar | Mantener visible la selección, indicar actividad y ofrecer «Cancelar». | Sin red, tiempo agotado, cuota agotada y resultado inválido tienen salida. Cancelar descarta una respuesta tardía; el proveedor podría haber cobrado una petición iniciada. |
| Comparar | Misma escala y encuadre. Botones «Original», «Verde» y «Mezclilla» según las opciones generadas. Indicar «Vista aproximada» y ofrecer «Probar otra». | En la vista individual, deslizar sobre la foto alterna las prendas listas. Mantener pulsado «Mantén para ver la original» muestra la foto base hasta soltar. Las miniaturas permiten elegir cada vista con un toque. «Combinar esta prenda» abre el compositor para la pieza del clóset elegida. Cada variante nueva parte de la foto original para evitar cambios acumulados. |

La imagen ocupa la mayor parte de la pantalla y los controles quedan al alcance del pulgar. Reutilizar los stickers para identificar las prendas, roles de tema, botones y hojas de la [guía visual](diseno-personalizacion.md). Preparar un prototipo navegable con fotos sintéticas. Revisar a 320 y 390 puntos, seis temas (en especial Medianoche), texto grande, VoiceOver, foco, selección anunciada y comparación sin gestos obligatorios. Al cerrar, descartar fotos temporales y resultados de la sesión. Un conjunto válido ya identificado puede usar las acciones existentes de guardar o registrar uso por separado. Una imagen de prueba por sí sola no crea un conjunto ni un uso.

## Comparación de modelos en OpenRouter

Comparar dos editores con las mismas dos referencias y resolución cercana a 1K. Primera instrucción propuesta: «Usa la primera foto como base. Viste a la persona con la chamarra de la segunda foto. Conserva rostro, proporciones, pose, fondo y el resto de la ropa. Respeta color, largo relativo, estampado, cierre y bolsillos visibles». El motor de la app propone las prendas. El editor solo representa la selección.

| Candidato | Qué probar |
|---|---|
| [Google Nano Banana 2.1](https://openrouter.ai/google/gemini-nano-banana-2.1) (`google/gemini-nano-banana-2.1`) | Primer candidato para edición con múltiples referencias. Medir fidelidad y espera a resolución de móvil. |
| OpenAI GPT Image 2.6 Sunburst (`openai/gpt-image-2.6-sunburst`) | Comparar detalles, en particular estampado, bolsillos y conservación de la persona. Es el candidato del plan original; la auditoría del 5/12 lo dio por inexistente por error ([corrección](#corrección-del-6122026)). |
| [OpenAI GPT-5.4 Image 2](https://openrouter.ai/openai/gpt-5.4-image-2) (`openai/gpt-5.4-image-2`) | Alternativa de OpenAI que entró con la auditoría. Probar solo si el presupuesto alcanza para un tercero. |
| [Claude Opus 5.5](https://openrouter.ai/anthropic/claude-opus-5.5) | Reservar para el estilista textual si se evalúa después. Para devolver la foto se requiere un editor con salida de imagen. |

**Experimento con US$10.** Reservar US$4 para la comparación y US$6 para la beta. Empezar con un par por modelo, consultar el cargo real antes de ampliar. Usar luego hasta seis casos emparejados (prenda clara, oscura, estampada, abierta, sobrepuesta y foto con fondo doméstico). En la evaluación técnica usar personas sintéticas. Para cada resultado registrar modelo y versión, resolución, segundos, cargo, reintentos y juicio ciego sobre persona, prenda y resto del outfit. Sin fotos en logs. Propuesta de corte inicial: al menos cinco de seis comparaciones aptas y ningún cambio importante de identidad o cuerpo en el conjunto aceptado. Elegir por costo por resultado útil y por espera observada. Si ambos fallan en la misma prenda, revisar las fotos de entrada antes de ampliar el presupuesto. Dos testers aportan evidencia cualitativa.

## Secuencia de desarrollo

| Entrega | Trabajo y dependencia | Cuándo está lista |
|---|---|---|
| 1. Prototipo y prueba de modelos | En paralelo, diseñar las cuatro vistas y comparar modelos con fixtures sintéticos. Comprobar soporte de dos referencias, precios reales y retención de OpenRouter y del proveedor específico. | Una persona entiende la comparación y elige una opción sin explicación. Hay muestras evaluadas, gasto medido y ruta de datos documentada. |
| 2. Flujo local simulado | En Expo + TypeScript, conectar bienvenida, Hoy y detalle desde HomeShell. Implementar selección y comparación con respuesta de prueba inyectada en desarrollo. Reutilizar cámara, fototeca y catálogos es/en. | Desde clóset vacío y existente se llega al resultado simulado. Cerrar, cambiar la foto, volver atrás o pulsar dos veces mantienen la selección y los datos coherentes. |
| 3. Servicio de beta | Revisar el estado real de arma-tu-outfit-api y reutilizar su identidad, cuotas e idempotencia. Proponer un endpoint autenticado POST /try-ons que recibe dos imágenes saneadas y una clave de operación. El servidor selecciona la ruta autorizada, guarda la clave de OpenRouter y devuelve imagen o error tipado. | Staging HTTPS accesible desde iPhone, cupo por tester, tope global, límites de tamaño y tiempo. Doble toque o reintento de la misma operación evita una segunda generación facturada. Contemplar respuesta perdida y limpieza de temporales. |
| 4. Integración y privacidad | Incorporar una capacidad específica de probador para que habilitar su endpoint no encienda otras funciones de IA. Antes de enviar fotos personales, aceptar un ADR de alcance, actualizar instrucciones del repo y política, y verificar consentimiento, eliminación de metadatos y retención de cada tercero. Mantener el flujo de colorimetría estrictamente local. | Prueba real en iPhone con permiso y ruta informada. Negar acceso o cancelar permite seguir usando el clóset. El proveedor solo recibe las dos imágenes tras confirmación. |
| 5. TestFlight y publicación | Probar build de distribución por dentro, armar grupo externo de dos personas y enviar a revisión beta. Para tienda, verificar entorno production, enlaces públicos de soporte y privacidad, declaraciones de datos, capturas reales y acceso del revisor al probador. | Tras una semana, revisar usos concretos, fidelidad, esperas y costo antes de decidir publicar, iterar o detener. |

En la entrega 2, los puntos de entrada actuales son [App](../App.tsx), [bienvenida y pasos](../src/components/Onboarding.tsx), [navegación](../src/screens/HomeShell.tsx) y [Hoy](../src/screens/TodayScreen.tsx). Alojar estado de sesión en un hook, vistas en componentes del probador y contrato de red en src/ai. Los archivos de la sesión quedan fuera del documento persistente v3. Usar archivos temporales privados y definir su eliminación incluso tras cierre inesperado. El permiso de cámara o fototeca es independiente del permiso de envío.

El [ADR de colorimetría](adr/0010-colorimetria-en-el-dispositivo.md) y las instrucciones actuales impiden enviar fotos personales a proveedores. El flujo propuesto necesita una decisión nueva y acotada al probador antes de habilitar ese envío. El [backend público](backend-publico.md) tiene un diseño separado del proxy local. Verificar qué está desplegado, cómo se autentican las testers y si aplica eliminación de cuenta antes de conectar el cliente. Ajustar bienvenida, almacenamiento y aviso público para distinguir ambos flujos de fotos.

**Pruebas de salida.** Ejecutar pnpm typecheck, lint, format:check y test según [CONTRIBUTING](../CONTRIBUTING.md). Separar resultados simulados, inferencia real, exportación, navegador y dispositivo. En iPhone probar primera instalación y actualización con datos previos, permiso denegado, modo avión, interrupción durante generación, dos prendas sobre la misma foto, alternancia sin nuevo cobro y borrado de sesión. Completar el recorrido con el backend de staging desde otra red.

**Distribución.** Usar el perfil testflight para la beta inicial y production para el candidato final. Con EAS CLI, ejecutar `eas build --platform ios --profile testflight` y después `eas submit --platform ios --id <build-id>`. En App Store Connect crear grupo externo, añadir ese build, completar notas y acceso de revisión, y enviar invitaciones tras la aprobación beta. Para publicación, probar internamente el binario production sin avisos provisionales y seleccionar ese mismo binario para revisión pública. [Perfiles](../eas.json) · [Expo](https://docs.expo.dev/submit/ios/) · [TestFlight](https://developer.apple.com/testflight/).

**Pregunta para las dos testers.** «La próxima vez que tengas que elegir qué ponerte, prueba dos prendas y cuéntame cuál elegiste. ¿Qué cambio de ropa te ahorraste? ¿Qué detalle te hizo confiar o desconfiar de la imagen?» Recoger también si volvieron en otra ocasión por iniciativa propia. Si solo lo usan como curiosidad o cambia la apariencia de la persona, iterar antes de publicar.

## Auditoría del 5/12/2026

Lo que se comprobó contra el código, el backend y el catálogo de OpenRouter, y qué cambia en el plan.

| Hallazgo | Evidencia | Qué cambia |
|---|---|---|
| ~~Uno de los dos modelos no existe.~~ Hallazgo equivocado, ver la [corrección](#corrección-del-6122026). | `openai/gpt-image-2.6-sunburst` no aparece entre los 472 modelos de `openrouter.ai/api/v1/models` (5/12/2026). Con salida de imagen de OpenAI hay `openai/gpt-5.4-image-2` y `openai/gpt-5-image`. Nano Banana 2.1 sí existe. | La tabla de candidatos ya usa `openai/gpt-5.4-image-2`. Ambos cobran la imagen de salida a US$30 por millón de tokens; el costo por imagen hay que medirlo, no estimarlo. |
| El backend prohíbe este endpoint. | Su AGENTS, regla 1: una foto de una persona nunca llega a la API ni a un proveedor. Regla 8: la IA solo devuelve contratos cerrados. | [ADR-014](adr/0014-probador-con-foto-de-la-persona.md) se aceptó el 6/12/2026. El cambio de ambas reglas del backend va con la entrega 3. |
| El backend no puede devolver una imagen. | El adaptador de OpenRouter fuerza `json_schema` y solo lee texto. Cada foto se limita a 1.5 MiB, la espera al proveedor son 20 s fijos y no hay `sharp` ni limpieza de metadatos. | La entrega 3 es más grande que «un endpoint»: salida de imagen, límites nuevos, espera configurable y saneado de las dos fotos. |
| La idempotencia existe, pero no recupera una respuesta perdida. | `Idempotency-Key` de 16 a 128 caracteres. Las respuestas derivadas de fotos no se guardan, así que un reintento tras perder la respuesta recibe 409 `ALREADY_PROCESSED`. | ADR-014 aceptada: el servidor no guarda imágenes, así que una respuesta perdida no se reentrega. La misma clave recibe ese 409 y obtener la imagen exige otra petición, que se cobra de nuevo. La app repite la clave tras cancelar, agotar el tiempo o perder la red; en la entrega 3 hay que definir qué hace al recibir el 409. |
| La app no tiene cómo autenticarse. | El backend solo acepta sesiones de Supabase no anónimas; la app no tiene inicio de sesión. | Es el trabajo oculto más grande. Para dos testers: sesiones anónimas de Supabase solo en staging, con cupo por sesión y tope global; o inicio de sesión con Apple, que arrastra eliminación de cuenta y revocación. |
| Nada está desplegado. | README del backend: sin despliegue, sin llamada real a OpenRouter y CI sin ejecutar. En este repositorio no hay `.env.server` ni clave. | La comparación de modelos no puede correr hasta tener una clave de OpenRouter con saldo. |
| Las fotos del clóset se rompen al reinstalar o actualizar. | `persistPhoto` guarda la ruta absoluta. En el simulador el documento apunta al contenedor `F2A858AE…` y el actual es `15DBA87D…`: el archivo existe, pero la prenda muestra el dibujo. | Corregido el 5/12/2026: el documento guarda `wardrobe/<archivo>` y resuelve la ruta al leer ([ADR-002](adr/0002-persistencia-local.md#referencia-de-las-fotos-corrección-del-5122026)). Falta comprobarlo con una actualización real por TestFlight. |
| Las fotos llevan ubicación. | El selector de iOS avisa «Ubicación incluida». La app no reduce ni recodifica: no tiene `expo-image-manipulator`. | En la entrega 4, reducir a 1536 px por lado y recodificar en el teléfono (dependencia nativa, build nueva), y volver a sanear en el servidor. |
| El ejemplo de la bienvenida no tiene de dónde salir todavía. | La comparativa con persona sintética es un resultado de la entrega 1. | Por ahora la bienvenida solo suma «Probar con mi ropa» como acción secundaria. El ejemplo y el cambio de orden de las acciones llegan con las muestras aceptadas. |
| Una build de TestFlight mostraría una simulación. | — | La capacidad propia del probador pasó de la entrega 4 a la 2: sin ruta verificada no hay ninguna entrada al probador fuera de desarrollo. |
| Faltaba un error para cuando el editor se niega. | Los editores rechazan o alteran algunas fotos de personas. | Código `rejected` con salida propia, además de sin red, tiempo agotado, cuota y resultado inválido. |
| La chamarra del clóset de ejemplo no se puede probar. | Es un recurso incluido en la app, no una foto propia. | Queda fuera de la beta: el probador es para ropa propia. |
| La tarjeta en Hoy ocupaba 80 puntos arriba del outfit. | En 320 × 568 las ideas quedaban bajo el pliegue. | Pasó bajo la acción principal; con el aviso de clóset de ejemplo todavía queda a medias sobre la barra de pestañas. |
| Publicar pide más de lo que dice la entrega 5. | No hay proyecto de EAS vinculado ni cuenta de tiendas ([plan de despliegue](deploy-plan.md)). Los textos de permisos de `app.json` hablan solo de prendas. | Antes de la build: cuenta de Apple, `eas init`, textos de cámara y fototeca que mencionen el probador. Con dos testers, un grupo interno evita la revisión beta. |

### Corrección del 6/12/2026

`openai/gpt-image-2.6-sunburst` sí existe. La auditoría buscó solo en `openrouter.ai/api/v1/models`, y los modelos de imagen tienen su propio catálogo, `openrouter.ai/api/v1/images/models`, con 67 modelos el 6/12/2026. Ahí están ese, `google/gemini-nano-banana-2.1` y `openai/gpt-5.4-image-2`; los tres admiten imágenes de referencia. Se generan con `POST /api/v1/images`, no con el chat. El catálogo no trae precios, así que el costo por imagen sigue sin medir. `data_collection: 'deny'` solo excluye el entrenamiento; para excluir la retención la ruta necesita además `zdr`.

## Rediseño «el espejo» (5/12/2026)

El primer flujo construido seguía las tablas de arriba y se rediseñó el mismo día. [Lienzo con el antes y la propuesta](https://claude.ai/artifact/DxvBm2M72wUKpEorS87Gne). Lo que cambia respecto a «Primera sesión y navegación» y «Diseño del recorrido»:

| Antes | Ahora |
|---|---|
| Tarjeta «Probador» encima de las sugerencias de Hoy. | Bajo la acción principal del día, con la pregunta por los colores de las dos chamarras («¿Café o verde?»). |
| Preparar: foto, lista de chamarras y dos botones en una pantalla. | Dos pantallas: «Tu foto», con guía de encuadre y una acción principal, y «Elige hasta dos», con la foto a pantalla completa. |
| Una chamarra por vuelta, cada una con su confirmación. | Hasta dos elegidas de entrada y una sola confirmación, que solo envía las que aún no tienen imagen. |
| Confirmar y generar a pantalla completa. | Una hoja sobre la propia foto; durante la espera la foto sigue ahí y cada prenda avisa cuando está lista. |
| Comparar con botones «Original», «Verde» y «Mezclilla». | Fichas de «Mi foto» y de cada chamarra, «Lado a lado» opcional y cierre con «Me pongo esta», que abre Combínala. |
| Prendas como stickers. | Dentro del probador, fichas de producto rectas; el resto de la app conserva los stickers. |

Queda fuera, por ahora, el ejemplo de la bienvenida con una persona elegible: necesita personas sintéticas o fotos con cesión de imagen. Las fotos de Unsplash usadas en el lienzo sirven para la maqueta, no para la app.

## Primera generación real · 16/12/2026

En desarrollo y en el perfil de TestFlight, abre **Mi clóset → Ver ejemplo con IA**. Para entrar directamente en web, ejecuta `pnpm exec expo start --localhost --port 8098` y abre [el visor local](http://localhost:8098/?probador). Compara la [foto sintética](../assets/demo/tenue-try-on-original.jpg) con el [resultado](../assets/demo/tenue-try-on-result.jpg). El visor usa las imágenes ya generadas, sin leer el clóset ni hacer otra petición al proveedor.

Se envió un recorte de una maqueta sintética de Tenue y la [chamarra de mezclilla de ejemplo](../assets/demo/README.md). OpenRouter respondió con HTTP 200 en 19,394 s. El recorrido completo tomó 19,590 s y costó 0,0464175 USD por una generación de `google/gemini-nano-banana-3` a 1K. La solicitud fijó `google-vertex/global`, sin alternativas, con `data_collection: deny` y `zdr: true`. Se conservaron la pose, el fondo y el cuello café. Cambiaron los puños. Las líneas blancas laterales ya estaban en la maqueta original.

La prueba usó el cliente, el servicio y el adaptador reales. Se simularon el transporte entre app y API, la identidad, la cuota y la base de datos. Esta muestra no valida el uso de fotos personales. Siguen pendientes la revisión de retención del proveedor final y las pruebas de acceso, envío y cancelación en iPhone con Apple, Supabase y la API de staging.

## Looks, foto guardada y espera · 17/12/2026

- **Inicio.** Si la persona ya conservó su foto, el probador abre con ella en el espejo y ofrece **Tenue te arma un outfit**, **Yo elijo mis prendas** y **Cambiar mi foto** ([PhotoStage.tsx](../src/components/try-on/PhotoStage.tsx)). La foto se guarda al seguir con ella y se borra en Ajustes ([tryOnPhoto.ts](../src/storage/tryOnPhoto.ts)).
- **Tenue te arma un outfit.** Toma las ideas del día y arma hasta tres looks con las prendas que tienen foto; una idea cuenta si su base sigue completa ([looks.ts](../src/components/try-on/looks.ts)). La elección es por reglas; la IA solo genera la imagen.
- **Yo elijo mis prendas.** Look por look, como en Armar outfit: arriba, abajo, calzado y capa; un vestido ocupa también la parte de abajo ([PickStage.tsx](../src/components/try-on/PickStage.tsx)).
- **Un look, una imagen.** La API recibe hasta cuatro prendas en `garmentImageDataUrls` y las viste juntas. Prueba real con la persona sintética y camisa, jeans y zapatos de ejemplo: 24 s y 0.054 USD, las tres aplicadas.
- **Espera.** Tenue, con el fantasma del ícono en el color del tema, flota mientras la ropa gira a su alrededor; los mensajes cambian cada 3 s y con Reducir movimiento todo se queda quieto ([WaitingStage.tsx](../src/components/try-on/WaitingStage.tsx)).

Revisado en el navegador con la simulación de desarrollo. Sin verificar en iPhone: la foto guardada (no existe en web), la animación nativa y una generación real de un look desde la app.

## Integración del 12/12/2026

El servicio ya está en `main` de `arma-tu-outfit-api` (commit `7d06387`). La app [revalida la ruta](integraciones.md#probador-con-cuenta) por prenda, limita cada entrada a 3 MiB y rechaza resultados que contradigan el modo confirmado. EAS ya está vinculado. El estado del 6 de diciembre queda como antecedente.

Con ambos repositorios en carpetas hermanas, ejecuta `pnpm build` en el backend y luego `pnpm exec node --import tsx --test scripts/check-try-on.mjs` desde la app. La [prueba local](../scripts/check-try-on.mjs) usa el cliente móvil, el contrato, el servicio, el saneado y el adaptador compilados del backend. Comprueba el orden de las referencias, la eliminación de EXIF, la política del proveedor, el registro del costo simulado y la respuesta JPEG. Sustituye HTTP, identidad, base de datos y respuesta externa. Solo usa imágenes sintéticas en memoria.

Por verificar antes de habilitar la beta con fotos propias quedan el proveedor y su retención, costo y fidelidad con referencias sintéticas, el acceso a staging con Apple y Supabase y la prueba de envío y cancelación en iPhone.

## Estado al 6/12/2026

El titular aceptó [ADR-014](adr/0014-probador-con-foto-de-la-persona.md) el 6/12/2026. Eso quita el bloqueo de reglas; no enciende nada: sigue sin haber ruta verificada, clave de OpenRouter ni endpoint.

| Entrega | Estado |
|---|---|
| 1. Prototipo y prueba de modelos | Las vistas existen como código navegable y como lienzo con fotografía real. La comparación de modelos no se ha corrido: falta una clave de OpenRouter y la autorización para gastar. |
| 2. Flujo local simulado | Hecha, con el rediseño «el espejo». Bienvenida, Hoy y el detalle de la prenda abren el probador; la simulación responde con la propia foto y lo dice. [Evidencia](evaluacion.md#5122026--probador-con-ropa-propia-flujo-simulado). |
| 3. Servicio de beta | `POST /api/try-ons` construido en la rama local `claude/probador-try-ons-087882` del backend (commit `b682d9f`), sin fusionar ni subir, con las reglas 1 y 8 cambiadas. Probado solo con proveedor simulado: lint, build, 364 pruebas unitarias, 49 de integración y 75 e2e. Falta decidir cómo se autentican las testers, una llamada real y el despliegue. |
| 4. Integración y privacidad | ADR-014 aceptada y regla 3 de AGENTS actualizada. El titular eligió el inicio con Apple para las testers (6/12/2026). En la app: cuenta opcional con Apple y Supabase, cliente de `POST /api/try-ons`, reducción a 1536 px y recodificación en el teléfono, cuenta en Ajustes y avisos de bienvenida y Ajustes que cambian cuando la ruta envía fotos ([detalle](integraciones.md#probador-con-cuenta)). Falta: proyecto de Supabase con Apple, la capacidad de Sign in with Apple en Apple Developer, la revocación del token al eliminar la cuenta y los textos de permisos de `app.json`. |
| 5. TestFlight y publicación | Sin empezar. Las rutas de fotos ya están corregidas; depende de la cuenta de Apple y del proyecto de EAS. |

### Prueba personal en Mac (16/12/2026)

Con la API hermana compilada y su clave en el entorno local del backend, ejecutar `pnpm exec node --import tsx scripts/local-fitting.mjs` y abrir http://127.0.0.1:8097/ en la misma Mac. Para elegir otro puerto, agregar su número al final del comando. En el navegador integrado, verificar visualmente que se ven los dos selectores de fotos. Sesión de una hora, tres intentos como máximo. Es una herramienta de desarrollo separada de TestFlight. No exponer mediante túnel. La prueba sin red está en `scripts/check-try-on.mjs`.

Revisar las dos vistas previas y confirmar cada envío. Solo una persona adulta con su propia foto y una chamarra. El navegador prepara JPEG en memoria, el adaptador de la API elimina metadatos y solicita una imagen 1K a OpenRouter con Google Vertex global fijado, sin fallback. El aviso contempla hasta 90 días para solicitudes marcadas por seguridad según [OpenRouter](https://openrouter.ai/docs/guides/features/zdr) y [Google](https://docs.cloud.google.com/gemini/platform/models/safety/abuse-monitoring). Cerrar o reiniciar descarta la vista local, sin cancelar envíos ya realizados. No guardar fotos en el repositorio.
