# Tenue

El nombre visible es Tenue desde el 8/12/2026. El identificador de la app es `mx.rafaleon.outfit`. El repositorio, el `slug` y la clave de datos conservan el nombre anterior, Arma tu outfit.

App para elegir qué ponerse con la ropa del propio clóset. Es un proyecto individual para aprender desarrollo móvil y comprobar si las sugerencias ayudan en el día a día.

La [visión de Tenue](docs/vision.md) explica cómo podría crecer a partir del clóset y qué preguntas guían las decisiones de producto y marca.

**Entrega 01 E · UI aprobada el 22/12/2026.** El recorrido privado de [¿Lo compro? y marketplace](docs/marketplace/README.md) reúne entrada en tienda física y online, captura y espejo. La maqueta aprobada está en [`scripts/marketplace/approved.html`](scripts/marketplace/approved.html). Sigue siendo una simulación, sin compras ni ventas reales. Ejecuta `pnpm qa:review` y `pnpm qa:docs` para sus controles; el [contrato de revisión](docs/design-review.md) y la [definición de terminado](docs/definition-of-done.md) separan aprobación visual, comprobaciones y autorización de publicación. La revisión 01 D queda como antecedente.

**Estado:** prototipo funcional de Expo con datos locales. El clóset funciona sin cuenta ni respaldo en la nube. Las versiones con IA remota pueden pedir una sesión de Apple para analizar prendas o usar el probador. También hay un servidor local opcional para analizar prendas. La utilidad del producto y la disposición a pagar todavía no se han validado.

## Qué puedes hacer

