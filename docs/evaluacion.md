# Estilista con IA y descripción de prendas — 14/11/2026

Estado: implementado en el árbol de trabajo, solo para desarrollo con el servidor local ([ADR-013](adr/0013-estilista-con-ia.md)). Tres agentes Claude Opus hicieron atributos de prenda, contrato y servidor, e interfaz; el agente principal puso la base de tipos y esquema, revisó los tres diffs y corrigió dos comportamientos: un tipo de otra categoría ya no invalida toda la sugerencia del análisis, y escribir un look nuevo ya no borra la respuesta en pantalla.

- `pnpm typecheck`, `pnpm lint` y `pnpm format:check`: sin errores. `pnpm test`: **127/127**.
- Navegador en `http://localhost:8082`, 375 px, clóset de ejemplo: abrir Estilista desde Mi estilo, pedir «old money», ver la espera con Cancelar y la respuesta con resumen, prendas clave, un look y «Te falta». El look sin calzado que devolvió el proveedor no se mostró. El look pedido quedó guardado en el tablero. Con el servidor apagado, el error de conexión aparece y no se presenta como éxito. Acceso desde Combínala con la prenda fija. Tipo, estampado y corte de una prenda se guardaron en el documento local. Respuesta revisada en Medianoche.
- **Proveedor simulado:** todas las respuestas del recorrido vinieron de un estilista falso inyectado en el servidor local. No hubo ninguna llamada a OpenRouter ni a OpenAI.

- Segunda pasada del mismo día, también con proveedor simulado: a 320 px la hoja no desborda en horizontal. Al cambiar una prenda de un look, la nota de la IA se oculta; guardar ese look no registró uso y «Hoy me lo puse» registró un uso por prenda y cerró la hoja.
- Simulador de iOS (iPhone 17 Pro, iOS 26.5, build de desarrollo): la fila Estilista aparece en Mi estilo y la hoja abre con campo, ejemplos, aviso de privacidad y botón dentro del área segura. No se pidió opinión ahí para no escribir en el clóset guardado en ese simulador.

Sin verificar: calidad, latencia y costo con el modelo real; el esquema ampliado del análisis de foto contra OpenAI; una consulta completa en iOS; Android; teclado y lector de pantalla en las pantallas nuevas.

---

# Verificación de clima y registro asistido — 23/10/2026

Estado: implementación local integrada. Tres agentes GPT-6.1 Sol separaron clima/persistencia, editor/cliente y servidor; el agente principal revisó los archivos, integró la UI y ejecutó la comprobación conjunta.

## Evidencia de esta entrega

- `npm run typecheck`: sin errores.
- `npm test`: **69/69** aprobadas. Incluyen migración v1/v2→v3, caché de ciudad/frescura, timeout/cancelación, validación de fotos, fallos de proveedor, Host/Origin, cuotas y contrato de OpenAI Responses mediante transporte falso.
- `npx expo export --platform all`: bundles web, iOS y Android exportados. No son binarios instalados ni pruebas en teléfono.
- Consulta real con el cliente a Open-Meteo: Ciudad de México, 22.1 °C, sensación 22.3 °C, sin precipitación; dato 2026-10-23T20:00:00Z recibido 20:11:47Z. Estos valores son evidencia puntual, no clima vigente para consultas futuras.
- Navegador en `http://localhost:8082`: buscar ciudad, seleccionar, aplicar automático, ver temperatura/hora/atribución y conservar ciudad/caché al recargar. Cambio a manual de 18 °C y vuelta a automático conservan la configuración manual.
- Alta con `tests/fixtures/photo.png`: no se envía al elegir; botón Analizar muestra propuesta separada. El borrador manual seguía intacto. Se corrigió el nombre, se aplicó blanco reemplazando negro, se guardó y sobrevivió a recarga con foto y color confirmado.
- Se canceló un análisis pendiente sin aplicar una respuesta tardía. Sin clave, el servidor normal devuelve 503 y permite seguir completando a mano.
- Revisión visual en Medianoche a 390×844 y 320×740. Las pruebas de contraste de los cuatro temas siguen aprobadas; no se repitió auditoría visual de todos los temas.

**IA simulada:** la propuesta del recorrido vino de un proveedor temporal inyectado en el servidor, nunca de OpenAI. El proceso falso y los servidores de QA se detuvieron después; el servidor Expo principal en 8081 se conserva. A petición del usuario no se configuró clave ni se hizo inferencia real; precisión, costo, latencia y acceso al modelo de la cuenta siguen sin verificar.

La revisión detectó y corrigió el reemplazo de una caché recién actualizada al aplicar un formulario de clima abierto. El guardado conserva el snapshot más reciente de la misma ciudad. Se revisaron cancelaciones y cambios de foto para que no sobrescriban el formulario.

## Capturas

- [Clima automático real, 390 px](evidence/clima-automatico-390.png).
- [Revisión de atributos con respuesta simulada, 390 px](evidence/ia-revision-simulada-390.png).
- [Error sin clave con formulario conservado, 320 px](evidence/ia-sin-clave-320.png).

## Límites pendientes

- Cámara, permisos, transporte HTTP/HTTPS y persistencia en dispositivos iOS/Android reales. Un teléfono necesita transporte al proxy; loopback no es la IP de la computadora.
- El proxy es solo local, sin cuentas ni autenticación pública. Requiere otra arquitectura de acceso para distribución.
- Calidad del reconocimiento con fotos reales y múltiples tipos de prenda; no se mide con respuestas fijas.
- Caché caducada y red fallida están cubiertas en pruebas del cliente y helpers; no se esperaron tres horas en navegador.
- No se validó utilidad cotidiana ni demanda comercial. Las limitaciones históricas de almacenamiento y dependencias siguen aplicando.

---

# Evaluación del prototipo

Fecha: 23 de octubre de 2026. Proyecto local, sin publicación ni cuentas externas creadas.

## Iteración de textos e ilustraciones

Se retiraron eslóganes, descripciones decorativas, encabezados redundantes y títulos promocionales de los conjuntos. Los agentes Sol 6.1 revisaron el texto, los motivos del recomendador y la integración de imágenes. Se conservaron instrucciones necesarias, errores y advertencias.

Nueve PNG originales generados con `image_gen` sustituyen las siluetas geométricas. Comparten trazo redondo, una tinta, espacios transparentes y caras pequeñas; las referencias fueron las dos imágenes aportadas por el usuario. [Archivos y prompts](../assets/garments/README.md).

- Las ilustraciones adaptan su tinta al tema. Los colores declarados de cada prenda aparecen en muestras separadas. Las fotos tienen una rama de renderizado sin tintado.
- Revisión visual web de Hoy, clóset y vistas de temas; inspección a 390 × 844 y 320 × 740. Medianoche conservó la selección después de recargar.
- TypeScript y las 33 pruebas existentes pasan. La exportación web/iOS/Android incluye los nueve archivos; no demuestra ejecución en un dispositivo nativo.
- Revisión independiente: archivos presentes, transparencia real y tintado compatible con las versiones instaladas. Se corrigieron un encabezado de alternativas vacío y la falta de indicación de foto opcional.
- Son imágenes genéricas por categoría y nombre, sin análisis de fotos. La familia todavía no distingue todos los accesorios, tipos de calzado o prendas completas.

Evidencia: [clóset ilustrado](evidence/closet-ilustrado.jpg) y [Medianoche](evidence/ilustraciones-medianoche.jpg).

## Iteración de onboarding y personalización

La segunda iteración usó los mismos tres agentes GPT-6.1 Sol: componentes, dominio/migración y evaluación de producto. El principal integró el sistema de temas, revisó sus entregas y realizó QA web. Las referencias y criterios están en [diseño y personalización](diseno-personalizacion.md).

Implementado: cuatro pasos con nombre y estilos opcionales, colores preferidos/evitados, ocasión, rotación, cuatro temas, vista compacta/editorial y motivos opcionales. Progreso persistido, edición posterior sin reiniciar el clóset, etiquetas de estilo y varios colores por prenda. La disponibilidad y colores excluidos siguen siendo restricciones del recomendador.

La revisión independiente detectó y se corrigieron tres defectos: el detalle ignoraba preferencias de presentación; un título no tenía contraste en Medianoche; y el editor solo guardaba un color pese a permitir exclusiones sobre varios. La inspección visual también llevó a mejorar contornos de prendas oscuras, la cuadrícula a 320 px y la exposición de estados seleccionados para accesibilidad web.

Verificación de esta iteración:

- **33/33 pruebas:** 20 de dominio, 9 de esquema/migración y 4 de contraste de paletas. Textos principales, secundarios, acciones y etiquetas tienen al menos 4.5:1 sobre las superficies declaradas; esto no sustituye una auditoría completa de accesibilidad.
- **TypeScript y exportación de web/iOS/Android:** pasan; los bundles no prueban ejecución nativa.
- **Onboarding real en web:** elegir tres estilos y rechazar el cuarto; mover un color de favorito a evitado sin duplicarlo; recargar en el paso 3 y recuperar progreso; retroceder conservando elecciones; elegir ocasión, rotación, tema y demo; recargar y conservar nombre, preferencias y presentación.
- **Ruta propia:** completar sin nombre ni estilos, omitir preferencias, iniciar con clóset vacío; crear una prenda blanca/roja etiquetada Minimal, rechazar cero colores, guardar y volver a abrir después de recargar con ambas selecciones y estilo intactos.
- **Temas:** inspección visual de las cuatro apariencias en onboarding y de Medianoche en Hoy, estados vacíos, editor y detalle. Ocultar motivos conserva las advertencias y la vista compacta también en el detalle.
- **Tamaños web:** recorrido principal a 390 × 844, inspección a 320 × 740. No son pruebas en teléfonos físicos.
- **Volver a personalizar:** se completó el recorrido de edición en la demo existente y se conservaron sus 12 prendas disponibles.

Capturas de esta iteración: [elección de estilos](evidence/onboarding-estilos.jpg) y [cuatro temas](evidence/onboarding-temas.jpg).

Se usaron `localhost:8082` y `[::1]:8082` como orígenes de QA separados. La prueba de migración compara todos los campos v1, fotos, prendas no disponibles, preferencias, guardados e historial. La preservación de esos campos se verificó automatizadamente; no se simuló una migración nativa en teléfono.

Las limitaciones de móvil real, almacenamiento, respaldo y dependencias descritas abajo siguen pendientes. Las secciones siguientes conservan la evidencia de la primera entrega.

## Resultado y trabajo de los agentes

Se asignaron tres agentes **GPT-6.1 Sol**, como pidió el usuario. El agente principal revisó las entregas, ejecutó verificaciones independientes, reforzó la persistencia y probó la interfaz en navegador.

| Área | Entrega | Evaluación |
|---|---|---|
| Producto | Hipótesis, alcance, competidores oficiales, piloto y criterios de aceptación | Útil para orientar el aprendizaje. Necesidad, diferenciación y disposición a pagar aún sin validar con personas. |
| App móvil | Expo/React Native, tres secciones, editor de prendas/fotos, cambios, guardados, uso y composición manual | Aceptada como prototipo local. Flujo web comprobado; ejecución en teléfono pendiente. |
| Recomendaciones | Dominio TypeScript separado, reglas deterministas, estados vacíos, intercambio y registro de uso | Aceptado para probar la idea. 16 pruebas; no representa un estilista profesional ni aprendizaje automático. |
| Integración del principal | Validación del documento local, límite agregado web, 4 pruebas de persistencia, revisión y correcciones de UI | 20 pruebas combinadas, revisión visual y recorrido completo en navegador. |

## Correcciones exigidas durante la revisión

1. A 35 °C se priorizaban botines sobre tenis ligeros equivalentes. Se corrigió la puntuación térmica del calzado y se añadió una regresión.
2. Variar únicamente una capa o accesorio podía inflar la aparente diversidad. La selección ahora considera el solapamiento de base y calzado.
3. Los accesorios participaban en la combinación pero no aparecían en la tarjeta. Ahora se muestran y pueden cambiarse.
4. El registro de «hoy» usaba el día UTC. Se cambió al día local del dispositivo.
5. La lectura local aceptaba estructuras internas incompletas. Se valida el esquema antes de hidratar; un documento inválido no se reemplaza con la demo.
6. Los mensajes de guardado aparecían antes de resolver la escritura. Ahora se confirman tras persistir y se muestran los errores; web limita el tamaño total antes de escribir.
7. Un rechazo al registrar un conjunto guardado quedaba oculto detrás del modal. Ahora el aviso queda visible; también se explica que los guardados conservan sus detalles originales.
8. Se alineó React Native con la versión del SDK: `0.83.10`.

## Verificación automatizada

