# Instrucciones para agentes

## Alcance y contexto

Estas instrucciones aplican a todo el repositorio. La petición actual del usuario determina el alcance del trabajo. El proyecto es un prototipo Expo para aprender móvil y explorar la utilidad de un clóset personal; no hay un SaaS publicado.

Para decisiones de producto, diseño o marca, consulta la [visión de Tenue](docs/vision.md). Distingue la promesa actual de las posibilidades futuras. La visión orienta las decisiones y no amplía el alcance de la petición.

Antes de cambiar código, lee [README.md](README.md), el documento del área afectada y los [ADRs vigentes](docs/adr/README.md). Consulta [ROADMAP.md](ROADMAP.md) para situar el cambio: sus fases son propuestas, no autorización para implementarlas todas. Usa [docs/evaluacion.md](docs/evaluacion.md) como evidencia fechada y verifica el estado mutable en código.

## Forma de trabajar

- Comunica en español. Conserva identificadores de código en inglés. El texto visible va en los catálogos de `src/i18n/`: `es.ts` es la fuente y `en.ts` lo repite en inglés ([ADR-012](docs/adr/0012-idiomas-con-catalogos-tipados.md)).
- Haz cambios concretos dentro de la petición, revisa el resultado y completa las comprobaciones relevantes. No añadas backend, proveedores, telemetría o dependencias por anticipación.
- Respeta cambios existentes y datos locales. No reinicies el clóset ni borres fotos para resolver un error de carga o de QA.
- Usa `pnpm` y conserva `pnpm-lock.yaml`. No edites `node_modules/`, `.expo/` ni `dist/` como fuentes.
- Al incorporar una dependencia nativa, comprueba su compatibilidad con el SDK instalado. Prefiere las capacidades de Expo que ya están disponibles.
- Si el usuario solicita varios agentes, prioriza GPT-6.1 Sol salvo otra indicación. Delimita archivos o responsabilidades para evitar escrituras simultáneas; el agente principal revisa e integra las entregas. No presentes la finalización de un agente como verificación independiente.

## Memoria de trabajo de Tenue

Preferencia de Rafael para funcionalidades grandes, cambios de experiencia y rediseños. Antes de construir, consultar el [contrato de revisión de diseño](docs/design-review.md) y acordar el problema del cliente, las entradas, la decisión final y el límite de la fase. Mantener una interfaz mínima y reconocible de Tenue. Conservar la última versión aprobada y distinguir cualquier ajuste posterior.

- Hacer que Tenue le ahorre trabajo a la persona en toda la app y en los procesos del sistema. Mostrar el primer resultado útil con los datos disponibles. Si falta un dato imprescindible, pedir solo ese dato y conservar lo demás. Una propuesta local reversible se puede corregir desde el resultado. Conservar las decisiones explícitas para guardar, enviar fotos o cambiar datos. Comparar acciones hasta el resultado, correcciones y recuperación con la versión anterior según el [contrato de revisión](docs/design-review.md).
- Desde la primera implementación, recorrer la situación anterior a abrir Tenue. Para cada dato solicitado comprobar de dónde lo obtiene la persona, para qué lo necesita ahora y si Tenue ya lo tiene o puede reutilizarlo con permiso. Evitar copiar, transcribir o repetir tareas por conveniencia técnica. Probar qué pasa si falta el dato y mantener la tarea principal disponible siempre que sea posible. Una prueba con información preparada debe declarar el origen y cubrir también el caso incompleto.
- Separar criterio de producto, revisión independiente de UX, arte y referencias, copy y calidad técnica. En trabajo multiagente, asignar los roles de [equipo](docs/marketplace/equipo.md). El responsable principal recorre personalmente la versión integrada desde la necesidad original, reproduce fallos y revisa jerarquía, acciones, mensajes, cancelación y salida.
- Para un recorrido nuevo, entregar la maqueta interactiva y un solo MP4 compacto con Remotion, generado desde el código de esa versión. Identificar qué es simulación y qué datos ya estaban cargados. Reutilizar cachés, limpiar solo temporales propios y no versionar renders. Si un visor falla, cambiar la vía de entrega y explicar qué se pudo abrir de verdad.
- Aplicar la [definición de terminado](docs/definition-of-done.md). El visto bueno al diseño no acredita funcionamiento, integración nativa, publicación ni permiso para seguir a otra fase. Dejar los riesgos visibles y esperar la decisión de dirección antes de avanzar.

## Límites de arquitectura