**¿Lo compro? en desarrollo y en el perfil de [beta para iPhone](docs/prueba-iphone.md#compra-y-tallas-en-testflight).** Tiene su propia pestaña. Se toma una foto o se elige una captura y la primera respuesta es la persona con la prenda puesta, en tres vistas: dos con ropa de su clóset y una con lo que ya lleva en su foto. Si falta la categoría o el color, se pide solo eso. **Con otra ropa** trae más vistas y **Comparar** pone dos al lado. El Espejo exige una ruta real activa, sesión, una foto propia y un permiso que se pide una sola vez y se retira en Ajustes. Sin eso, o sin un recorte limpio, se muestra la combinación con ropa del clóset, con el recorte o un dibujo identificado y nunca con la captura completa. Consulta [alcance y límites](docs/marketplace/README.md#integración-en-desarrollo).

**Tallas en la prueba de compra.** La talla es voluntaria dentro de ¿Lo compro?, la marca es opcional y ninguna talla disponible en una captura se toma como talla probada. Una etiqueta de cámara legible puede proponer una talla después de tocar **Me la probé en tienda**. Corregirla y guardar el ajuste son decisiones de la persona. El historial se abre desde **¿Lo compro? → Mis tallas**. Las ideas guardadas quedan con su foto y sus vistas en la misma pestaña, y pasan al clóset al tocar **Ya la compré** ([ADR-023](docs/adr/0023-ideas-de-compra-guardadas.md)). La lectura y el recorte locales requieren una build Debug compatible o la beta `testflight-shop` y siguen sin validación en iPhone. La [guía](docs/marketplace/tallas.md) distingue estas capacidades de la demo web simulada.

- Conocer a Tenue en la [bienvenida y los cinco pasos](docs/diseno-personalizacion.md#bienvenida-y-cinco-pasos-con-tenue). El fantasma reacciona a tu nombre, cambia con el tema, se viste según tus actividades y muestra tus colores. Puedes omitir las preguntas y elegir con qué ropa empezar.
- Usar la app en español o en inglés: sigue el idioma del teléfono, o elige uno en **Ajustes → Idioma** ([ADR-012](docs/adr/0012-idiomas-con-catalogos-tipados.md)).
- Activar o desactivar la vibración en móvil; las transiciones respetan Reducir movimiento.
- Del 1 al 25 de diciembre aparece [Nochebuena](docs/diseno-personalizacion.md#nochebuena). En **Mi estilo → Ajustes** se puede apagar la temporada y, en iPhone, elegir si el ícono sigue esas fechas.
- Personalizar la apariencia con los temas Niebla (por defecto), Lino, Papel, Medianoche, Salvia, Chicle y Malva, vista Amplia o Compacta y explicaciones opcionales.
- Agregar prendas con lo esencial (categoría y colores; foto y nombre opcionales) y ajustar en **Más detalles** tipo, estampado y corte (opcionales; el tipo depende de la categoría), ocasiones, abrigo, lluvia y estilos. Editar también la disponibilidad, o eliminar una prenda: se van con ella los outfits guardados que la usan, y lo avisa antes.
- Obtener hasta tres sugerencias con clima automático de Open-Meteo o clima manual, y el plan del día (En casa, Ejercicio, Salidas…), que dura solo ese día; cambiar una prenda o pedir otra combinación.
- Probar alternativas sin perder de vista el conjunto en Hoy. **Deshacer** vuelve a la pieza anterior. Cerrar el selector conserva la combinación, sin guardarla ni registrar uso.
- Armar conjuntos por categorías, guardarlos y registrar cuándo los usaste. **Mi estilo** abre los guardados y las preferencias por separado. El recuento de **Ajustes → Tus datos** explica qué suma un uso.
- Explorar **Mi clóset** por estantes de prendas, abrir los outfits guardados y pasar al Espejo. [Revisión de las siete pantallas](docs/evidence/siete-pantallas/README.md).
- En iOS 17+ con la build de desarrollo, **Quitar fondo** recorta la foto de una prenda en el teléfono y conserva la original ([ADR-006](docs/adr/0006-recorte-de-fondo-en-dispositivo.md)).
- Conservar el clóset, preferencias, fotos y uso en el dispositivo. Puedes empezar con ropa propia o elegir una demo identificada como ejemplo, con fotos de prendas recortadas ([créditos](assets/demo/README.md)).

Las ilustraciones son dibujos genéricos; en Hoy, las prendas se muestran como stickers: su foto recortada o, si no tiene, ese dibujo. Puedes analizar una foto con IA para proponer nombre, categoría y colores, y si se ven, tipo, estampado y corte: revisas y confirmas la propuesta antes de incorporarla al formulario, y guardas la prenda por separado. Los demás atributos siguen siendo manuales.

Desde **Mi clóset**, abre una prenda guardada y toca **Combínala**. La app propone hasta dos conjuntos con esa pieza fija y el contexto de Hoy. Puedes cambiar las demás prendas, guardar o registrar el uso. Si falta una categoría, puedes agregar una prenda y volver a la misma selección.

Marca **Quiero usarla más** al editar una prenda. Si encaja con el contexto y la rotación, Hoy puede mostrar un acceso para volver a combinarla.

**Cortes y peinados está en pausa.** Las entradas de Mi estilo y del Espejo están ocultas en el código actual. Se conservan el editor, sus correcciones y las referencias locales. La versión 26 distribuida antes del cambio todavía las muestra. [Alcance de la pausa](docs/diseno-personalizacion.md#cortes-en-el-espejo) · [Revisión para la beta](docs/revision-beta/README.md).

En **Mi estilo → Quiero probar**, indica cómo te vistes hoy y cómo quieres verte. La **prueba de colorimetría** compara colores junto a tu selfie, como una prueba con telas, y propone tu paleta; la foto no sale del teléfono ni se guarda ([ADR-010](docs/adr/0010-colorimetria-en-el-dispositivo.md)). Hoy muestra entonces **Algo nuevo**: combina hacia ese objetivo con tu ropa y avisa qué categorías no tienen prendas de ese estilo.

En desarrollo, **Elegir con IA** puede priorizar una opción de Hoy entre conjuntos que ya encajan con el contexto. El proxy local admite OpenRouter con Claude Sonnet 5.5 para comparar esa elección con el orden local. [Configuración para iOS](docs/integraciones.md#elección-de-conjunto-en-hoy) · [Criterios](docs/recomendaciones.md#elección-opcional-con-ia).

En desarrollo, con el servidor local, **Mi estilo → Estilista** arma un look pedido con tus palabras («old money», «rock»), y **Combínala** ofrece pedirlo con esa prenda fija. Muestra un resumen, las prendas tuyas que ya lo sostienen, hasta tres looks que pasan las reglas del clóset (puedes cambiar prendas, guardarlos o registrar el uso) y, aparte, lo que te falta, sin enlaces ni compras. Solo se consulta al tocar **Pedir opinión**: se envían nombre y detalles de las prendas disponibles, nunca fotos. El último look pedido se guarda en tu objetivo de estilo. [Criterios](docs/recomendaciones.md#estilista) · [ADR-013](docs/adr/0013-estilista-con-ia.md).

En **Hoy**, toca la foto de una combinación ya probada para abrirla en **Espejo**. Si aún no la pruebas, verás la ropa junto a tu espejo: toca **Ver cómo me queda**, o **Poner mi foto** la primera vez. Elige una foto de cuerpo completo. El iPhone intenta centrarte. **Cambiar prendas** abre las categorías. Revisa las imágenes antes de confirmar el envío a los servicios de IA. **Editar** vuelve a las prendas. Desliza para ver otros resultados, mantén la foto para ver la original o toca **Comparar** para elegir entre dos. El corazón guarda el conjunto en Mi estilo. **Me pongo este** registra su uso y vuelve a Hoy, donde puedes deshacerlo.

En **Mi estilo → Ajustes → Tus datos**, **Recordar mis pruebas** empieza activado en iPhone para las pruebas compatibles y permite abrir hasta 20 resultados recientes sin reenviar fotos. Si lo apagas, Tenue respeta tu decisión aunque borres las pruebas. [Antes y después de la confirmación](docs/evidence/espejo-simple/index.html). Solo se recuperan con la misma foto base y las mismas prendas disponibles. **Mi estilo → Ajustes → Tus datos** permite borrar las pruebas o la foto junto con ellas. **Guardar outfit** deja la combinación en **Mi estilo**. Para registrar su uso, abre **Ver guardados**, elige el conjunto y toca **Hoy me lo puse**. [Pantallas y comprobaciones](docs/evidence/tenue-20/index.html) · [Probador remoto](docs/integraciones.md#probador-con-cuenta) · [ADR-019](docs/adr/0019-memoria-local-del-espejo.md).

## Empezar

Los perfiles `testflight-photos` y `testflight-shop` ofrecen [estadísticas opcionales de la beta](docs/beta-cinco-personas.md). Puedes rechazarlas o dejar de compartirlas desde **Mi estilo → Ajustes → Estadísticas de uso**. PostHog recibe eventos de uso con un identificador aleatorio, sin fotos ni grabaciones. El permiso del probador se pide por separado.

Entorno usado en la validación del 27/10/2026: **Node.js 24.12.0 y pnpm 10.33.2**. Es la combinación comprobada, no una declaración de versión mínima. El clóset y Open-Meteo funcionan sin claves. El análisis opcional necesita un servidor local y una clave de OpenAI que nunca se incluye en Expo.

```bash
pnpm install --frozen-lockfile
pnpm start
```

Opciones de desarrollo:

| Comando | Uso |
|---|---|
| `pnpm web` | Vista web de desarrollo con Metro. |
| `pnpm ios` | Iniciar Expo y solicitar apertura en iOS; requiere el entorno o dispositivo correspondiente. |
| `pnpm iphone:check` | Comprobar localmente el perfil privado de iPhone y que Expo detecta el lector. No compila ni sube archivos. |
| `pnpm iphone:dev` | [Primera instalación privada](docs/prueba-iphone.md#instalar-tenue-dev) o cambio nativo. Compila en EAS para dispositivos seleccionados y al terminar inicia Metro. |
| `pnpm iphone:start` | Reabrir Tenue (dev) con Metro en la red local, sin otra compilación. |
| `pnpm android` | Iniciar Expo y solicitar apertura en Android; requiere el entorno o dispositivo correspondiente. |

Usa la URL que indique Expo. En navegador, `localhost` y `127.0.0.1` tienen almacenamientos independientes: cambiar de origen puede mostrar un clóset distinto. Para el iPhone, el proyecto abre directamente en Expo Go de App Store; sigue la [guía de prueba](docs/prueba-iphone.md). La copia temporal SDK 54 que se usó antes queda como histórica.

Para probar el flujo: completa el onboarding, elige **Con el clóset de ejemplo** o **Con mi ropa**, revisa **Hoy** y cambia una prenda. Con ropa propia basta arriba + abajo, o una prenda completa; el calzado es opcional y, si lo hay, se incluye. Las preferencias se editan cada una en su sitio dentro de **Mi estilo**; **Ajustes → Volver a personalizar** repite los cuatro pasos.

## Clima y análisis de fotos

El clima es automático por defecto. La primera vez que se abre **Hoy** en iOS/Android, la app pide la ubicación aproximada una sola vez y encuentra la ciudad; después solo la pide al pulsar **Usar mi ubicación**. Sin permiso, o en web, Hoy ofrece **Elegir ciudad** y mientras usa el clima manual, que también se puede elegir como modo fijo en **Hoy → Cambiar → Manual**. Se guarda la ciudad, no tu posición, y no hay seguimiento en segundo plano. La app actualiza el clima al abrirse y cada 30 minutos mientras está activa; muestra la hora y usa la sensación térmica para ordenar conjuntos. Un dato de tres horas o más deja de usarse: vuelve al clima manual de respaldo. No promete pronóstico para todo el día. [ADR-005](docs/adr/0005-ubicacion-para-elegir-ciudad.md).

Para habilitar el análisis:

```bash
cp .env.server.example .env.server
# Edita .env.server y configura OPENAI_API_KEY sin publicarla.
pnpm server
# En otra terminal:
pnpm web
```

El servidor escucha en `127.0.0.1:8787`. En navegador local no hace falta `.env`; [.env.example](.env.example) permite indicar `EXPO_PUBLIC_AI_API_URL`. Nunca coloques una clave en una variable `EXPO_PUBLIC_`. En un dispositivo físico, `127.0.0.1` es el propio teléfono: esta versión requiere un reenvío local de puerto; no está preparada para exponer el servidor públicamente. Detalles y límites en [integraciones](docs/integraciones.md).

En **Agregar prenda → Elegir fotos**, selecciona hasta 12 fotos, una prenda por foto y sin personas. **Analizar foto** envía solo las fotos pendientes al servicio indicado. Revisa las sugerencias de nombre, categoría y colores, toca cada fila que necesites corregir y confirma el lote completo al guardar. También puedes completar todo a mano.

## Build de desarrollo (iOS)

Para probar **¿Lo compro?** con fotos propias en paralelo a TestFlight, usa [Tenue (dev)](docs/prueba-iphone.md#instalar-tenue-dev). El directorio local `ios/` puede conservar el identificador de la app principal o módulos de una versión anterior.

Expo Go no incluye el módulo de recorte. Para probar **Quitar fondo** se necesitan Xcode y CocoaPods (por ejemplo `brew install cocoapods`):

```bash
npx expo run:ios
```

El comando genera `ios/` (no se versiona), compila e instala la app en el simulador o teléfono. Una build anterior al 11/11/2026 no incluye `expo-localization` y no abre la app: recompila. Si `pod install` falla por la codificación, exporta `LANG=en_US.UTF-8`. En Expo Go, web y Android el resto de la app funciona y el botón no aparece.

En el simulador el botón aparece, pero Vision no puede ejecutar el recorte y la app muestra «No pudimos quitar el fondo de esta foto.». El recorte se prueba en un iPhone con iOS 17 o posterior. Si arrancas Metro aparte (`npx expo start --dev-client`), no uses `CI=1`: desactiva la vigilancia de archivos y la app recibe código viejo.

## Por qué está construido así

| Decisión | Motivo | Costo o límite |
|---|---|---|
| React Native + Expo + TypeScript | Aprender móvil y compartir el núcleo entre iOS y Android con herramientas para cámara, archivos y desarrollo. | El comportamiento nativo requiere pruebas propias; web no lo demuestra. [ADR-001](docs/adr/0001-react-native-expo.md). |
| Persistencia local versionada | Entregar el primer circuito sin cuenta, red ni operación de un servidor. | Sin sincronización ni respaldo; un documento JSON completo no es la solución para cualquier escala. [ADR-002](docs/adr/0002-persistencia-local.md). |
| Servicios externos opcionales | Open-Meteo aporta contexto; OpenAI reduce escritura de atributos visibles con revisión humana. | Dependencia de red, costo de IA y servidor local. [ADR-004](docs/adr/0004-servicios-externos-opcionales.md), [ADR-005](docs/adr/0005-ubicacion-para-elegir-ciudad.md). |
| Recomendador determinista separado de la UI | Comprobar restricciones y entender por qué se propone cada combinación antes de añadir un modelo. | Las reglas no aprenden gustos y su búsqueda es acotada. [ADR-003](docs/adr/0003-recomendador-local.md). |

El proyecto usa Expo SDK 58, React Native 0.88 y React 19.3; las versiones exactas están en [package.json](package.json) y [pnpm-lock.yaml](pnpm-lock.yaml). Los cambios de dependencias deben conservar la compatibilidad del SDK.

La personalización toma a Revolut como referencia y la claridad de la experiencia toma a Resend. Son criterios de producto, no componentes copiados. La interfaz usa texto breve y roles de color compartidos; las nueve ilustraciones de una tinta siguen las referencias de Café Sinónimo aportadas para el proyecto. Esto da una familia visual coherente sin confundir el color del tema con el de la prenda. Véanse [diseño](docs/diseno-personalizacion.md) e [ilustraciones y prompts](assets/garments/README.md).

## Organización

```text
App.tsx                 Proveedores y elección entre carga, onboarding y pestañas
src/screens/            Hoy, Mi clóset, Mi estilo y las hojas que abren
src/hooks/              Carga, guardado con avisos y sugerencias del día
src/components/         Onboarding, formularios, conjuntos y controles
src/domain/             Tipos y reglas puras de recomendaciones
src/storage/            Esquema, migración, escritura local y fotos
src/weather/            Cliente Open-Meteo, caché y contexto derivado
src/ai/                 Contrato y cliente de análisis de prendas
server/                 Proxy local de IA sin persistencia de fotos
src/theme/              Paletas y proveedor de apariencia
src/i18n/               Textos en español e inglés y el idioma activo
assets/garments/         Ilustraciones locales, sus stickers y prompts
tests/                 Pruebas de dominio, esquema y contraste
docs/                  Producto, arquitectura, decisiones y evidencia
```

El dominio recibe prendas y contexto explícito; no depende de React, almacenamiento ni red. La UI coordina las acciones y la persistencia valida los datos antes de escribir. Detalle en [arquitectura](docs/arquitectura.md).

## Verificación y límites

```bash
pnpm typecheck
pnpm test
pnpm lint
pnpm format:check
pnpm export:web
# Para incluir los tres destinos:
npx expo export --platform all
```

**Evidencia histórica de implementación, 27/10/2026:** pruebas automatizadas aprobadas, TypeScript sin errores y exportación de bundles web/iOS/Android con SDK 58. Hubo recorridos en navegador y en el simulador de iOS con Expo Go; la evidencia del 23/10/2026 incluye persistencia tras recarga y revisión visual a 390 y 320 px. [Resultados y capturas](docs/evaluacion.md).

La exportación no genera binarios firmados ni acredita funcionamiento en un teléfono. Quedan pendientes cámara, permisos, teclado, lector de pantalla y persistencia nativa después de cerrar la app. Los avisos de dependencias registrados también deben reevaluarse antes de distribuirla.

Límites actuales que afectan el uso:

- Sin copia de seguridad ni sincronización. Borrar datos del navegador o desinstalar la app puede eliminar el clóset.
- El esquema v3 migra v1/v2 y conserva la clave `@arma-tu-outfit/v1` para migrar datos existentes; un documento inválido no se reemplaza por la demo.
- En web, el JSON completo —incluidas fotos— tiene un límite interno de 2 millones de caracteres; no equivale a la cuota garantizada del navegador. En móvil, las fotos se copian al directorio de documentos de la app y el documento las nombra por archivo, no por ruta completa, para que sigan cargando tras reinstalar o actualizar. Los archivos que quedan sin referencias aún no se limpian automáticamente.
- Eliminar una prenda no se puede deshacer y, en móvil, su foto queda como archivo sin referencia.
- No hay deshacer uso ni edición del historial. Los guardados conservan una instantánea; registrar uso revalida las prendas actuales. El compositor elige categorías, no es un lienzo para arrastrar prendas.
- Sin tendencias, compras, pagos ni aprendizaje de gustos. La IA asiste en nombre, categoría, colores, tipo, estampado y corte de una prenda. En desarrollo también puede elegir entre conjuntos válidos y, como estilista, proponer looks con tu ropa; no conoce tendencias actuales y lo que falta es solo una descripción. Las restricciones de colores aplican a sugerencias e intercambios; el armado manual permite elegir entre las prendas disponibles.

## Web informativa de Tenue

- [Landing pública](https://tenue-mx.pages.dev/) alojada en Cloudflare Pages. [Cómo actualizarla](website/README.md).
- [Presentación de 28 segundos](docs/presentacion-tenue/README.md) con el video para YouTube, la portada y la versión web.
- [Primer mes de difusión](docs/marketing-tenue.md) con canales, calendario y textos propuestos.
- [Moda circular](docs/moda-circular.md) con una prueba de reventa entre personas antes de implementar transacciones.

`pnpm build:site` genera la portada y los términos en español e inglés en `website/dist/`. Abre `index.html` para revisarlos. Son páginas estáticas, separadas de Expo y del documento del clóset. [Fuentes, imágenes y publicación](website/README.md).

## Documentación y próximos pasos

- [Prueba en iPhone](docs/prueba-iphone.md): conexión, cámara, permisos, vibración y cierre/reapertura.
- [Evaluación UI/UX](docs/uiux-evaluacion.md): antes y después, evidencia y límites.
- [Cuentas y datos](docs/cuentas-y-datos.md): propuesta de acceso, propiedad, respaldo y sincronización.
- [Plan de despliegue](docs/deploy-plan.md): alojamiento, costos, TestFlight y Google Play.
- [CONTRIBUTING](CONTRIBUTING.md): cómo preparar, comprobar y presentar cambios.
- [AGENTS](AGENTS.md): instrucciones de trabajo para agentes en este repositorio.
- [ROADMAP](ROADMAP.md): siguientes fases posibles, dependencias y criterios de avance.
- [ADRs](docs/adr/README.md): decisiones estructurales y motivos para revisarlas.
- [Producto](docs/producto.md): hipótesis y propuesta de piloto; no representa funciones entregadas.
- [Recomendador](docs/recomendaciones.md): contrato, reglas y límites de búsqueda.

El proyecto está marcado como privado en `package.json` y no incluye una licencia de distribución. Esa decisión queda pendiente antes de abrirlo a terceros.