| Comprobación | Resultado | Límite |
|---|---|---|
| `npm run typecheck` | Pasa en el código final | Análisis estático. |
| `npm test` | 20/20: 16 dominio + 4 esquema/serialización | Persistencia de datos puros, no almacenamiento nativo. |
| `npx expo install --check` | Dependencias alineadas | La comprobación final del principal usó el mapa local del SDK por falta de red. |
| `CI=1 EXPO_OFFLINE=1 npx expo export --platform all` | Pasa después de las últimas correcciones | Bundles web (~537 KB), Android (~2.1 MB), iOS (~2 MB). No son binarios firmados ni prueba de ejecución móvil. |

Las pruebas cubren prendas existentes/disponibles, exclusiones, clóset negro, escasez, prenda completa, clima manual, rotación, determinismo, diversidad, intercambio, datos obsoletos, 1,440 prendas y validación local. La prueba de tamaño agregado verifica rechazo antes de escribir; no se forzó la cuota real del navegador.

## Recorrido real en navegador

Ejecutado sobre Expo local a **390 × 844**, con inspección adicional de **320 × 740** y **768 × 1024**. Son dimensiones web, no pruebas en iPhone, Android o iPad.

- Abrir la demo y reconocer sus prendas como ficticias.
- Rechazar 100 °C; aceptar 5 °C, lluvia y trabajo; observar sugerencias distintas.
- Cambiar suéter por camisa y guardar la combinación.
- Comprobar 0 usos después de guardar; registrar uso y comprobar 1.
- Recargar y conservar contexto, guardados y uso.
- Excluir negro; comprobar que sale de las sugerencias.
- Desactivar el único calzado permitido restante; comprobar insuficiencia sin conjuntos inventados.
- Crear «Tenis de prueba» con imagen sintética local; comprobar prenda e imagen después de recargar.
- Rechazar un conjunto manual incompleto; completar camisa + jeans + calzado y guardarlo.
- Desactivar una prenda del conjunto guardado; intentar registrar uso; comprobar rechazo visible y contador sin incremento.

No se observaron excepciones de la app en los registros consultados. Hubo una advertencia de desconexión de Metro durante un reinicio deliberado. Una selección de foto interrumpida por recarga de desarrollo se repitió al terminar los cambios; la prueba posterior completó alta y recarga.

QA utilizó `localhost:8081`. La pestaña entregada usa `127.0.0.1:8081` con demo limpia en otro origen de almacenamiento; no contiene la prenda sintética ni las preferencias alteradas en QA.

Evidencia: [vista móvil](evidence/prototipo-mobile.jpg) y [vista de tablet](evidence/prototipo-tablet.jpg).

## Limitaciones pendientes