| Área | Responsabilidad |
|---|---|
| `src/domain/` | Funciones puras, tipos serializables y contexto explícito. Sin React, red, permisos, almacenamiento ni reloj interno para puntuar. |
| `src/storage/` | Validación, migración, escritura y persistencia de fotos por plataforma. |
| `App.tsx` | Proveedores y elección entre carga, onboarding y pestañas. |
| `src/screens/` | Una pantalla por pestaña, las hojas que abren y las acciones sobre el documento local. |
| `src/hooks/` | Carga, guardado con avisos y sugerencias del día. |
| `src/components/` | Piezas de interfaz reutilizables; las que tienen varias partes usan una carpeta propia. Evita duplicar reglas de dominio. |
| `src/weather/` y `src/ai/` | Adaptadores de red y validación. La IA solo devuelve propuestas; no guarda prendas. |
| `src/account/` | Cuenta opcional con Apple y Supabase para el probador y el análisis remoto de prendas, cuando sus capacidades están habilitadas. La sesión va en el llavero; nunca entra al documento. |
| `server/` | Clave y llamada al proveedor; límites de origen, tamaño, tiempo y uso. Solo loopback en este prototipo. |
| `src/theme/` | Roles de color de la interfaz. No decide preferencias de vestuario. |
| `src/i18n/` | Catálogos de texto por idioma y el idioma activo. El dominio y los adaptadores devuelven códigos; no importan esta carpeta. |
| `assets/garments/` | Ilustraciones incluidas en la app y registro de su generación. |
| `assets/demo/` | Fotos recortadas del clóset de ejemplo, con autor, enlace y licencia de cada una. |

`pnpm lint` hace cumplir estos límites ([ADR-007](docs/adr/0007-estructura-del-front-y-reglas-de-lint.md)): los imports entre capas y, en el front, 300 líneas por archivo, 200 por función y complejidad 15. Si una pieza no cabe, divídela por responsabilidad en lugar de desactivar la regla; un `eslint-disable` lleva un comentario con el motivo. No crees una nueva arquitectura completa para una corrección puntual.

## Reglas que se deben conservar

1. Las sugerencias y los intercambios solo utilizan prendas actuales, disponibles y sin ningún color excluido. Un color preferido no anula una exclusión. El compositor manual permite elegir prendas disponibles por decisión explícita de la persona.
2. La base válida es arriba + abajo, o prenda completa. El calzado es opcional: si hay, se incluye ([ADR-015](docs/adr/0015-calzado-opcional.md)). Puede añadir una capa y un accesorio. No inventes piezas para completar un clóset insuficiente.
3. La rotación, ocasión, abrigo y afinidad de estilo son señales flexibles. La escasez puede producir repeticiones o advertencias. No infieras género ni atributos no visibles de una foto. La IA puede proponer nombre, categoría y colores de una prenda con confirmación explícita. Una foto de la persona no se envía a un proveedor, con una sola excepción: el probador, tras confirmar cada envío y solo por una ruta verificada ([ADR-014](docs/adr/0014-probador-con-foto-de-la-persona.md)). En ¿Lo compro? ese permiso se da una sola vez, se vuelve a pedir si cambian los destinatarios o el plazo y se retira en Ajustes. Mientras esa ruta no exista, el probador simula y no envía nada. La colorimetría ocurre en el dispositivo y decide la persona ([ADR-010](docs/adr/0010-colorimetria-en-el-dispositivo.md)). El tono resultante sugiere colores que la persona acepta; no puntúa ni excluye prendas.
4. La afinidad de estilo usa etiquetas explícitas. Los temas visuales no cambian la puntuación. Ocultar explicaciones no oculta advertencias necesarias.
5. Guardar un conjunto no registra uso. El uso se confirma con el clóset actual; la UI evita duplicarlo para el mismo conjunto en el mismo día local. El dominio recibe la fecha, y la ventana de rotación usa días transcurridos de 24 horas.
6. Los datos de ejemplo requieren una elección explícita. Un clóset propio vacío sigue vacío. Volver a personalizar conserva prendas, fotos, guardados e historial.
7. Clima manual debe identificarse como manual. No presentes reglas como IA ni una ilustración genérica como foto o reconstrucción de una prenda.

## Persistencia y fotos

