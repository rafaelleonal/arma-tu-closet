# Arquitectura y recorrido de aprendizaje

Actualizado: 22 de diciembre de 2026. Prototipo local para aprender móvil y evaluar la experiencia; no es todavía un SaaS publicado. Los motivos, alternativas y condiciones de revisión de las decisiones estructurales están en los [ADRs](adr/README.md); las fases posibles están en [ROADMAP](../ROADMAP.md).

## React Native con Expo

La cámara/galería, las preferencias, un catálogo personal y recomendaciones locales caben en React Native con Expo. React Native recomienda un framework como Expo para proyectos nuevos, y Expo permite incorporar módulos nativos cuando aparezca una necesidad concreta. No hay un requisito actual que justifique dos aplicaciones independientes en Swift y Kotlin.

Fuentes verificadas: [React Native: comenzar un proyecto](https://reactnative.dev/docs/environment-setup), [Expo: flujo de desarrollo](https://docs.expo.dev/workflow/overview/), [Expo: development builds](https://docs.expo.dev/develop/development-builds/faq/).

Expo Go permite empezar a probar; una development build permite controlar el binario y sus dependencias nativas. Un bundle o una vista web no demuestra que cámara, permisos, teclado y archivos funcionen en un teléfono. Esas pruebas se registran por separado.

## Límites del diseño

- **Dominio:** tipos serializables y reglas puras en `src/domain`. Recibe prendas y contexto explícito; devuelve conjuntos, motivos y advertencias. No consulta red, UI ni almacenamiento.
- **Aplicación:** las pantallas permiten cambiar el contexto, agregar prendas, elegir combinaciones y confirmar uso. Guardar un conjunto no cuenta como haberlo usado. `App.tsx` solo elige entre carga, onboarding y pestañas; cada pestaña vive en `src/screens/`, y la carga, el guardado y las sugerencias en `src/hooks/`. Las pantallas reciben el documento y una función `update`; no hay estado global. ESLint comprueba estos límites y el tamaño de cada pieza ([ADR-007](adr/0007-estructura-del-front-y-reglas-de-lint.md)).
- **Idiomas:** el texto visible está en los catálogos de `src/i18n/` (español e inglés). El dominio y los adaptadores devuelven identificadores y códigos de error; la interfaz los dice en el idioma activo, que sigue al dispositivo salvo que la persona elija uno en Ajustes ([ADR-012](adr/0012-idiomas-con-catalogos-tipados.md)).
- **Persistencia:** almacenamiento local con carga inicial antes de escribir. Una instalación nueva empieza sin prendas. Los datos de ejemplo se incorporan solo al elegir la demo; no deben reemplazar un clóset existente o vacío.
- **Fotos:** se seleccionan con permisos del sistema. Las referencias temporales del selector requieren persistencia adecuada a la plataforma. En móvil el documento guarda `wardrobe/<archivo>` y la ruta completa se resuelve al leer, porque la carpeta de la app cambia de dirección al reinstalar o actualizar ([ADR-002](adr/0002-persistencia-local.md#referencia-de-las-fotos-corrección-del-5122026)). La acción explícita Analizar foto puede enviar fotos de prendas al servidor local y a OpenAI o, en builds con cuenta y la capacidad habilitada, a la API de la app, OpenRouter y Anthropic, según el aviso visible ([análisis remoto](integraciones.md#con-la-api-de-la-app-17122026)), para proponer atributos corregibles. La persona revisa antes de aplicar y guarda por separado.
- **Contexto:** temperatura y lluvia manuales o contexto derivado de Open-Meteo para la ciudad seleccionada. La caché caduca a las tres horas y el respaldo manual se conserva. Una estación del año no sustituye la temperatura real.

La disponibilidad y los colores excluidos son restricciones. Clima, ocasión y rotación ayudan a ordenar las opciones; cuando el clóset no alcanza, se debe explicar la limitación. La rotación es flexible para que un clóset pequeño pueda seguir siendo útil.

## Mis tallas en desarrollo

La [hoja privada](../src/components/fit-notes/FitEntry.tsx) consume un almacén local independiente del documento del clóset. El adaptador del lector usa Vision en iOS Debug y en la beta `testflight-shop`. Las ideas de compra tienen otro almacén con sus fotos ([ADR-023](adr/0023-ideas-de-compra-guardadas.md)). El dominio interpreta texto sin red y la persona confirma cada referencia. La app no infiere medidas ni cambia los conjuntos sugeridos. Ver [ADR-021](adr/0021-referencias-de-talla.md).

## Servicios opcionales

`src/weather` valida las respuestas y deriva el contexto sin modificar los valores manuales. La UI refresca al recuperar actividad y controla peticiones en curso. `useStylist` (`src/hooks/`) envía la consulta del estilista solo al pedirla, la cancela al cerrar la hoja y descarta una respuesta cuyo clóset, contexto, look o prenda fija ya cambiaron; la hoja vuelve a resolver los índices con las prendas actuales. `src/ai` comparte un contrato estricto con `server`: el proxy llama al proveedor y devuelve atributos corregibles. No almacena fotos ni crea prendas. Véase [configuración y límites](integraciones.md).

`src/account` es la cuenta opcional: solo existe si la build tiene backend, la piden el probador y el análisis remoto de prendas para enviar fotos y su sesión vive en el llavero, nunca en el documento local. Inicia con Apple y Supabase emite la sesión que verifica el API ([probador con cuenta](integraciones.md#probador-con-cuenta)).

El esquema v3 agrega `weather` con migración desde v1/v2 en la misma clave; conserva el inventario, fotos, guardados y preferencias. Desde el 10/12/2026 acepta dos campos opcionales: `lifestyle` (la rutina) y `plan` (el plan de un día local). Al leer un documento sin rutina se deriva de su ocasión ([ADR-016](adr/0016-rutina-y-plan-del-dia.md)).

## Personalización local

El esquema v2 añadió `profile`, `appearance` y progreso de `onboarding`. `parseLocalData` migra v1 conservando todos sus campos, incluida la finalización del alta; utiliza la misma clave `@arma-tu-outfit/v1`. Versiones desconocidas o documentos inválidos producen un error recuperable, sin reemplazar el clóset.

`ThemeProvider` aplica roles de color compartidos en pantallas, hojas, campos y controles. Las paletas están separadas de los colores reales de las prendas. La preferencia visual nunca llega al motor de recomendaciones. Los estilos del perfil sí llegan como contexto y se comparan solo con etiquetas explícitas de las prendas; no se deducen desde fotos ni género.

El onboarding persiste decisiones y paso al avanzar. Desde el 9/12/2026 tiene cinco pasos (0 a 4); un paso guardado por una versión de cuatro sigue siendo válido y solo reanuda en otro punto del nuevo orden. En una instalación existente, volver a personalizar aplica cambios al momento y conserva el inventario; la elección demo/propio solo existe al completar el alta inicial.

## Orden para aprender y evolucionar

1. **Recorrer el prototipo en el teléfono:** componentes de React Native, áreas seguras, teclado, permisos y diferencias entre plataformas. Identificar un problema de uso real antes de añadir pantallas.
2. **Comprender el estado:** seguir una prenda desde el formulario hasta el almacenamiento y el recomendador; cambiar una regla y comprobar su efecto con pruebas del dominio.
3. **Probar ropa propia:** cargar pocas prendas, elegir un conjunto, cambiar una pieza y confirmar su uso. Revisar si las sugerencias siguientes tienen sentido.
4. **Mejorar confiabilidad local:** recuperación y respaldo, edición, errores de almacenamiento, archivos de fotos y accesibilidad en dispositivos reales.
5. **Agregar un servicio externo cuando aporte valor:** pronóstico con ciudad opcional, hora de actualización, caché y alternativa manual. El aprendizaje aquí incluye fallos de red y estados de carga.
6. **Explorar SaaS después de observar uso:** respaldo y sincronización si hacen falta, almacenamiento privado, costos por usuario, observabilidad y distribución. La suscripción es una hipótesis comercial, no una consecuencia automática de crear la app.
7. **Explorar visión y referencias:** extracción de atributos con confirmación de la persona, métricas de error y costos. Las sugerencias deben seguir apuntando a prendas reales; las compras requieren distinguir claramente inventario propio y catálogo externo.

## Decisiones que se posponen

Open-Meteo y un proxy local de OpenAI se incorporan en [ADR-004](adr/0004-servicios-externos-opcionales.md). La cuenta opcional ya está integrada en el cliente para el probador y el análisis remoto de prendas; su disponibilidad depende de la configuración de la build y de las capacidades del backend. El respaldo y la sincronización del clóset, los pagos y la afiliación siguen pendientes. Esta descripción del cliente no verifica el estado de un despliegue público. La lógica de recomendaciones queda separada para poder usarla en un servicio futuro y comparar reglas con otros métodos sin reescribir la interfaz.

El prototipo usa una sola colección local; no ofrece sincronización ni garantía de respaldo. Los avisos de privacidad deben distinguir este almacenamiento local de los envíos explícitos a servicios de IA y de las estadísticas opcionales de la beta.

## Evolución planificada

La [propuesta de cuentas y datos](cuentas-y-datos.md) describe acceso opcional, SQLite, migración, propiedad y sincronización. El [plan de distribución](deploy-plan.md) define alojamiento, entornos y tiendas. Son planes de evolución: el acceso opcional para la IA ya está integrado en el cliente, pero SQLite, el respaldo y la sincronización del clóset siguen pendientes. La colección del clóset permanece local; esto no implica que toda la app funcione sin servicios remotos.

`FeedbackProvider` comparte la preferencia del sistema para reducir movimiento y la preferencia opcional `appearance.hapticsEnabled`. Esta extensión compatible de v3 acepta documentos anteriores sin modificar sus valores; omitirla equivale a vibración activada en móvil. Un valor distinto de booleano se rechaza. Los avisos de éxito y haptics se emiten después de escritura confirmada.