- **Móvil real:** cámara, permisos denegados, galería, teclado, archivos tras reiniciar y lector de pantalla. No se ejecutó un simulador nativo.
- **Fotos:** manuales; archivos nativos sin referencias no se limpian todavía. Web tiene almacenamiento acotado.
- **Uso y guardados:** sin deshacer uso ni editar historial; guardados conservan instantáneas. El motor usa la última fecha de cada prenda y la UI conserva hasta 365 registros.
- **Recomendador:** búsqueda acotada y reglas aproximadas. Sin pronóstico, tendencias, reconocimiento de imágenes ni modelo que aprenda gustos. Ciudad/estación son etiquetas manuales.
- **Producto:** no se midió utilidad o disposición a pagar. El compositor selecciona categorías; no es un lienzo libre para arrastrar prendas.
- **Dependencias:** el agente móvil reportó 4 avisos altos de `npm audit` derivados de `node-forge`. El principal verificó `node-forge@1.4.0` bajo Expo CLI y certificados de firma. El [aviso GHSA-86w9-cpqp-85rv](https://github.com/advisories/GHSA-86w9-cpqp-85rv) incluye esa versión y no publica parche a la fecha consultada. No se aplicó el downgrade incompatible sugerido por npm. Reevaluar antes de distribución; no se demostró una vía explotable desde las pantallas del prototipo.

## Siguiente paso recomendado

Abrir esta misma app con Expo en un teléfono y recorrer alta de tres prendas propias, elección, intercambio, uso y cierre/reapertura. Después probar una semana con pocas prendas antes de añadir IA, backend o monetización.

## 23/10/2026 — Interacción móvil y preparación de iPhone

Implementados: transiciones breves con Reducir movimiento, haptics de selección y de escritura confirmada, preferencia opcional de vibración compatible con v3, confirmación antes de descartar una prenda modificada, errores junto a campos y recuperación de cámara bloqueada con Abrir Ajustes.

Verificación ejecutada: 72 tests aprobados; TypeScript sin errores; exportación SDK 55 web/iOS/Android después de corregir la envoltura animada de los controles. La primera ejecución de tests encontró `EPERM` al abrir puertos en el sandbox; la repetición autorizada con servidores simulados de loopback pasó. No hubo llamadas reales a OpenAI.

En navegador `localhost:8082`, Medianoche: nombre vacío, cero colores y cero ocasiones impiden guardar con error junto al campo; editar → cerrar → seguir editando conserva el valor; guardar muestra Prenda guardada y la prenda reaparece al recargar; abrir y cerrar sin cambios no pide confirmación. A 320 px, descartar una edición conserva la prenda original. El clóset de QA pasó de 13 a 14 prendas; el clóset habitual de 8081 no se alteró. Capturas: [error a 390 px](evidence/formulario-error-390.png), [descarte a 390 px](evidence/cambios-sin-guardar-390.png) y [descarte a 320 px](evidence/cambios-sin-guardar-320.png).

El subagente Sol 6.1 revisó código y evaluación de UI/UX; el principal comprobó los recorridos anteriores. Queda como mejora posterior la ubicación del error en la revisión de atributos IA. No se comprobaron VoiceOver, el tacto ni Reducir movimiento con el sistema real.

Para Expo Go de App Store se preparó una copia temporal SDK 54.0.38, React Native 0.81.5 y React 19.1.0. Aprobó compatibilidad de dependencias, TypeScript y exportación iOS. El manifiesto LAN respondió con SDK 54 y la IP correcta. Esto no equivale a ejecución en iPhone ni valida SDK 55 en ese dispositivo. npm informó 5 avisos altos en el proyecto principal y 7 en la copia (1 moderado, 6 altos); no se aplicó una corrección forzada ni se considera lista para distribución.

**Pausa solicitada por el usuario:** todavía no abrió/probó el recorrido en el teléfono. Cámara, permisos, haptics y prendas/fotos después de cerrar Expo Go quedan sin verificar. Se detuvieron los servidores de QA 8082 y preview 8083; el servidor principal previo no se detuvo. Retomar con [prueba de iPhone](prueba-iphone.md), confirmar IP vigente y emitir un QR nuevo. Los planes de [cuentas y datos](cuentas-y-datos.md) y [despliegue](deploy-plan.md) están documentados; no hay servicios cloud implementados ni despliegues realizados.

## 27/10/2026 — Bienvenida, ciudad por ubicación y formulario de prenda

Implementados: bienvenida antes de Tu estilo (no persistida), bloque Clima opcional en Tu rutina, **Usar mi ubicación** con búsqueda por nombre como respaldo ([ADR-005](adr/0005-ubicacion-para-elegir-ciudad.md)), y formulario de prenda con lo esencial primero, nombre opcional y **Más detalles** plegable. Se corrigió el punto recortado del logotipo en el onboarding y el icono de Creativo, que iOS mostraba como emoji.

Entorno: Expo SDK 58, React Native 0.88, instalación con pnpm (el proyecto ya no tenía `package-lock.json`). Se añadió `expo-location ~58.0.19`; `expo install` instaló el paquete, pero falló el paso de añadir el plugin, que se configuró a mano en `app.json`.

- `npm test`: **76/76** aprobadas, con regresiones de ciudad más cercana, variantes de nombre de ciudad, nombre sugerido y abrigo inicial.
- `npm run typecheck`: 51 errores (antes de la entrega: 54), todos previos a esta entrega y ligados a la actualización de SDK (tipos de refs de `ScrollView`/`TextInput`, `fetch` y falta de tipos de Node en `server/` y `tests/`). Ninguno en archivos nuevos.
- Navegador `localhost:8093` (origen de QA aparte), 390 px: bienvenida → Empezar → paso 3 → buscar «Comitán» → elegir Chiapas → terminar con ropa propia → Hoy muestra 23° Comitán automático. Guardar sin color muestra error; Capa exterior inicia en Abrigadora; guardar sin nombre crea «Capa exterior · café».
- Simulador iPhone 15 Pro, iOS 17.5, Expo Go, ubicación simulada en Comitán: bienvenida, onboarding y formulario de prenda. **Usar mi ubicación** muestra el diálogo del sistema; con permiso selecciona «Comitán, Estado de Chiapas, México». Con el permiso revocado muestra el aviso de bloqueo, **Abrir Ajustes** y la búsqueda por nombre.
- Fallos encontrados y corregidos durante la prueba: (1) se usaba primero una posición en caché del simulador (San Francisco); ahora se pide una posición actual y la caché solo es respaldo. (2) iOS devuelve «Comitán de Domínguez», que Open-Meteo no conoce; ahora también se busca la forma corta antes de « de ».

Sin verificar: iPhone físico, Android, el botón **Abrir Ajustes** llevando a Ajustes, textos de permiso de `app.json` (Expo Go muestra los suyos), VoiceOver y tema Medianoche en la bienvenida.

## 27/10/2026 — Tipos y herramientas tras SDK 58

Contexto: el proyecto pasó a Expo SDK 58, React Native 0.88, React 19.3 y TypeScript 6, instalado con pnpm. La persona eligió conservar pnpm.

Cambios:
- Refs de desplazamiento tipadas con `ScrollViewInstance` (React Native 0.88 ya no expone `ScrollView` como clase) en `App.tsx`, `Onboarding.tsx`, `ItemEditor.tsx` y `Sheet.tsx`. El `fetcher` por defecto de Open-Meteo se tipó como `typeof fetch`.
- TypeScript 6 ya no incluye `@types/*` automáticamente: `tsconfig.json` declara `"types": ["node"]` y `@types/node@^24` es dependencia de desarrollo explícita.
- Documentación: AGENTS, CONTRIBUTING, README, ROADMAP e integraciones piden pnpm y `pnpm-lock.yaml`, y citan SDK 58. La guía de iPhone indica que el proyecto abre directamente en Expo Go; la copia SDK 54 y `scripts/prepare-expo-go-preview.mjs` quedan como históricos (el script no se borró).

Comprobaciones:
- `pnpm typecheck`: 0 errores (antes 51).
- `pnpm test`: 76/76.
- `npx expo export --platform all` en una carpeta temporal: bundles web (387 módulos), iOS (1165) y Android (1176). La salida muestra muchos avisos de resolución de un `react-native@0.83.10` sobrante en `node_modules/.pnpm`; no impiden exportar.
- Enlaces relativos de los documentos modificados: todos existen.

Sin verificar: Android en dispositivo o emulador; una instalación limpia con `pnpm install --frozen-lockfile`.


## 27/10/2026 — Estilos Girly y Femenino

Se añadieron los estilos `girly` (Girly) y `feminine` (Femenino) a `STYLE_IDS`, con marcas ♡ y ❀ en Tu estilo. Son etiquetas elegidas por la persona; no se deducen de fotos ni describen su género. El documento sigue en versión 3: añadir valores al catálogo no invalida datos existentes y el esquema los acepta en perfil y prendas.

- `pnpm test`: 77/77, con una regresión de ida y vuelta de los estilos nuevos en perfil y prenda. `pnpm typecheck`: 0 errores.
- Simulador iPhone 15 Pro, Expo Go: Mi estilo → Editar preferencias muestra los ocho estilos en dos columnas; los símbolos se ven como texto, no como emoji.
- Scroll de Agregar prenda: no se reprodujo con arrastres en el simulador ni en web (la hoja mide 719 de 1094 px visibles y se desplaza). La persona confirmó después que funciona; no se cambió código para esto.

## 27/10/2026 — Temas Chicle y Malva

Se añadieron los temas de color Chicle (`bubblegum`, rosa juguetón) y Malva (`mauve`, rosa empolvado) a `THEME_IDS` y a las paletas, con los mismos roles que los temas existentes. Igual que los estilos, el documento sigue en versión 3 y el esquema acepta los nuevos valores. Un tema no cambia la puntuación.

- `pnpm test`: 79/79. Incluye el contraste 4.5:1 de texto, secundario, acción y etiquetas sobre todas las superficies (mínimo calculado: 5.14 en Chicle y 5.37 en Malva), y la ida y vuelta de `themeId: 'bubblegum'`. `pnpm typecheck`: 0 errores.
- Simulador iPhone 15 Pro, Expo Go: vistas previas de ambos temas en Mi estilo; Chicle y Malva aplicados en Mi estilo y Hoy (tarjeta de clima, botones, pestañas e interruptores); Malva también en la hoja Agregar prenda.

Sin verificar: onboarding y Chicle en hojas, y revisión con VoiceOver.

## 27/10/2026 — Perchero en Mi clóset y fotos de ejemplo

Mi clóset dejó la cuadrícula de tarjetas por un perchero (`src/components/ClosetRail.tsx`): prendas colgadas de canto que giran de frente al tocarlas, repisa para calzado y accesorios y panel con disponibilidad y edición. Se quitaron los filtros por categoría de esa pantalla. El clóset de ejemplo cambió a 10 prendas con fotos recortadas de Unsplash (identificadores `demo2-…`, créditos en `assets/demo/README.md`). Los ejemplos guardados antes conservan sus dibujos. El clóset vacío ofrece **Usar clóset de ejemplo**. Sin cambio de esquema.

- Recorte de fondo: macOS con `VNGenerateForegroundInstanceMaskRequest` (Apple Vision). 8 de 10 fotos de prendas quedaron limpias; se descartaron tenis con logo (Nike, Puma, Common Projects) y una foto donde el recorte incluyó una bolsa.
- `pnpm test`: 79/79. `pnpm typecheck`: 0 errores.
- Simulador iPhone 15 Pro, Expo Go, tema Malva: clóset de ejemplo desde el estado vacío, giro de la prenda elegida, selección de calzado en la repisa, panel con disponibilidad y Hoy con las fotos en la sugerencia.
- Navegador `127.0.0.1:8093` con el clóset de ejemplo anterior: el perchero usa dibujos con gancho dibujado.

Sin verificar: VoiceOver sobre el perchero, rendimiento con muchas prendas (no está virtualizado), Android y fotos propias con fondo en el perchero.

Actualización del mismo día: el perchero quedó solo para la bienvenida y el clóset de ejemplo; la ropa propia usa `ClosetGrid` (cuadrícula de fotos). Se probó y descartó un «look en el gancho» en Hoy; Hoy conserva las tarjetas. Typecheck 0 errores y 79/79 tests. Verificado después: en el simulador iPhone 15 Pro, al agregar una prenda propia sin foto Mi clóset cambia a la cuadrícula (filtros con conteo; las fotos de ejemplo se ven en sus cuadros). En web, desde un origen sin datos (`192.168.68.102:8093`), la bienvenida con el perchero animado quedaba en blanco porque `Image.resolveAssetSource` no existe en react-native-web; se corrigió en `demoPhotos.ts` y ahora las prendas giran de frente una tras otra. Sin verificar: VoiceOver sobre el perchero y la cuadrícula, Android, fotos propias reales en la cuadrícula.

## 28/10/2026 — Quitar fondo en el dispositivo y build de desarrollo

Se añadió el módulo local `modules/subject-cutout` (Apple Vision, iOS 17+), el campo opcional `cutoutUri` y la build de desarrollo (`expo-dev-client`, `npx expo run:ios`); decisión en [ADR-006](adr/0006-recorte-de-fondo-en-dispositivo.md). El documento sigue en versión 3, sin migración.

- Herramientas: CocoaPods 1.17 instalado con Homebrew (el Ruby del sistema fallaba al cargar `activesupport`) y plataforma iOS 26.5 descargada para Xcode 26.6.
- `pnpm test`: 80/80, con un test nuevo: el recorte es opcional, conserva la foto original y se rechaza sin ella. `pnpm typecheck`: 0 errores.
- `npx expo run:ios`: compila e instala en los simuladores iPhone 15 Pro (iOS 17.0) y iPhone 17 Pro (iOS 26.5). La bienvenida con el perchero, el onboarding y el clóset de ejemplo funcionan en la build.
- Agregar prenda con una foto de ejemplo de Unsplash (chamarra de mezclilla con fondo negro): aparece **Quitar fondo**, así que el módulo nativo se detecta. Al pulsarlo, Vision responde «Could not create inference context» (código 9) en ambos simuladores, también forzando la CPU. La app conserva la foto original y muestra «No pudimos quitar el fondo de esta foto.». Antes mostraba el error de Vision en inglés con el prefijo de Expo.
- Hallazgo de QA: Metro iniciado con `CI=1` no vigila archivos y sirve un bundle viejo a la app; se documentó en el README.
- Hallazgo de UX: al desaparecer el aviso superior («Preferencias guardadas»), el contenido de Mi clóset subía unos 50 pt; un toque en **Agregar prenda** en ese momento cayó dos veces en **Usar clóset de ejemplo**. Corregido: el aviso flota sobre el contenido, encima de las pestañas, y se cierra al tocarlo. Verificado en el simulador iPhone 17 Pro (iOS 26.5) al guardar un conjunto: el contenido no se mueve al mostrar ni al ocultar el aviso. Sin verificar en web, Medianoche ni VoiceOver.

Sin verificar: el recorte real en un iPhone (calidad, tiempo y memoria), **Usar original** y guardar con recorte, la cuadrícula con un recorte, VoiceOver en los nuevos botones, Android (sin implementación) y la limpieza de recortes sin referencia.

## 28/10/2026 — Prettier, ESLint y separación del front

- Prettier 3.9.10 (`pnpm format`, `pnpm format:check`) y ESLint con `eslint-config-expo` y `eslint-config-prettier` (`pnpm lint`). ESLint encontró 31 problemas; se corrigieron refs leídas o escritas durante el render, estados reiniciados al inicio de efectos y tipos `Array<T>`. Quedan dos excepciones con comentario: la primera actualización del clima al montar y las dependencias del contexto del día.
- `App.tsx` pasó de 1.539 a 69 líneas; `ItemEditor.tsx` de 770 a 190 y `Onboarding.tsx` de 769 a 110, repartidos en `src/screens/`, `src/hooks/`, `src/components/item-editor/` y `src/components/onboarding/` ([ADR-007](adr/0007-estructura-del-front-y-reglas-de-lint.md)). Los límites de arquitectura y de tamaño son errores de lint; se comprobó con un archivo temporal en `src/domain` que importar React o almacenamiento falla.
- `pnpm typecheck`, `pnpm lint` y `pnpm format:check` sin errores; `pnpm test` **80/80**.
- Navegador (Metro web en el puerto 8093, orígenes `localhost`, `127.0.0.1` y `[::1]` para clósets separados): bienvenida y perchero; onboarding completo con límite de 3 estilos, color que pasa de favorito a evitar, reanudación en el paso 4 tras recargar, ropa propia que deja el clóset vacío y modo edición con **Cerrar**; clóset de ejemplo; guardar conjunto, cambiar zapatos, **Lo usé hoy** (guardado 1, uso 1); colores excluyentes en Mi estilo; Mi clóset con perchero y vuelta al inicio al cambiar de pestaña; editor de prendas con error de colores, error de ocasión, **Descartar cambios**, alta guardada y edición sin cambios que cierra directo; tema Medianoche; búsqueda de ciudad en Open-Meteo y clima automático con hora de actualización. Sin errores en consola.

- Simulador iPhone 17 Pro (iOS 26.5) con la build de desarrollo y Metro sirviendo el código nuevo: en Hoy, cambiar los zapatos por botines, **Guardar** dentro de la hoja (muestra «Guardado con los detalles originales») y **Lo usé hoy** (cierra la hoja y las sugerencias rotan). En Mi clóset: perchero; **Agregar prenda** con la foto de ejemplo de la chamarra elegida de la galería («Guardando foto…» mientras abre el selector); **Quitar fondo** muestra «No pudimos quitar el fondo de esta foto.», como se espera en el simulador; cambiar a Capa exterior ajusta el abrigo a Abrigadora y el nombre sugerido; al guardar, la prenda aparece con foto en la cuadrícula y el aviso flota sobre el contenido. Al editarla, un cambio y la X muestran **¿Descartar cambios?**, y descartar cierra sin guardar. **Editar preferencias** recorre los cuatro pasos, muestra Vibración en el último y **Listo** vuelve a Mi estilo con «Preferencias guardadas.». Tras cerrar y abrir la app siguen las 11 prendas y la foto. Los toques en este simulador llegan con retraso: un segundo toque en **Guardar** quitó el conjunto de guardados, que es el comportamiento esperado del botón.

Sin verificar tras la separación: Android, cámara, **Analizar foto** con el servidor local, recorte real en un iPhone, VoiceOver y anchos de 320/390 px.

## 30/10/2026 — Peor caso en Mi clóset

- Selector solo de desarrollo en Mi clóset ([qaCloset.ts](../src/domain/qaCloset.ts), `?closet=` en web): peor caso, vacío, una prenda, 400 prendas y ejemplo editado. Las prendas de prueba no se escriben; el documento del origen de QA siguió con 0 prendas.
- Encontrado y corregido: una foto o recorte que ya no carga dejaba el mosaico vacío (ahora cae al recorte, la foto o el dibujo, y la etiqueta dice «Ilustración genérica»); «1 prendas · 1 disponibles»; con 12 colores se cortaban 4 muestras a 320 px (ahora una fila y «+N»); nombres parecidos perdían el final en una línea (ahora dos).
- Pendiente de decisión: encabezado que cambia de una a dos líneas según el conteo, conteo y **Armar conjunto** en el clóset vacío, nombre sin límite en el esquema y cuadrícula sin virtualizar (unos 0.75 s para 400 prendas en navegador de escritorio, modo desarrollo).
- Navegador (Metro web, puerto 8093) a 320 px, 375 px y escritorio. `pnpm typecheck`, `pnpm lint` y `pnpm format:check` sin errores; `pnpm test` **80/80**.

Sin verificar: tema Medianoche, texto ampliado de iOS, VoiceOver, iPhone y Android.

## Combinar una prenda elegida

En navegador, con un clóset de prueba separado, se verificó elegir Playera blanca, ver dos propuestas, cambiar calzado conservando la playera, guardar y registrar uso. Al marcar los jeans como no disponibles, el flujo pidió una parte de abajo y volvió a la misma playera con propuestas al guardar una pieza nueva. Después de recargar se comprobó la entrada desde la cuadrícula del clóset mixto. [Captura](evidence/combinar-prenda-web.png).

La suite registró 83 pruebas aprobadas. Las regresiones cubren las seis categorías, el límite de candidatas, colores excluidos, disponibilidad y una prenda completa incompatible. Queda pendiente la prueba de este flujo en dispositivo físico.

En el simulador iPhone 15 Pro con iOS 17.5 y Expo Go se abrió Mi clóset, se eligió Playera blanca y se confirmaron dos propuestas. Cambiar zapatos rojos por botines café mantuvo la playera y dejó una sola opción al coincidir ambos conjuntos. [Captura de iOS](evidence/combinar-prenda-ios.png).

## Quiero usarla más

En iPhone 15 Pro simulado con iOS 17.5 y Expo Go, se marcó Playera blanca y se guardó. Hoy ofreció «Volver a usar · Playera blanca» aunque la prenda no aparecía en las tres opciones generales. El acceso abrió dos conjuntos con la playera fija. Al registrar el uso, apareció «Uso registrado» y se retiró el acceso de Hoy. El flujo en un teléfono físico queda pendiente.

## Elección de conjunto con IA

`pnpm test` aprobó 87 pruebas. El servidor simulado aceptó un índice válido, rechazó un índice fuera de la lista y rechazó una solicitud con una foto antes de invocar al proveedor. En iPhone 15 Pro simulado con iOS 17.5 y Expo Go, tocar «Elegir con IA» promovió el conjunto con camisa de mezclilla en lugar del vestido blanco usando una respuesta simulada. TypeScript y lint pasaron. Queda pendiente comparar la calidad de un modelo real y probarlo en teléfono físico.

Se revisó visualmente el gancho en el simulador de iPhone 15 Pro con iOS 17.5 en [Lino](evidence/gancho-lino-ios.png) y [Medianoche](evidence/gancho-medianoche-ios.png). Ambos trazos conservan contraste de al menos 5.9:1 sobre el fondo principal en los seis temas. La configuración de Expo apunta al PNG opaco de 1024 × 1024 y el proyecto nativo local de iOS tiene una copia del recurso. La prueba del icono en la pantalla de inicio requiere instalar una nueva build.

## 9/11/2026 — Objetivo de estilo y foto de la persona

Implementación de [ADR-009](adr/0009-foto-de-persona-y-objetivo-de-estilo.md). `pnpm typecheck`, `pnpm lint` y `pnpm test` (98 pruebas) aprobados.

Recorrido en navegador con Expo web en `localhost:8093`, documento de QA, foto sintética de 1×1 y **respuesta de IA simulada**: Analizar bloqueado sin permiso y sin solicitudes, una solicitud tras aceptar, propuesta aplicada, color excluido ausente de las sugerencias, foto ausente del documento guardado, objetivo conservado tras recargar y aviso de categorías faltantes en Hoy.

Sin verificar: inferencia real con OpenAI (no había clave local), precisión con distintos tonos de piel y luz, cámara y permisos en iPhone o Android, y lector de pantalla.

## 9/11/2026 — Onboarding conversacional y «Próximamente»

`pnpm typecheck`, `pnpm lint`, `pnpm format:check` y `pnpm test` (100 pruebas) aprobados.

Recorrido en navegador con Expo web en `arma.localhost:8093`, origen vacío que se comporta como una build sin servicio de IA, a 390 × 780: bienvenida sin prendas cortadas, cuatro pasos, ciudad visible solo con «Vestirme según el clima», exploración activada con «Cambiar de estilo», reanudar en el paso 4 tras recargar, conjunto de ejemplo sin escribir prendas en el documento, tema Medianoche, clóset vacío tras «Empezar con mi ropa», «Próximamente» en prendas y en Cambiar mi estilo, y edición sin bienvenida.

Sin verificar: VoiceOver, animación y teclado en iPhone o Android, y los otros cuatro temas en los pasos nuevos.

## 9/11/2026 — Tono joven y aviso oculto en tienda

Textos de botones, títulos, estados vacíos y avisos reescritos según la [guía de tono](diseno-personalizacion.md#tono-de-la-app); permisos, privacidad, tono de piel y errores se conservaron. El aviso «Ya mero…» queda limitado a desarrollo y a los perfiles `preview` y `testflight`.

`pnpm typecheck`, `pnpm lint`, `pnpm format:check` y `pnpm test` (100 pruebas) aprobados. Exportación web con `__DEV__` falso: el texto «Ya mero…» no aparece sin la variable y sí con `EXPO_PUBLIC_SHOW_COMING_SOON=1`. Recorrido en navegador en `tono.localhost:8093` a 320 × 640, del onboarding al clóset de ejemplo, Hoy y Cambiar mi estilo: sin controles cortados ni desbordes.

Sin verificar: builds reales de EAS con los perfiles `testflight` y `production`, VoiceOver y la lectura del tono con personas de otras regiones.

## 9/11/2026 — Voz con personajes

Se sustituyó el tono con modismos por una voz cálida a partir del onboarding de referencia: prendas con nombre, burbuja y pregunta separadas, reacción al nombre y botones que avanzan la historia. El aviso de la sección anterior pasó a «Ya casi…».

`pnpm typecheck`, `pnpm lint`, `pnpm format:check` y `pnpm test` (100 pruebas) aprobados. Recorrido en navegador en `voz.localhost:8093` a 390 × 780 con un nombre sintético, del saludo al clóset de ejemplo. Sin verificar: VoiceOver y teléfono real.

## 9/11/2026 — Prueba de colorimetría en el dispositivo

[ADR-010](adr/0010-colorimetria-en-el-dispositivo.md). Se retiró el análisis de foto de persona con IA y se añadió la prueba de nueve comparaciones.

Recorrido en navegador en `color.localhost:8093` a 390 × 780, con una cara sintética dibujada en canvas: permiso de elección, comparaciones, Atrás, «No noto diferencia», resultado, colores sugeridos sin el color excluido, y guardado. Sin solicitudes a la API y sin foto en el documento guardado. Sin verificar: cámara frontal y recorte en iPhone, coherencia del resultado con personas reales, y VoiceOver.

## 9/11/2026 — Hoy como mesa de stickers

Rediseño de Hoy según [la guía](diseno-personalizacion.md#hoy-como-mesa-de-stickers): outfit como stickers, una acción principal, clima en píldora y motivos con la voz de las prendas. Nueve stickers de dibujo nuevos en `assets/garments/stickers/`.

`pnpm typecheck`, `pnpm lint`, `pnpm format:check` y `pnpm test` (102 pruebas) aprobados. Una prueba nueva recorre los motivos que escribe el recomendador y falla si alguno se queda sin voz. `npx expo export --platform all` terminó sin errores e incluyó los nueve stickers; exportar no prueba iOS ni Android.

Recorrido en navegador con Expo web a 375 × 812. En `localhost:8093`, un clóset propio sin fotos: [stickers de dibujo](evidence/hoy-stickers-dibujos-web-375.jpg), cambio de página con los puntos. En `127.0.0.1:8093`, origen vacío con el clóset de ejemplo: [stickers de foto en Lino](evidence/hoy-stickers-lino-web-375.jpg) y [en Medianoche](evidence/hoy-stickers-medianoche-web-375.jpg), disposición con prenda completa y capa, Guardar y quitar sobre la segunda página, Prefiero otro, Hoy me lo puse sin duplicar el registro, hoja de cambio al tocar una prenda, y 320 × 568 sin desborde horizontal. El perchero conserva su fondo de puntos.

Sin verificar: iOS y Android (la sombra usa propiedades distintas en cada uno y el borde de los recortes se dibuja con copias teñidas de la imagen), deslizar con el dedo, recortes y fotos propias de una persona, clima automático en la píldora, la disposición Compacta, los temas Papel, Salvia, Chicle y Malva, outfits con accesorio, VoiceOver y teclado.

## 9/11/2026 — Mi estilo como tablero

Rediseño de Mi estilo según [la guía](diseno-personalizacion.md#mi-estilo-como-tablero): estilos como stickers de palabra, guardados como collages, el selector de colores del onboarding y los temas en una fila. La barra de marca se retiró también de Mi clóset y Mi estilo.

`pnpm typecheck`, `pnpm lint`, `pnpm format:check` y `pnpm test` (102 pruebas) aprobados. No hay pruebas nuevas: el cambio es de presentación.

Recorrido en navegador con Expo web en `127.0.0.1:8093`, clóset de ejemplo y un nombre sintético, a 375 × 812: [tablero en Lino](evidence/mi-estilo-tablero-lino-web-375.jpg) y [en Medianoche](evidence/mi-estilo-tablero-medianoche-web-375.jpg), huecos punteados sin estilos, abrir un guardado, abrir Cambiar mi estilo, abrir Editar preferencias y su paso de colores con el selector compartido, marcar y desmarcar un color con el documento guardado, cambiar de tema, y 320 × 640 sin desborde horizontal. Mi clóset se ve completo sin la barra.

Sin verificar: iOS y Android, deslizar las filas con el dedo, guardados creados a mano o con fotos propias, muchos guardados, los temas Papel, Salvia, Chicle y Malva, VoiceOver y teclado.

## 9/11/2026 — Mi clóset como álbum de stickers

La cuadrícula de ropa propia pasa a ser un álbum de stickers y el clóset vacío usa la burbuja y tres stickers de dibujo, según [la guía](diseno-personalizacion.md#mi-clóset-como-perchero). El perchero del clóset de ejemplo no cambia. La burbuja de Hoy se extrajo a un componente compartido.

`pnpm typecheck`, `pnpm lint`, `pnpm format:check` y `pnpm test` (102 pruebas) aprobados. No hay pruebas nuevas: el cambio es de presentación.

Recorrido en navegador con Expo web en `127.0.0.1:8093` a 375 × 812, con los clósets de prueba de desarrollo: [peor caso](evidence/closet-album-peor-caso-web-375.jpg) con nombres largos y prendas en lavandería, [vacío](evidence/closet-vacio-web-375.jpg) y 400 prendas sin desborde horizontal. Con el clóset de ejemplo más una prenda propia sin foto añadida al documento de QA: stickers de foto recortada con borde, [Medianoche](evidence/closet-album-medianoche-web-375.jpg), filtro por categoría y abrir el editor al tocar. Esa prenda se retiró después y el clóset de ejemplo volvió a mostrar el perchero. Hoy conserva su burbuja.

Observado: en el servidor de desarrollo las fotos recortadas tardan unos segundos en aparecer y, mientras tanto, se ven los nombres sin sticker.

Sin verificar: iOS y Android, fotos propias con y sin recorte, rendimiento del álbum con muchas fotos recortadas en teléfono, los temas Papel, Salvia, Chicle y Malva, VoiceOver y teclado.

## 9/11/2026 — Hojas con la base de stickers

Tu outfit, Cambiar, Combínala, Armar outfit y el editor de prenda siguen [la guía de las hojas](diseno-personalizacion.md#las-hojas). `Sheet` admite una zona fija bajo el título y un pie con la acción principal. Tu outfit y Combínala reutilizan la mesa y las acciones de Hoy, por lo que `OutfitCard.tsx` se eliminó. El álbum de Mi clóset se extrajo a `StickerAlbum.tsx`, que también usan Cambiar y el compositor. En la disposición con capa, la parte de abajo empieza más abajo para no tapar la etiqueta de la capa; el ajuste también aplica a Hoy.

`pnpm typecheck`, `pnpm lint`, `pnpm format:check` y `pnpm test` (102 pruebas) aprobados. No hay pruebas nuevas: el cambio es de presentación y las reglas de intercambio, guardado y uso no cambian.

Recorrido en navegador con Expo web en `127.0.0.1:8093` a 375 × 812 con el clóset de ejemplo:

- Hoy: tocar una prenda abre Cambiar como álbum; elegir otra abre Tu outfit con la prenda cambiada. Una categoría sin alternativas muestra su mensaje.
- Mi estilo: un guardado abre Tu outfit con su aviso.
- [Armar outfit](evidence/hojas-compositor-web-375.jpg): los huecos se llenan al elegir, guardar incompleto dice «Falta elegir calzado.», y guardar completo añade un outfit «Creado por ti» sin registrar uso. Ese outfit se retiró después del documento de QA.
- [Editor](evidence/hojas-editor-web-375.jpg): en una prenda nueva el sticker cambia con la categoría y la etiqueta aparece con el color; guardar sin color lleva al error; cerrar con cambios pregunta en el pie y descartar cierra.
- Combínala: dos ideas con la prenda elegida fija; cerrar un cambio abierto desde la segunda idea vuelve a la segunda.
- Medianoche: [compositor](evidence/hojas-compositor-medianoche-web-375.jpg), editor y [Combínala](evidence/hojas-combinala-medianoche-web-375.jpg).
- A 320 × 568, Combínala no desborda en horizontal; la mesa queda en su altura mínima y las acciones se alcanzan desplazando la hoja.

Sin verificar: iOS y Android (teclado sobre el pie fijo, áreas seguras, deslizar con el dedo), elegir o tomar una foto, quitar fondo y analizar foto en el editor nuevo, fotos propias, un outfit con accesorio, la disposición Compacta, los temas Papel, Salvia, Chicle y Malva, VoiceOver y teclado.

## 9/11/2026 — Onboarding con la base de stickers

La bienvenida y los cuatro pasos siguen [la guía](diseno-personalizacion.md#bienvenida-y-cuatro-pasos): prendas que hablan como stickers con carita, burbuja compartida con Hoy, estilos como stickers de palabra y primer outfit como collage. `scripts/garment-stickers.py` genera además `assets/garments/stickers/crew/`; los nueve stickers sin carita salieron idénticos al regenerarlos. El sticker de palabra de Mi estilo se extrajo a `WordSticker.tsx`. Preguntas, opciones, textos y lo que se guarda no cambian.

`pnpm typecheck`, `pnpm lint`, `pnpm format:check` y `pnpm test` (102 pruebas) aprobados. No hay pruebas nuevas: el cambio es de presentación.

`npx expo export --platform all` terminó para web, iOS y Android e incluye los seis stickers nuevos en los tres. Es una exportación, no una prueba en dispositivo.

Recorrido en navegador con Expo web a 375 × 812 en `localhost:8093`, un origen sin datos:

- [Bienvenida](evidence/onboarding-stickers-bienvenida-web-375.jpg) y paso 1 con nombre; la burbuja responde con el nombre y la opción elegida muestra su respuesta.
- [Paso 2](evidence/onboarding-stickers-estilos-web-375.jpg): elegir dos estilos y uno para probar; los textos del pie caben en una línea.
- Paso 3 con el selector de colores, sin cambios.
- [Paso 4](evidence/onboarding-stickers-primer-outfit-web-375.jpg) con el outfit de ejemplo identificado, y en [Medianoche](evidence/onboarding-stickers-primer-outfit-medianoche-web-375.jpg) tras elegir el tema ahí mismo. En Medianoche también se revisaron los pasos 1 y 2.
- Terminar con **Ver el clóset de ejemplo**: entra a Hoy con 10 prendas de ejemplo, los estilos elegidos, Algo nuevo encendido y «Todo listo, Ale.».
- Editar preferencias desde Mi estilo: abre en el paso 1 sin bienvenida y con **Cerrar**. Mi estilo conserva sus stickers de palabra.
- A 320 × 568 el paso 2 no desborda en horizontal; «Lo hago después» pasa a dos líneas.

Sin verificar: iOS y Android (movimiento de la bienvenida y de la burbuja, teclado en el paso 1, áreas seguras), la bienvenida en un tema distinto de Lino, **Vamos con mi ropa**, la ciudad y la ubicación del paso 1, un primer outfit con ropa propia, los temas Papel, Salvia, Chicle y Malva, Reducir movimiento, VoiceOver y teclado.

## 9/11/2026 — Rediseño en el simulador de iOS

Primera revisión nativa del rediseño de stickers. Simulador iPhone 17 Pro con iOS 26.5, build de desarrollo instalada el 28/10/2026 (`com.armatuoutfit.prototype`) conectada a Metro en `localhost:8093`. Se usó el clóset que ya tenía el simulador (10 prendas de ejemplo y una propia con foto con fondo) sin reiniciarlo; no se guardó ninguna prenda ni outfit, y un estilo marcado para la prueba se desmarcó.

Tres fallos que el navegador no mostraba, corregidos:

1. **Fondo de puntos corto.** En álbumes, tablero y franjas con margen interior, los puntos no llegaban al borde derecho ni al final. `Dots` ahora mide su contenedor y dibuja con ese tamaño.
2. **Pie de las hojas pegado al borde inferior.** Dentro de un `Modal` no hay proveedor de áreas seguras, así que `SafeAreaView` no reservaba el indicador de inicio. `Sheet` lee los márgenes fuera del modal y los aplica.
3. **Hoja y teclado.** Con el teclado arriba, la hoja subía bajo la barra de estado, sobraba un hueco entre el pie y el teclado, y el campo de nombre quedaba medio tapado por el botón de guardar. La hoja ya no pasa de la barra de estado, el pie queda pegado al teclado y el campo se desplaza a la vista.

Comprobado después de los arreglos:

- [Hoy](evidence/ios-hoy-stickers-iphone17pro.jpg): borde claro y sombra de los stickers, burbuja y acciones; deslizar con el dedo entre las tres ideas, también empezando sobre una prenda.
- Cambiar: álbum con borde fino y puntos de borde a borde.
- Mi clóset: álbum con recortes, la foto con fondo en su marco, giro y sombra.
- [Editor](evidence/ios-editor-teclado-iphone17pro.jpg): sticker de dibujo, pie fijo, teclado con el campo de nombre visible, cerrar sin cambios.
- Mi estilo: tablero con huecos punteados y un guardado como collage. Tu outfit desde el guardado.
- Editar preferencias: pasos 1 y 2 con la prenda que habla como sticker; [elegir un estilo](evidence/ios-onboarding-estilos-iphone17pro.jpg) lo convierte en sticker con «✓».
- [Armar outfit](evidence/ios-compositor-iphone17pro.jpg): mesa fija con huecos, palomita en la prenda elegida y pie fijo.

`pnpm typecheck`, `pnpm lint`, `pnpm format:check` y `pnpm test` (102 pruebas) aprobados tras los arreglos. En Expo web a 375 × 812, Hoy y Cambiar conservan sus puntos y la hoja no cambia.

Observado: si se toca justo mientras una hoja se abre o se cierra, el toque no hace nada; visto solo con toques automáticos sin pausa.

Sin verificar: Android, un iPhone real, la bienvenida del primer arranque (necesita una instalación sin datos), los pasos 3 y 4 del onboarding, Combínala, Medianoche y los demás temas, elegir o tomar foto y quitar fondo, Reducir movimiento, VoiceOver y Dynamic Type.

## 10/11/2026 — Resto de la revisión en iOS y animación del perchero

Mismo simulador y build que la entrada anterior (iPhone 17 Pro, iOS 26.5, Metro en `localhost:8093`), con el clóset que ya tenía. No se guardó nada; el tema se cambió a Medianoche para la revisión y se devolvió a Lino.

Comprobado:

- [Combínala](evidence/ios-combinala-iphone17pro.jpg): prenda elegida con la etiqueta invertida y deslizar entre las dos ideas dentro de la hoja.
- Onboarding en modo edición, paso 3 (colores) y paso 4 (primer outfit con ropa del clóset, sin etiqueta de ejemplo, y carrusel de temas).
- Medianoche: [paso 4](evidence/ios-onboarding-primer-outfit-medianoche-iphone17pro.jpg) y [Hoy](evidence/ios-hoy-medianoche-iphone17pro.jpg), con el borde claro de los stickers sobre fondo oscuro.

La persona reportó que en su teléfono la animación de la ropa en el clóset «no queda bien». Dos cambios, a partir de lo visto en el simulador y en los registros:

1. **Perchero.** La animación recalculaba el ancho de cada prenda en JavaScript en cada cuadro. Ahora el giro y el desplazamiento son transformaciones con el driver nativo. Al hacerlo, el botón dentro de la vista animada dejó de recibir toques en iOS; se sacó a una vista aparte y volvió a responder. Comprobado con el clóset de prueba «Ejemplo» en iOS y con el clóset de ejemplo en Expo web: elegir otra prenda la gira al frente y actualiza la ficha.
2. **Sombra de los stickers.** iOS avisaba, por cada sticker, de que no podía calcular la sombra de forma eficiente. Los stickers ahora se rasterizan en iOS. A la vista se ven igual de nítidos, con borde y sombra.

La persona confirmó después que se refería al perchero. Con la animación ralentizada a 40 s en el simulador se vio la causa de que se viera mal: las prendas a cada lado de la elegida miraban hacia ella, así que al elegir otra todas las de en medio se volteaban pasando de frente y [se encimaban a medio giro](evidence/ios-perchero-medio-giro-antes-iphone17pro.jpg).

3. **Un solo sentido.** Todas las prendas cuelgan giradas hacia el mismo lado. Al elegir otra giran solo la que sale y la que entra; [las de en medio se deslizan de canto](evidence/ios-perchero-medio-giro-iphone17pro.jpg). Comprobado a cámara lenta en dos momentos del recorrido; la duración volvió a 320 ms.

`pnpm typecheck`, `pnpm lint`, `pnpm format:check` y `pnpm test` (102 pruebas) aprobados.

Sin verificar: cómo se ve y qué tan fluida va en el teléfono de la persona, porque un simulador no mide fluidez; el aviso de iOS sobre la sombra sigue apareciendo aunque el sticker esté rasterizado, así que tampoco sirve de confirmación. Tampoco Android, un iPhone real, la bienvenida del primer arranque, los temas Papel, Salvia, Chicle y Malva, elegir o tomar foto, Reducir movimiento, VoiceOver ni Dynamic Type.

## 10/11/2026 — Clima y ocasión más corta y clóset sin perchero

Tras probar en su teléfono, la persona pidió simplificar Clima y ocasión, quitar las referencias a Open-Meteo, retirar el perchero de Mi clóset y dijo no entender el selector «Actual, Peor caso, 400…».

- **Clima y ocasión**, según [la guía](diseno-personalizacion.md#las-hojas): ocasión primero, pestañas Automático/Manual, temperatura con botones en lugar de campo de texto, y sin ciudad manual ni estación, que no influían en ninguna sugerencia. El documento guardado no cambia de forma y conserva esos dos valores.
- **Open-Meteo**: se quitó de la hoja y del estado del clima en Hoy. Queda un enlace en Mi estilo → Almacenamiento, porque la licencia de los datos pide crédito.
- **Mi clóset**: el clóset de ejemplo usa el mismo álbum de stickers que la ropa propia. Se borraron `ClosetRail.tsx`, `HangingGarment.tsx` y los dibujos teñidos que solo usaba el perchero; el fondo de puntos pasó a `Dots.tsx`.
- **Selector de prueba**: es una herramienta de desarrollo que una app publicada no muestra. Ahora está plegado en una etiqueta «Prueba: Actual» y, al abrirlo, dice que es solo de desarrollo.

`pnpm typecheck`, `pnpm lint`, `pnpm format:check` y `pnpm test` (102 pruebas) aprobados.

Expo web a 375 × 812 en `127.0.0.1:8093`: hoja en [Manual](evidence/clima-ocasion-manual-web-375.jpg), sin desplazamiento; subir y bajar la temperatura; Automático sin ciudad, buscar «Puebla», elegirla y ver [la fila de ciudad y la línea de respaldo](evidence/clima-ocasion-automatico-web-375.jpg); cerrar sin aplicar. [Clóset de ejemplo como álbum](evidence/closet-ejemplo-album-web-375.jpg), selector de prueba plegado y abierto, y enlace de crédito presente en Mi estilo.

Simulador iPhone 17 Pro (iOS 26.5): [hoja en Manual](evidence/ios-clima-ocasion-iphone17pro.jpg); mantener pulsado «+» sube la temperatura de forma continua y se detiene al soltar; el interruptor de lluvia quedó centrado tras un ajuste; se cerró sin aplicar.

Sin verificar: aplicar un cambio de clima automático y ver el estado en Hoy, **Usar mi ubicación** dentro de la hoja nueva, la línea de respaldo desplegada, el clóset de ejemplo y el selector de prueba en iOS, Medianoche y los demás temas, un teléfono real, Android, VoiceOver y teclado.

## 10/11/2026 — Agregar prenda con stickers y muestras

El formulario sigue [la guía](diseno-personalizacion.md#agregar-prenda): la categoría se elige con los dibujos como stickers, los colores con muestras, y el nombre pasa a Más detalles. Sustituye seis chips de categoría, doce de color con texto y un campo de nombre a la vista. Lo que se guarda no cambia.

`pnpm typecheck`, `pnpm lint`, `pnpm format:check` y `pnpm test` (102 pruebas) aprobados.

Expo web a 375 × 812 en `127.0.0.1:8093`: [formulario nuevo](evidence/agregar-prenda-stickers-web-375.jpg); elegir Calzado cambia el sticker de la vista previa; guardar sin color muestra «Elige al menos un color.»; elegir rojo y blanco los marca y la etiqueta dice «Calzado · rojo y blanco»; Más detalles se despliega; cerrar con cambios pregunta y descartar cierra sin guardar.

Simulador iPhone 17 Pro (iOS 26.5): bajo la vista previa, [foto, categoría, colores y Más detalles caben en una pantalla](evidence/ios-agregar-prenda-iphone17pro.jpg); elegir categoría y color los marca; cerrar y descartar no guarda nada.

Sin verificar: escribir el nombre dentro de Más detalles con el teclado en iOS, editar una prenda existente, elegir o tomar foto, Medianoche y los demás temas, un teléfono real, Android, VoiceOver y teclado.

## 10/11/2026 — Mi estilo sin ajustes; hoja Ajustes

Mi estilo queda en lo que describe a la persona, según [la guía](diseno-personalizacion.md#mi-estilo-como-tablero): estilos, guardados y colores. Tema, Vista, Explicaciones, Vibración, la espera para repetir una prenda y el aviso de datos pasan a la hoja **Ajustes**, que se abre con un botón junto al título. El aviso de almacenamiento baja de cinco frases a tres y conserva el crédito de Open-Meteo. Lo que se guarda no cambia.

`pnpm typecheck`, `pnpm lint`, `pnpm format:check` y `pnpm test` (102 pruebas) aprobados.

Expo web con ventana de 375 × 812 en `127.0.0.1:8093` (capturas reducidas por el panel): [Mi estilo](evidence/mi-estilo-sin-ajustes-web-375.jpg) y [la hoja](evidence/ajustes-hoja-web-375.jpg) en Lino; elegir Medianoche cambia la app con la hoja abierta y se revisó Mi estilo en ese tema; elegir 7 días quedó en el documento local (versión 3, mismas prendas y guardados); se devolvieron Lino y 3 días; Escape cierra la hoja; consola sin errores.

Simulador iPhone 17 Pro (iOS 26.5): Mi estilo con el botón junto al título y [la hoja Ajustes](evidence/ios-ajustes-iphone17pro.jpg) hasta el final, con Vibración visible; se cerró sin cambiar nada.

Sin verificar: cambiar un ajuste en iOS, abrir el enlace de crédito, Papel, Salvia, Chicle y Malva, un teléfono real, Android, VoiceOver, teclado y texto ampliado.

## 10/11/2026 — Hoy: menos cosas bajo el botón

Bajo **Hoy me lo puse** había un botón «Otra vuelta», un botón «Elegir con IA» y, con clima automático, un bloque fijo con ciudad, sensación, precipitación, hora del dato y un botón «Actualizar clima». Ahora, según [la guía](diseno-personalizacion.md#hoy-como-mesa-de-stickers): Otra vuelta es una fila con la prenda como sticker; Elegir con IA es un enlace de texto; y el clima solo aparece cuando falta el dato, en una línea con **Actualizar**. La píldora del título sigue diciendo «manual» cuando se usa el respaldo. No cambian las sugerencias ni lo que se guarda.

`pnpm typecheck`, `pnpm lint`, `pnpm format:check` y `pnpm test` (102 pruebas) aprobados.

Expo web a 375 × 812 en `127.0.0.1:8093`, con dos prendas del clóset de ejemplo marcadas para usar más y luego desmarcadas: la fila Otra vuelta abre Combínala con el Vestido blanco fijo; Elegir con IA con el servidor local apagado pasa a «No se pudo consultar la IA.» y se puede reintentar; con Automático en Puebla y las llamadas al servicio de clima bloqueadas desde la consola, la píldora dice «22° manual» y aparece [el aviso con Actualizar](evidence/hoy-bajo-el-boton-sin-clima-web-375.jpg); al desbloquearlas y pulsar Actualizar, la píldora pasa a 24° sin «manual» y el aviso desaparece. [Medianoche con dato reciente](evidence/hoy-bajo-el-boton-medianoche-web-375.jpg). El origen de pruebas volvió a Lino, clima manual y sin prendas marcadas.

Simulador iPhone 17 Pro (iOS 26.5): con clima manual y sin prenda marcada, la pantalla termina en el botón principal. Se marcó «Quiero usarla más» en el Vestido blanco de ejemplo desde el formulario nuevo: [aparece la fila Otra vuelta](evidence/ios-hoy-otra-vuelta-iphone17pro.jpg) y abre Combínala; después se desmarcó y la fila desapareció. De paso quedó comprobado editar una prenda existente con el formulario de stickers y muestras.

Sin verificar: el aviso de clima en Medianoche y en iOS, Elegir con IA con el servidor encendido y en iOS (necesita `EXPO_PUBLIC_AI_API_URL`), Otra vuelta con una foto propia, Papel, Salvia, Chicle y Malva, un teléfono real, Android, VoiceOver, teclado y texto ampliado.

## 10/11/2026 — Revisión de Papel, Salvia, Chicle y Malva

El rediseño de stickers se había revisado en Lino y Medianoche. En los otros cuatro temas los contrastes de texto ya estaban cubiertos por test, y los de puntos, bordes y superficies calculados dan lo mismo que en Lino (entre 1,1 y 1,4), así que la revisión fue visual. Salieron tres cosas:

1. **Marca de los stickers de palabra.** El «✦» y el «✓» iban siempre en el café rojizo de Lino; en Chicle, Salvia y Papel era el único elemento de ese color en la pantalla. Ahora usan el rol `stickerMark` de cada tema. El papel y la palabra no cambian.
2. **Fila de temas en Ajustes.** Abría siempre en Lino, de modo que con Chicle o Malva el tema en uso quedaba fuera de la vista. Ahora abre en el tema elegido.
3. **Interruptores en web.** Apagado no se veía el riel y encendido el botón era verde azulado en cualquier tema. Los seis interruptores usan ahora un componente compartido; en el teléfono no cambia nada.

No se tocó ninguna paleta. Los dibujos de las prendas siguen en su tinta verde en todos los temas, como establece [la guía](diseno-personalizacion.md#hoy-como-mesa-de-stickers).

`pnpm typecheck`, `pnpm lint`, `pnpm format:check` y `pnpm test` (103 pruebas, una nueva para lo que se escribe sobre papel de sticker) aprobados.

Expo web a 375 × 812 en `127.0.0.1:8093`. Chicle: Hoy, Mi clóset, Mi estilo, Colores, Ajustes, Agregar prenda y Clima y ocasión. Papel y Salvia: Hoy y Mi estilo. Malva: Hoy y los pasos 1 y 2 de Editar preferencias. Después de los cambios: [Mi estilo en Chicle](evidence/temas-mi-estilo-chicle-web-375.jpg) con la marca en su rosa, [Ajustes en Chicle](evidence/temas-ajustes-chicle-web-375.jpg) abierto en su tema y con el interruptor corregido, el interruptor de lluvia apagado con riel visible, y Medianoche con la marca sin cambio y la fila abierta en su tema. El origen de pruebas volvió a Lino.

Simulador iPhone 17 Pro (iOS 26.5): se eligió Chicle en Ajustes, se cerró y [al reabrir la fila ya estaba en Chicle](evidence/ios-ajustes-chicle-iphone17pro.jpg); después se devolvió a Lino.

Sin verificar: la marca en su nuevo color en iOS (el clóset del simulador no tiene estilos elegidos), Papel, Salvia y Malva en iOS, las demás hojas en Papel, Salvia y Malva, un teléfono real, Android, VoiceOver, teclado y texto ampliado.

## 10/11/2026 — Los stickers se asientan al aparecer

Cada sticker llega un poco más grande y girado y se asienta, según [la guía](diseno-personalizacion.md#hoy-como-mesa-de-stickers): en la mesa de Hoy y las hojas que la reutilizan, en los primeros doce del álbum y al elegir una prenda en Armar outfit. Es la única animación nueva; no cambia disposición, toques ni datos.

`pnpm typecheck`, `pnpm lint`, `pnpm format:check` y `pnpm test` (103 pruebas) aprobados.

Para verlo a medio camino se alargó la duración a 40 s en la copia de trabajo y después se devolvió a 280 ms. Expo web a 375 × 812 en `127.0.0.1:8093`: [Hoy a medias](evidence/stickers-entrada-a-medias-web-375.jpg), con los tres stickers girados y translúcidos, y el álbum de Mi clóset a medias con los nombres ya en su sitio. A velocidad real: Hoy termina igual que antes y en Armar outfit elegir una prenda y cambiarla por otra deja el sticker asentado en su hueco. El almacenamiento del panel del navegador apareció vacío al empezar, así que el origen de pruebas se rehízo con el onboarding y el clóset de ejemplo; de paso se recorrieron la bienvenida y los cuatro pasos.

Simulador iPhone 17 Pro (iOS 26.5): [Hoy a medias](evidence/ios-stickers-entrada-a-medias-iphone17pro.jpg) con el driver nativo; a velocidad real, tocar un sticker ya asentado abre su hoja Cambiar.

Sin verificar: Reducir movimiento activado, la fluidez real en un teléfono (el simulador no la representa), el álbum y Armar outfit en iOS, un clóset de 400 prendas en el teléfono, Android, VoiceOver y teclado.

## 10/11/2026 — Auditoría de texto en toda la app

Se aplicó a todas las pantallas y hojas el criterio con el que se simplificó Clima y ocasión, ahora escrito en [la guía](diseno-personalizacion.md#texto-e-ilustraciones). No cambia el dominio, lo que se guarda ni ningún aviso de privacidad.

| Dónde | Antes | Ahora |
|---|---|---|
| Onboarding, paso 4 | Temas, Vista, Explicaciones y Vibración; «El ejemplo contiene prendas ficticias.»; «Datos solo en este dispositivo.» | Solo **Tema**. El ejemplo sigue identificado en la etiqueta del collage y en el botón; la frase de datos ya está en la bienvenida y en Ajustes. |
| Colores (onboarding y Mi estilo) | «Elegir un color lo quita del otro grupo.» | Se quitó; cada muestra ya dice «Lo evitas» o «Te gusta». |
| Editor · foto | «Se mostrará sin fondo. La foto original se conserva.» + **Usar original** | Solo el botón **Usar la foto con fondo**. |
| Editor · analizar | Aviso de envío a OpenAI + «Es opcional; puedes completar los datos a mano.»; durante el análisis, «Puedes seguir editando a mano. El análisis no cambiará el formulario.» | Queda el aviso de envío, completo. Durante el análisis, solo **Cancelar análisis**. |
| Editor · revisar análisis | «Todavía no se aplicó al formulario. Corrige lo que haga falta.» y, al pie, «Aplicar reemplaza nombre, categoría y colores. Después debes guardar la prenda.» | «Corrige lo que haga falta antes de aplicarlo.» |
| Editor · Más detalles | «Afinan las sugerencias. Puedes dejarlos como están.» | Se quitó. |
| Cambiar | «En lugar de X. Solo prendas disponibles, sin los colores que evitas.» | «En lugar de X.» Sin opciones: «No hay otra disponible sin los colores que evitas. Agrega una en Mi clóset.», y la parte de los colores solo si la persona evita alguno. |
| Combínala | «X se queda. Toca otra prenda para cambiarla.» | «X se queda.» |
| Tu outfit (guardado) | «Guardado con los detalles originales. Revisa disponibilidad y clima antes de usarlo.» | «Guardado tal como estaba; no considera el clima de hoy.» La disponibilidad se sigue comprobando al confirmar el uso. |
| Hoy sin ideas | Mensaje + «Agrega ropa o ajusta tus gustos y armo otros.» + dos botones | Mensaje + los dos botones, que ya dicen eso. |
| Aviso al elegir el ejemplo | «Listo, ya puedes ver el clóset de ejemplo. Quítalo cuando agregues tu ropa.» | «Listo, este es el clóset de ejemplo.» |
| Colorimetría y Cambiar mi estilo | Dos frases de presentación | Una; «Tu foto no sale del teléfono» se conserva. |

Revisados y sin cambio: bienvenida, pasos 1 a 3, Hoy, Mi clóset y su vacío, Ajustes, Clima y ocasión, Armar outfit, los consejos de la selfie, el aviso de ubicación y los errores de carga y guardado.

`pnpm typecheck`, `pnpm lint`, `pnpm format:check` y `pnpm test` (103 pruebas) aprobados.

Expo web a 375 × 812 en `localhost:8093`, con un origen recién creado: [paso 4 de primera vez](evidence/onboarding-paso4-solo-tema-web-375.jpg), elegir el clóset de ejemplo, Cambiar con y sin opciones, Colores sin la nota, un outfit guardado con su aviso de una línea y el editor de una prenda existente. Simulador iPhone 17 Pro (iOS 26.5): Hoy abre y la hoja Cambiar muestra «En lugar de Camisa de mezclilla.» sobre el álbum.

Sin verificar: los textos del análisis de foto y su revisión (hace falta el servidor local con clave), quitar fondo y **Usar la foto con fondo** (necesita una foto propia en el teléfono), Combínala, Hoy sin ideas, la colorimetría, el paso 4 en iOS, un teléfono real, Android y VoiceOver.

## 10/11/2026 — «Así me visto» con su propia hoja

La auditoría de texto encontró que **Así me visto** abría los cuatro pasos del onboarding solo para cambiar los estilos. Ahora abre una hoja con esos estilos, según [la guía](diseno-personalizacion.md#mi-estilo-como-tablero). **Cambiar mi estilo** deja de repetirlos y queda en el objetivo y la colorimetría; antes permitía más de tres estilos objetivo y ahora aplica el mismo límite que el onboarding (un objetivo guardado con más se conserva y solo deja quitar). El recorrido completo sigue disponible en **Ajustes → Volver a personalizar**. No cambia el formato de los datos.

`pnpm typecheck`, `pnpm lint`, `pnpm format:check` y `pnpm test` (103 pruebas) aprobados.

Expo web a 375 × 812 en `localhost:8093`: [hoja Así me visto](evidence/asi-me-visto-hoja-web-375.jpg) con tres elegidos y el aviso al intentar un cuarto; Guardar deja Urbano y Relajado en el tablero y en el documento local (versión 3, mismas prendas y guardados). Cambiar mi estilo cabe en una pantalla; elegir Clásico y guardar cambia solo el objetivo. [Ajustes](evidence/ajustes-volver-a-personalizar-web-375.jpg) → Volver a personalizar abre el paso 1 y cerrarlo no cambia nada.

Simulador iPhone 17 Pro (iOS 26.5): [la hoja Así me visto](evidence/ios-asi-me-visto-iphone17pro.jpg) abre desde el tablero; se cerró sin guardar.

Sin verificar: guardar estilos y Volver a personalizar en iOS, Cambiar mi estilo en iOS, un objetivo previo con más de tres estilos, un teléfono real, Android y VoiceOver.

## 11/11/2026 — Español e inglés

La app habla español e inglés según [ADR-012](adr/0012-idiomas-con-catalogos-tipados.md). Todo texto visible pasó a `src/i18n/es.ts` y `src/i18n/en.ts`. El dominio devuelve motivos, advertencias y problemas como códigos, y los adaptadores de clima, almacenamiento y análisis devuelven códigos de error. El documento sigue en versión 3: `appearance.language` es opcional y los motivos se siguen guardando como texto. Se añadió `expo-localization` ~58.0.5 con `npx expo install`.

`pnpm typecheck`, `pnpm lint`, `pnpm format:check` y `pnpm test` (107 pruebas) aprobados. Las pruebas nuevas comprueban que cada motivo y advertencia del recomendador se dice en ambos idiomas, que los motivos guardados antes en español se siguen leyendo, que el catálogo inglés tiene la misma forma que el español, que el idioma elegido se guarda y uno desconocido es un error recuperable, la ciudad en el idioma pedido, `Accept-Language` en el servidor y el motivo del rechazo en el cliente. `npx expo export --platform all` generó los bundles web, iOS y Android.

Expo web en `localhost:8093`, con un origen sin datos y el navegador en `es-419`: la bienvenida, los cuatro pasos y Hoy con el clóset de ejemplo salen igual que antes en español, incluidos los motivos. En [Ajustes → Idioma](evidence/idioma-ajustes-ingles-web-375.jpg), English cambia toda la app al momento. En inglés a 375 × 812 se recorrieron Mi estilo, Ajustes, Hoy con y sin prendas, Mi clóset vacío, Agregar prenda (error de color, nombre sugerido, Más detalles y descartar) y los cuatro pasos de Volver a personalizar, con el ejemplo del primer outfit nombrado en inglés. Automático regresó a español y quitó el campo del documento.

Simulador iPhone 17 Pro (iOS 26.5, idiomas `es-419` y `en-MX`): se recompiló la build de desarrollo con `npx expo prebuild --platform ios` y `npx expo run:ios --no-bundler`; CocoaPods necesitó `LANG=en_US.UTF-8`. El proyecto generado incluye `es.lproj` y `en.lproj`. La app abre contra Metro en 8093 con el clóset guardado intacto y en español. Elegir English en [Ajustes](evidence/ios-idioma-ajustes-ingles-iphone17pro.jpg) cambia la app; [Hoy](evidence/ios-hoy-ingles-iphone17pro.jpg) muestra los motivos en inglés y la fecha con la región `en-MX` («Wednesday, 11 November»). Los nombres del clóset de ejemplo siguen en español porque se guardaron así. Automático regresó a español.

Sin verificar: Android, los permisos nativos en inglés, el idioma del sistema en un teléfono, el análisis de foto con el servidor y el backend aparte, la colorimetría y Combínala en inglés, la bienvenida en inglés, Medianoche en inglés y VoiceOver con un texto en otro idioma.

## 16/11/2026 — Agregar prenda desde la cámara

**Agregar prenda** abre ahora una sola pantalla que cambia de estado ([`src/components/capture/`](../src/components/capture/)): la cámara a pantalla completa con la frase «Ponme sobre un fondo liso»; la foto con **Soy** (categoría) y **Mi color**; y «Ya estoy en tu clóset» con Combínala, Agregar otra prenda y Editar detalles. La foto se copia al guardar, no al disparar. El nombre se sugiere y la ocasión empieza en día a día, como en el formulario. **Sin foto** abre el formulario de siempre, que también sigue siendo el editor de una prenda guardada, con quitar fondo y Analizar foto. Combínala es la acción principal solo cuando hay al menos otras dos prendas disponibles. El permiso de cámara se pide al tocar **Permitir cámara**, no al abrir la pantalla. No cambia el formato de los datos.

Se añadió `expo-camera` fijada en 58.0.13, sin micrófono ni lector de códigos en `app.json`. `npx expo install` eligió 58.0.14, pero esa build se cerraba al arrancar en iOS: pide una función de `expo-modules-core` posterior a la 58.0.27 que usa el proyecto. Al actualizar `expo`, quitar la fijación y volver a `npx expo install expo-camera`. El selector del sistema (`expo-image-picker`) se conserva para la galería, el editor y la colorimetría.

`pnpm typecheck`, `pnpm lint`, `pnpm format:check` y `pnpm test` (128 pruebas) aprobados. La prueba nueva comprueba que una prenda creada desde la cámara es válida para el formulario y para el documento en las seis categorías y en ambos idiomas. `npx expo export --platform all` generó los bundles. `npx expo install --check` señala nueve dependencias con versión distinta a la esperada; ninguna cambió en esta entrega.

Expo web a 375 × 812 en `localhost:8093`, con un origen sin datos, el clóset de ejemplo y el tema Lino: la pantalla sin permiso muestra Permitir cámara, Elegir foto y Sin foto; con una imagen sintética entregada al selector por script, guardar sin color muestra «Elige al menos un color.», y con Azul la prenda aparece en el clóset como «Parte de arriba · azul» y Combínala abre la hoja con esa prenda fija.

Simulador iPhone 17 Pro (iOS 26.5), build de desarrollo recompilada con `npx expo prebuild --platform ios` y `npx expo run:ios --no-bundler`, contra Metro en 8093 y con la app en inglés: arranca con el clóset guardado intacto; Add item abre la pantalla sin permiso con Allow camera, Choose photo y No photo dentro de las áreas seguras; Choose photo abre el selector del sistema y una foto de muestra llega a la pantalla con I am y My color. Se cerró sin guardar para no añadir prendas de prueba a ese clóset.

Sin verificar: la cámara en vivo en cualquier plataforma (vista previa, disparo, permiso permitido, denegado y bloqueado; el simulador no tiene cámara), guardar y la pantalla final en iOS, Android, un teléfono real, Repetir foto, Agregar otra prenda, Editar detalles y Sin foto, el error de escritura en la pantalla final, un clóset con menos de tres prendas, los temas distintos de Lino, pantallas más bajas que 812 y VoiceOver.

## 5/12/2026 — Probador con ropa propia, flujo simulado

Segunda entrega del [plan del probador](plan-probador.md), con el rediseño «el espejo» del mismo día: tu foto a pantalla completa, hasta dos chamarras elegidas de entrada, una sola confirmación, una espera que muestra tu foto y una comparación que termina en «Me pongo esta». Vive en [`src/screens/TryOnFlow.tsx`](../src/screens/TryOnFlow.tsx) y [`src/components/try-on/`](../src/components/try-on/). **No hay generación de imágenes.** En desarrollo responde una simulación que devuelve la misma foto con la ficha de la prenda encima y la etiqueta «Simulación»; nada sale del teléfono. Fuera de desarrollo `tryOnRoute` no devuelve ruta y no aparece ninguna entrada. El envío real espera a [ADR-014](adr/0014-probador-con-foto-de-la-persona.md), que está en propuesta. No cambia el formato de los datos ni las dependencias.

Se entra desde la bienvenida («Probar con mi ropa»), desde una tarjeta en Hoy bajo la acción principal y desde el detalle de una capa con foto («Ver cómo me queda»). Con dos chamarras para comparar, la tarjeta pregunta por sus colores («¿Café o verde?»). Las fotos de la sesión van a la caché privada de la app y se borran al cerrar y al arrancar. Una petición cancelada, sin red o con tiempo agotado conserva su clave de operación para el reintento.

`pnpm typecheck`, `pnpm lint`, `pnpm format:check` y `pnpm test` (150 pruebas, 17 en [`tests/try-on.test.ts`](../tests/try-on.test.ts)) aprobados. Comprueban qué prendas se pueden probar; que las sugerencias respetan los colores excluidos y el orden de Hoy; que la foto va primero y se puede cambiar sin perder la elección; que se eligen dos como mucho; que nada se envía sin confirmar y una confirmación cubre ambas; que un segundo toque no inicia otra petición; que la primera imagen se puede abrir mientras llega la segunda; que cada imagen parte de la foto original; que una foto nueva descarta los resultados anteriores; que una respuesta tardía se ignora; qué errores conservan la clave; que ninguna foto del clóset cuenta como archivo de la sesión, y que ambos idiomas dicen cada error.

Expo web en `localhost:8093`, tema Lino a 375 × 812, con fotos de ejemplo de Unsplash entregadas al selector por script (no se guardaron en el repositorio): con un clóset de prueba escrito en ese origen, Hoy muestra la tarjeta «¿Café o verde?» bajo «Hoy me lo puse»; el probador abre en «Tu foto», pasa a «Elige hasta dos» con ambas chamarras marcadas 1 y 2, confirma una sola vez en «Modo de prueba», dos toques seguidos en «Simular resultado» inician una sola espera, y la comparación alterna entre «Mi foto» y cada chamarra, con «Lado a lado» y «Una a una». Añadir una tercera prenda fotografiada sustituye a la primera elegida y solo se confirma esa. Cancelar con una imagen ya hecha vuelve a la comparación. «Cambiar foto» muestra la foto actual con «Usar esta foto». «Me pongo esta» abre Combínala con esa prenda fija. Desde el detalle de una chamarra abre con solo esa elegida. Desde la bienvenida con el clóset vacío pide fotografiar una chamarra y al cerrar vuelve a la bienvenida sin tocar el documento. En Medianoche a 320 × 568 se revisaron Hoy, «Tu foto», «Elige hasta dos» y el error de `?tryon=quota` en la confirmación. El origen se dejó como estaba, sin prendas.

Simulador iPhone 17 Pro (iOS 26.5), build de desarrollo ya instalada contra Metro en 8093, app en inglés y clóset guardado: la tarjeta aparece en Hoy; «Your photo» muestra la guía de encuadre y a Chama; el selector del sistema entrega una foto de muestra; «Pick up to two» ofrece la capa propia con su foto; confirmación, espera y [comparación](evidence/ios-probador-comparar-simulacion-iphone17pro.jpg) funcionan, y «I’ll wear this one» abre Style it con esa prenda fija. Con el probador abierto había 1 archivo en `Library/Caches/try-on`; al cerrar, 0. El documento guardado siguió con sus 11 prendas, su conjunto y sus dos usos.

Sin verificar: generación real con cualquier modelo, costo y espera; la cámara (el simulador no tiene); permiso de cámara denegado y bloqueado; un teléfono real; Android; VoiceOver y texto grande; los temas Papel, Salvia, Chicle y Malva; cierre forzado a media sesión y la limpieza al arrancar; «Lado a lado», una segunda chamarra y la entrada desde la bienvenida en iOS; una foto apaisada; en web, el selector de archivos que no avisa al cancelar deja los botones de foto apagados hasta cerrar el probador. En el simulador, con el aviso de clóset de ejemplo, la tarjeta de Hoy queda a medias sobre la barra de pestañas y hay que desplazar.

## 5/12/2026 — Las fotos del clóset sobreviven a un cambio de contenedor

El documento guardaba la ruta absoluta de cada foto. En el simulador iPhone 17 Pro apuntaba al contenedor `F2A858AE…` mientras la app vivía en `15DBA87D…`: el archivo estaba en `Documents/wardrobe`, pero la prenda propia «Capa exterior · azul» mostraba el dibujo genérico. Ahora se guarda `wardrobe/<archivo>` y la ruta se resuelve al leer ([ADR-002](adr/0002-persistencia-local.md#referencia-de-las-fotos-corrección-del-5122026)); las rutas absolutas de documentos anteriores se resuelven igual. La versión del documento sigue en 3.

`pnpm typecheck`, `pnpm lint`, `pnpm format:check` y `pnpm test` aprobados, con 5 pruebas nuevas en [`tests/photo-refs.test.ts`](../tests/photo-refs.test.ts). Comprueban la ida y vuelta entre ruta absoluta de otro contenedor, referencia guardada y ruta del contenedor actual; que el documento convertido sigue siendo un v3 válido e idéntico salvo esas dos direcciones, también dentro de los conjuntos guardados; que un documento anterior se lee sin convertirlo antes; y que una data URI, una ruta fuera de `wardrobe`, un clóset vacío y las prendas sin foto no se tocan.

Simulador iPhone 17 Pro (iOS 26.5), build de desarrollo ya instalada contra Metro en 8093, con una copia previa del almacenamiento fuera del repositorio: al abrir con el código nuevo, «Capa exterior · azul» [muestra su foto](evidence/ios-closet-foto-recuperada-iphone17pro.jpg) en Mi clóset. El documento guardado pasó de la ruta absoluta a `wardrobe/1793213401060-mdpeps6nlka.jpg`, con las mismas 11 prendas, el mismo conjunto guardado y los 5 archivos de `Documents/wardrobe`. Tras cerrar y abrir de nuevo la app, la foto sigue ahí. En esa comparación aparece además un uso registrado a las 20:17:13 UTC (camisa de mezclilla, jeans y zapatos rojos), anterior a cargar el código nuevo y ajeno a este cambio.

Sin verificar: una actualización real por TestFlight o una reinstalación en un teléfono, Android, una prenda con recorte sin fondo (`cutoutUri`) en un dispositivo, y la lectura de un documento nuevo por una build anterior.


## 6/12/2026 — Probador con cuenta de Apple y cliente del backend

El titular eligió el inicio de sesión con Apple para las testers. La app ya tiene la cuenta opcional (`src/account/`), el cliente de `POST /api/try-ons`, la reducción de fotos en el teléfono y la cuenta en Ajustes ([detalle](integraciones.md#probador-con-cuenta)). Dependencias nuevas: `expo-apple-authentication`, `expo-secure-store`, `expo-crypto`, `expo-image-manipulator` (fijada en 58.0.15: la 58.0.16 cierra la app al arrancar por un símbolo de `ExpoModulesJSI` que `expo` 58.0.20 no tiene) y `@supabase/auth-js`, solo el cliente de autenticación.

`pnpm typecheck`, `pnpm lint`, `pnpm format:check` y `pnpm test` aprobados: 158 pruebas, 8 nuevas en [`tests/try-on-remote.test.ts`](../tests/try-on-remote.test.ts), con `fetch` simulado y valores sintéticos. Comprueban qué estado de `/api/status` cuenta como ruta, que cada envío lleva sesión, clave de operación y las dos fotos (la de la persona preparada una sola vez), que sin sesión o con una foto ilegible no se envía nada, el mapa de errores del API y si cada uno conserva la clave, red caída, tiempo agotado y cancelación, la configuración de la nube y la eliminación de cuenta.

Navegador, Expo web en 8093 a 1024 px: sin inicio con Apple, el probador sigue en simulación, con su aviso de siempre, y la app ya no consulta el backend.

Simulador iPhone 17 Pro (iOS 26.5), build de desarrollo recompilada con `xcodebuild` (`expo run:ios` pidió certificados de firma tras añadir el permiso de Sign in with Apple), contra el backend local de la rama `claude/probador-try-ons-087882` con el probador encendido y proveedor simulado, y un Supabase inexistente. La app leyó `/api/status`; la confirmación muestra el aviso del servidor de prueba y [«Continuar con Apple»](evidence/ios-probador-continuar-con-apple-iphone17pro.jpg) en lugar de Enviar. Al tocarlo, iOS pidió iniciar sesión con una cuenta de Apple en Configuración (el simulador no tiene ninguna); al cerrar ese aviso la app dijo «No se pudo iniciar sesión» y dejó reintentar. Como «foto de la persona» se usó un paisaje de la fototeca del simulador. El documento del clóset quedó idéntico al respaldo previo y no quedaron archivos en `try-on/` ni en la caché del manipulador.

Sin verificar: un inicio de sesión real (no hay proyecto de Supabase ni cuenta de Apple Developer, y la app firmada para el simulador no lleva el permiso), cualquier envío al API, la reducción de una foto real de 12 MP y que salga sin metadatos, eliminar la cuenta, la renovación de la sesión, un teléfono real, Android, VoiceOver y los otros temas. El botón de Apple muestra su texto en el idioma del sistema, no en el de la app.

## 8/12/2026 — Nombre Tenue, fantasma como marca, eliminar prenda y Hoy más limpio

La app se llama Tenue y su icono es un fantasma que se desvanece, con variante clara y oscura en iOS. La marca dentro de la app usa el mismo fantasma. Se puede eliminar una prenda desde su editor, con una confirmación que dice cuántos outfits guardados se van con ella. Un cambio de prenda hecho en Hoy se queda en la página de esa idea. En Hoy las prendas con foto van sin etiqueta de nombre, los puntos de página ya no llevan contador, Mi clóset no muestra la línea de conteo y los avisos flotantes duran 3,5 s en lugar de 6,5 s.

`pnpm typecheck`, `pnpm lint`, `pnpm format:check` y `pnpm test` aprobados: 165 pruebas, 7 nuevas en [`tests/closet-actions.test.ts`](../tests/closet-actions.test.ts). Comprueban que eliminar una prenda solo quita esa prenda y los guardados que la contienen, que el historial, las preferencias y el resto del clóset quedan iguales, que un clóset vacío se guarda y se lee, y que un cambio en Hoy ocupa el lugar de su idea salvo que repita otra página.

Navegador, Expo web en 8093 a 375 px, con el clóset de ejemplo en un almacenamiento separado: la bienvenida muestra «Tenue»; al cambiar los zapatos de la primera idea, la hoja se cierra y la idea muestra los botines sin salir de Hoy; al eliminar «Top negro» el clóset pasa de 10 a 9 prendas, también en el documento guardado, y aparece el aviso; el fantasma se ve en la cabecera del onboarding.

Simulador iPhone 17 Pro (iOS 26.5), build de desarrollo recompilada: el icono Niebla y el nombre «Tenue» aparecen en la pantalla de inicio, la app abre, y Hoy se ve sin etiquetas ni contador con el tema Chicle. Solo se miró: no se tocó nada que escriba en ese clóset.

Sin verificar: eliminar una prenda y cambiarla en Hoy en iOS o Android; el fantasma de la pantalla de carga en nativo; el icono Crepúsculo a la vista (la build lo incluye, pero la pantalla de inicio del simulador usa iconos claros); Android; un iPhone físico; lector de pantalla. En móvil, la foto de una prenda eliminada queda como archivo sin referencia.

## 9/12/2026 — Primera build para TestFlight, versión 1.0.0 y pantalla de arranque

La primera build de iOS en EAS falló al instalar dependencias: EAS usa pnpm 11, que rechaza los scripts de instalación sin decidir de `esbuild` y `unrs-resolver`. [pnpm-workspace.yaml](../pnpm-workspace.yaml) los deja apagados; la instalación se probó con pnpm 10, 11 y 12 en una copia del proyecto, sin cambios en el lockfile. La build 4 (0.1.0) terminó en EAS y el titular la subió a App Store Connect con `xcrun altool`, porque la cola de envíos de EAS iba en unos 59 minutos; quedó en «Procesando».

Después, la versión pasó a 1.0.0, la misma de la app creada en App Store Connect, y se añadió la pantalla de arranque con `expo-splash-screen` 58.0.11, fijada en la versión que trae el SDK. La pantalla se mantiene hasta que se lee el clóset guardado, con un límite de 4 s.

`pnpm typecheck`, `pnpm lint`, `pnpm format:check` y `pnpm test` aprobados (165 pruebas). Navegador, Expo web en 8093: la bienvenida abre igual. Simulador iPhone 17 Pro (iOS 26.5), build de desarrollo recompilada con `xcodebuild`: se instaló como app nueva (`mx.rafaleon.outfit`, clóset vacío) junto a la anterior, que conserva el clóset del titular; al cargar el bundle se ve el fantasma marino sobre el fondo hueso y luego la bienvenida de Tenue.

Sin verificar: la pantalla de arranque en una build de release (en desarrollo convive con la carga del bundle), en un iPhone físico y en Android.

## 9/12/2026 — Onboarding guiado por Tenue

El onboarding pasó de cuatro pasos con prendas que hablan (Tere, Cami, Chama, Teni) a cinco guiados por Tenue, el fantasma del icono, a partir de la maqueta aprobada por el titular: nombre, tema, ocasión, colores y con qué ropa empezar. Tenue toma el acento de cada tema y cambia de expresión. Los estilos se quedan en Mi estilo, y no se pregunta género ni ciudad. Los colores son tarjetas grandes del propio color. Mi clóset vacío muestra a Tenue con el primer paso, tres huecos y **+ Agregar prenda** con un borde que cambia de color. Guardar una prenda muestra las seis categorías con su dibujo y no elige ninguna por defecto. La colorimetría también habla con Tenue.

`pnpm typecheck`, `pnpm lint`, `pnpm format:check` y `pnpm test` aprobados (165 pruebas). [`tests/storage.test.ts`](../tests/storage.test.ts) ahora acepta el paso 4 guardado y rechaza 5 y -1.

Navegador, Expo web en 8093 a 375 px, con almacenamiento nuevo: bienvenida con Tenue terracota (Lino); paso 1 con nombre; paso 2, al elegir Medianoche, la pantalla y Tenue pasan a lavanda en el acto; paso 3 con las cinco ocasiones; paso 4 con las tarjetas de color; paso 5 con las dos tarjetas; **Con mi ropa** lleva a Mi clóset vacío, donde el borde del botón cambia de color (leído en tres momentos: lavanda, blanco y salvia). Se corrigió que los puntos del fondo se vieran encima de Tenue en web.

Simulador iPhone 17 Pro (iOS 26.5), build de desarrollo recompilada después de que el titular aceptara la licencia de Xcode 27.2, con un clóset de prueba vacío y el tema Medianoche: Mi clóset vacío con Tenue lavanda, los tres huecos y el botón con borde animado; el editor sin foto con la cuadrícula de seis categorías; las tarjetas de color en Mi estilo. No se repitió el onboarding en iOS para no borrar ese clóset.

Sin verificar: la pantalla de guardar prenda con una foto; el onboarding completo en iOS; Android; lector de pantalla.

## 10/12/2026 — Guardarropa de Tenue

Tenue se viste con 14 capas transparentes para 12 tipos de prenda; el [guardarropa de Tenue](guardarropa-tenue.md) explica cuáles y cuándo se usan, y los prompts quedan en [PROMPTS.md](../assets/garments/tenue-vestido/PROMPTS.md). El cuerpo sigue tomando el acento del tema y la ropa conserva su tela.

`pnpm typecheck`, `pnpm lint`, `pnpm format:check` y `pnpm test` aprobados (165 pruebas). Navegador, Expo web en 8093 a 390 px, con almacenamiento nuevo: en el paso de tema Tenue lleva la camisa de popelina; en **Agregar prenda → Sin foto → Más detalles**, al elegir Playera aparece Tenue con la playera blanca junto a los tipos. No se guardó ninguna prenda.

Sin verificar: las capas en el simulador o en un iPhone; las variantes por color (playera negra, vestido de mezclilla) dentro de la app; Android; lector de pantalla.

## 10/12/2026 — Niebla por defecto, último paso destacado y calzado opcional

Tras probar la build 1.0.0 (6) en TestFlight, el titular pidió un tema por defecto con Tenue en azul, una línea juguetona en la bienvenida, destacar **Con mi ropa** y que el calzado sea opcional. Se añadió el tema Niebla (el marino `#1D2D55` del icono sobre el hueso `#F4F2ED` del arranque), primero en la lista y por defecto en documentos nuevos; quien ya eligió tema lo conserva. La bienvenida suma «(Y pronto, mucho más. Palabra de fantasma.)». En el último paso, **Con mi ropa** lleva la insignia «Recomendado», a Tenue con camisa, un borde que cambia de color y «Que empiece la magia →»; el clóset de ejemplo queda como opción más discreta. El borde animado ahora pasa por el gris claro del tema para notarse también en Niebla. El calzado es opcional en el recomendador, el estilista y el compositor manual ([ADR-015](adr/0015-calzado-opcional.md)).

`pnpm typecheck`, `pnpm lint`, `pnpm format:check` y `pnpm test` aprobados (167 pruebas; nuevas: una base sin calzado sale sola y con calzado en el clóset siempre lo lleva; sin calzado no se avisa de lluvia en el calzado; Niebla cumple 4.5:1 en sus superficies).

Navegador, Expo web en 8093 a 390 px, con un almacenamiento nuevo de QA: la bienvenida y el paso de tema abren en Niebla con Tenue marino; el último paso muestra la tarjeta destacada y su borde pasa de marino a pizarra y a gris; Mi clóset vacío dice «0 de 2» con el calzado como opcional; con solo una parte de arriba y una de abajo sin foto, Hoy propone el outfit sin calzado.

Sin verificar: en iPhone; el borde con Reducir movimiento; Android; lector de pantalla. Queda pendiente la pregunta de estilo de vida (varias ocasiones), que el titular quiere explorar antes de cambiar lo que se guarda.

## 10/12/2026 — Rutina en el onboarding y plan del día en Hoy

Implementación de la especificación del titular ([ADR-016](adr/0016-rutina-y-plan-del-dia.md)). El paso 3 del onboarding pide la rutina con ocho actividades en una cuadrícula, cada una con Tenue vestido; Hoy cambia el plan desde su píldora, con la rutina primero y **Ver todos los planes**; Mi estilo suma **Mi rutina**. El plan solo vale en su fecha local, y [`useLocalDay`](../src/hooks/useLocalDay.ts) relee la fecha al volver al primer plano y a medianoche.

`pnpm typecheck`, `pnpm lint`, `pnpm format:check` y `pnpm test` aprobados (182 pruebas). [`tests/lifestyle.test.ts`](../tests/lifestyle.test.ts) cubre el mapeo a ocasiones, el orden y los duplicados de la rutina, fechas locales e imposibles, el plan del mismo día, el regreso días después (la boda del sábado no sigue el miércoles), la única actividad habitual (salvo Eventos), la migración desde cada ocasión, un clóset vacío, la ida y vuelta del documento, datos inválidos como error recuperable, que elegir un plan no toca rutina, prendas ni historial, y que los límites del recomendador se mantienen.

Navegador, Expo web en 8093 con un almacenamiento nuevo de QA, a 390 px en Niebla y español: el paso 3 sin selección ofrece **Continuar**; al marcar En casa, Ejercicio, Pendientes y Salidas cambia a **Así es mi semana** y se guarda la rutina. Con el clóset de ejemplo, Hoy abre en «Día a día»; la hoja muestra los cuatro planes y, al expandir, los ocho; elegir Eventos cambia la píldora y el outfit (vestido), guarda el plan con la fecha de hoy, deja la rutina igual y no registra uso. Al recargar sigue Eventos; con la fecha del plan movida al sábado anterior, Hoy vuelve a «Día a día» sin preguntar. Mi rutina muestra la misma selección. A 320 px en Medianoche e inglés, la hoja y el estado seleccionado se leen bien; cerrar sin guardar no cambia el plan.

Sin verificar: el cambio de día con la app abierta a medianoche y al volver de segundo plano (solo hay pruebas de las funciones puras); el simulador o un iPhone; VoiceOver y texto grande; Android. La burbuja de Hoy («Vamos bien para…») sigue nombrando la ocasión, no el plan.