- La versión del documento es `3`; la clave sigue siendo `@arma-tu-outfit/v1`. No cambies la clave para introducir un nuevo esquema.
- Añade una migración validada si cambia el formato. Comprueba preservación de identificadores, fotos, preferencias, disponibilidad, guardados e historial, incluyendo un clóset vacío.
- Los datos inválidos o de versión desconocida deben producir un error recuperable, sin sustituirlos por valores iniciales.
- Respeta la carga inicial, la cola de escrituras y los avisos de éxito posteriores al guardado. Un error de escritura no debe presentarse como éxito.
- El límite web se comprueba sobre el documento completo. No elimines esa protección para acomodar una imagen de prueba.
- Las fotos de usuario no reciben el tintado de las ilustraciones. Solo la acción explícita Analizar foto puede enviar fotos de prendas al servidor local y a OpenAI, o, en builds con cuenta y la capacidad habilitada, a la API de la app, OpenRouter y Anthropic según el aviso visible ([integraciones](docs/integraciones.md#análisis-de-una-foto)); seleccionar una foto no autoriza un envío automático. La selfie de la colorimetría no se guarda ni sale del dispositivo. En el probador, la foto de la persona y la de cada prenda elegida solo salen al confirmar ese envío o, en ¿Lo compro?, al elegir una prenda con el permiso ya dado; las fotos de la sesión viven en la caché privada, fuera del documento, y se borran al cerrar. En los documentos privados de la app, también fuera del documento, se conservan tres cosas que se borran en Ajustes: las fotos de las ideas de compra que la persona guarda y sus vistas puestas, en la beta de compra ([ADR-023](docs/adr/0023-ideas-de-compra-guardadas.md)); la foto propia para el probador, si la persona decide guardarla ([ADR-014](docs/adr/0014-probador-con-foto-de-la-persona.md)), y en iPhone hasta 20 resultados reales, con **Recordar mis pruebas** activado de inicio ([ADR-019](docs/adr/0019-memoria-local-del-espejo.md)). Utiliza imágenes sintéticas o de ejemplo para QA y evita incluir fotos personales en evidencia, registros o commits.

## Interfaz y contenido

- Texto breve, cálido y natural, en la voz de Tenue, el fantasma, según [la guía de tono](docs/diseno-personalizacion.md#tono-de-la-app). Sin modismos fuertes, adjetivos promocionales ni descripciones que solo repitan el título. Permisos, privacidad, tono de piel y errores que afecten datos se escriben claros y sin personaje. No uses palabras con género para hablarle a la persona.
- Personalización con roles compartidos, siguiendo [la guía de diseño](docs/diseno-personalizacion.md). Revisa todos los temas cuando cambies colores; verifica Medianoche de forma visual.
- Mantén etiquetas accesibles, estados seleccionados, áreas táctiles y controles utilizables en pantallas estrechas. Una prueba de contraste no sustituye la revisión de foco, teclado y lector de pantalla.
- Sigue [la familia de ilustraciones](assets/garments/README.md): una tinta, fondo transparente, trazos redondos y caras pequeñas. Usa archivos locales y registra los prompts de nuevos recursos. Los colores de la prenda se muestran aparte. Las prendas van como stickers: la foto recortada o, sin foto, el dibujo sin carita de `assets/garments/stickers/`. Las prendas no hablan: quien guía es Tenue ([src/components/Tenue.tsx](src/components/Tenue.tsx)), que toma el acento del tema. Los dibujos con carita (`stickers/crew/`) solo quedan en el probador. Ambos juegos se regeneran con su script.

## Comprobaciones y entrega

Sigue la matriz de [CONTRIBUTING.md](CONTRIBUTING.md). Ejecuta `pnpm qa:docs` si cambian las guías, `pnpm qa:review` para la maqueta aprobada y `pnpm qa:video` para su evidencia. Para la integración de tienda ejecuta `pnpm qa:app` y `pnpm qa:release`. Al entregar vídeo de esa integración usa `pnpm qa:video:app` para mostrar el componente de la app. Para Mis tallas ejecuta `pnpm qa:fit` y `pnpm qa:release`. Usa `pnpm qa:video:fit` para su evidencia. Verifica la lectura de etiquetas en un iPhone antes de presentarla como validada ([ADR-021](docs/adr/0021-referencias-de-talla.md)). Explica fallos o pasos pendientes, sin sustituir la verificación humana por controles automáticos. Para cambios de lógica o almacenamiento, prueba invariantes y regresiones; no añadas tests que solo repitan el texto de la implementación. Para UI, inspecciona el resultado real además del análisis estático. En un cambio documental, comprueba rutas, enlaces y correspondencia con código; no hace falta reconstruir la app.

Reporta qué cambió, por qué, qué comandos o recorridos se ejecutaron y qué quedó sin verificar. Distingue siempre tests, exportación, navegador y dispositivo nativo. No declares probado iOS o Android solo porque se exportó un bundle.

Actualiza la documentación afectada en la misma entrega. Registra un ADR solo cuando cambien límites estructurales, persistencia, contratos centrales o dependencias difíciles de revertir. Ajustes de copy, paletas, componentes y reglas puntuales pertenecen a sus guías o a la descripción del cambio.

## Integraciones

- Conserva el clima manual al usar Open-Meteo; no sobrescribas sus valores con la caché. Descarta resultados de otra ciudad o de peticiones canceladas. Datos caducados deben mostrar su respaldo manual.
- No incluyas secretos en Expo, logs, fixtures ni capturas. `.env.server` es local e ignorado. No expongas el proxy local a Internet sin autenticación y límites por usuario.
- El análisis de foto no guarda ni confirma atributos. Diferencia tests con proveedor simulado de inferencia real.
