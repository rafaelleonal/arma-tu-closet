# Contribuir

El proyecto busca aprender desarrollo móvil y probar una experiencia con ropa propia. Los cambios deben resolver un problema observable o un objetivo de aprendizaje explícito. [README](README.md) describe la versión disponible y [ROADMAP](ROADMAP.md) las posibilidades posteriores.

## Preparar el entorno

1. Usa Node.js y pnpm; el entorno comprobado es Node 24.12.0 / pnpm 10.33.2.
2. Ejecuta `pnpm install --frozen-lockfile` para instalar el árbol fijado en `pnpm-lock.yaml`.
3. Ejecuta `pnpm web` para revisar la app o `pnpm start` para iniciar Expo y elegir un destino móvil.

No hay servicios externos, secretos ni `.env` requeridos. Los scripts `ios` y `android` dependen de que hayas preparado el simulador, emulador o dispositivo; no instalan esas herramientas.

Si cambias dependencias de Expo/React Native, usa versiones compatibles con el SDK y revisa `npx expo install --check`. No fuerces una actualización o un downgrade de una dependencia transitiva sin comprobar sus efectos. Conserva `pnpm-lock.yaml`; no generes `package-lock.json`.

## Preparar un cambio

Describe el problema, el comportamiento esperado y cómo comprobarlo. Mantén cada entrega centrada en una intención; no mezcles una corrección con reorganizaciones extensas. Antes de modificar datos o reglas, revisa [arquitectura](docs/arquitectura.md), [recomendaciones](docs/recomendaciones.md) y los [ADRs](docs/adr/README.md).

TypeScript usa modo estricto. Conserva funciones de dominio independientes de React y los efectos de almacenamiento en su módulo. Reutiliza las paletas y controles existentes. Extrae componentes cuando reduzcan complejidad real; no añadas una capa solo por anticipar necesidades futuras.

Para textos y diseño, usa español concreto e inclusivo, sin inferir género ni hacer promesas sobre IA. Cada texto visible va en `src/i18n/es.ts` y su versión en `src/i18n/en.ts`; para revisar el inglés, elige English en Ajustes → Idioma. Añade instrucciones donde eviten errores y elimina las que solo repitan un encabezado. Un tema cambia la interfaz; no altera el vestuario. Mantén fotos originales separadas de las ilustraciones.

Para UI, usa el [contrato de revisión de diseño](docs/design-review.md); para declarar la entrega terminada, la [definición de terminado](docs/definition-of-done.md). La aprobación visual, la verificación funcional y la autorización de publicación se registran por separado. Estos criterios concretan la revisión, sin ampliar el alcance pedido.

## Validación proporcional al cambio

| Cambio | Comprobación mínima relevante |
|---|---|
| Documentación | Revisar rutas/enlaces, comandos contra `package.json` y afirmaciones contra código o evidencia fechada. No necesita exportación ni tests de UI. |
| Dominio o reglas | `pnpm typecheck` y `pnpm test`; añadir o adaptar una regresión que pruebe el comportamiento, con fecha explícita y casos límite. |
| Esquema o persistencia | Lo anterior, más migración/ida y vuelta sin pérdida de datos y recorrido real de guardar, cerrar/recargar y recuperar en la plataforma afectada. |
| Componentes, temas o copy | `pnpm typecheck` y revisión visual/interactiva de las pantallas afectadas. Ejecutar tests existentes cuando cambien contratos, estilos funcionales o contraste. No crear tests que solo dupliquen etiquetas. |
| Dependencias, recursos o empaquetado | Comprobaciones anteriores según el área y `npx expo export --platform all`; revisar los tres destinos y la inclusión de recursos. |
| Cámara, permisos o archivos nativos | Prueba en iOS/Android afectados, incluyendo permiso denegado, cancelar y reiniciar. Web y exportación no acreditan estos comportamientos. |

Comandos disponibles:

```bash
pnpm typecheck
pnpm test
pnpm lint
pnpm format:check
# Revisión de la maqueta aprobada y coherencia documental:
pnpm qa:setup  # Solo al preparar el entorno de revisión o cambiar su lockfile
pnpm qa:review
pnpm qa:app
pnpm qa:fit
pnpm qa:release
pnpm qa:docs
pnpm export:web
npx expo export --platform all
```

### Revisión de Tenue en local

Usa Node 24 y pnpm 10. Las dependencias de la [maqueta de tienda](scripts/marketplace/approved.html) se instalan por separado mediante `pnpm qa:setup`, con [lockfile propio](scripts/qa/pnpm-lock.yaml). No se importan desde Expo. El [guion de revisión](scripts/qa/story.mjs) arranca en la tienda y termina al volver a ella. Solo se ejecuta código del prototipo local revisado, con fotos de ejemplo.

| Control | Qué puede acreditar |
|---|---|
| `pnpm qa:docs` | Comprueba enlaces y anclas locales del Markdown de Git, incluidos archivos nuevos sin ignorar. No revisa URLs externas ni decide la vigencia de las afirmaciones. |
| `pnpm qa:review` | Ejecuta el JavaScript de la maqueta en JSDOM. Comprueba recursos, guardado de sesión, foco, entradas, cancelación, errores y medidas. Devuelve error ante una regresión. |
| `pnpm qa:app` | Compila el componente de compra con Metro y lo recorre en JSDOM. Los selectores de Expo reciben fotos de prueba. Bloquea las solicitudes de red. Con `--zip` verifica también el contenido del archivo interactivo local. |
| `pnpm qa:fit` | [Tiendas y tallas](scripts/qa/fit-entry.jsx) en React Native Web y JSDOM. La captura de ejemplo tiene una pareja de fotos sintéticas. La cámara de ejemplo compara recortes sin servicio del Espejo. El selector, el recorte y la lectura están simulados. El almacenamiento vive en memoria. Exige cero toques adicionales tras una foto suficiente, una sola elección si falta categoría o color y ninguna talla de catálogo preseleccionada. Comprueba también corrección, cancelación de sustitución, reintento y recuperación del ajuste. Con `--zip` verifica la copia extraída de `output/qa/Tenue-directo.zip`. |
| `pnpm qa:video:fit` | Ejecuta documentación y tallas. El [guion](scripts/qa/fit-story.mjs) recorre el ejemplo de compra, espejo y talla voluntaria. Remotion monta una aproximación del DOM en `output/qa/Tenue-directo.mp4`. No comprueba el selector nativo ni Vision. |
| `pnpm qa:release` | Comprueba que los paquetes normales de iOS, Android y web excluyen compra y tallas. Exige que el paquete iOS de la beta contenga la entrada, tallas y las llamadas al lector. Rechaza las fotos sintéticas en ambos casos. Solo comprueba el empaquetado y los perfiles. La firma y la lectura en iPhone se verifican aparte. |
| `pnpm qa:video:app` | Ejecuta documentación y recorrido integrado. El [guion de la app](scripts/qa/native-story.mjs) recorre los componentes reales con datos de QA. Remotion y Satori producen `output/qa/Tenue-tienda.mp4` con una representación aproximada del DOM. No sustituye la prueba en iPhone. |
| `pnpm qa:check` | Combina documentación, maqueta e integración en DOM con TypeScript, lint, formato y tests de la app. Las pruebas de servidor requieren poder escuchar en loopback. |
| `pnpm qa:browser` | Repite el guion en Chromium a 320 y 390 px, con tema claro y oscuro. Compara el estado por paso y detecta desbordamiento horizontal. No valida la experiencia nativa ni el lector de pantalla. |
| `pnpm qa:video` | Primero corre documentación y recorrido. Captura la maqueta en Chromium, la monta con Remotion y verifica códec, resolución, cantidad de fotogramas y decodificación. Un fallo conserva el vídeo anterior. |
| `pnpm qa:video --dom` | Alternativa explícita si Chromium no arranca. El mismo guion mueve la interfaz en JSDOM y Satori aproxima la disposición. El vídeo indica esta limitación. No acredita validación visual en navegador. |

Para Chromium, reutiliza Playwright mediante `NODE_PATH` apuntando a su carpeta `node_modules` y el navegador correspondiente. La [tarea de pull request](.github/workflows/tenue-qa.yml) prepara una instalación efímera separada, ejecuta los controles y no publica artefactos. La revisión humana de marca, valor, flujo y copy sigue el [contrato de diseño](docs/design-review.md). GitHub solo ejecutará esta tarea cuando el archivo forme parte del repositorio remoto.

El vídeo local requiere FFmpeg y ffprobe, además de Arial, Arial Bold y Georgia en la carpeta de fuentes suplementarias de macOS o en `TENUE_FONTS` (archivos TTF). Remotion Player calcula la composición a 24 fps. Los cuadros van por una tubería a FFmpeg sin guardarse como imágenes. El proceso deja un MP4 H.264 en `output/qa/Tenue-01E.mp4`, reemplaza solo ese render si la nueva versión pasa la verificación y retira su carpeta temporal. Los valores iniciales para este piloto son 15 MiB de máximo por vídeo y 2 GiB libres antes de iniciar. Ajustarlos con dirección si una prueba futura necesita otra resolución o duración. La revisión no borra cachés compartidas, simuladores, compilaciones ni fotos.

El formato del código lo define Prettier ([.prettierrc.json](.prettierrc.json)): ejecuta `pnpm format` antes de entregar. Markdown y `assets/` quedan fuera para conservar su formato manual. `pnpm lint` usa ESLint con la configuración de Expo ([eslint.config.js](eslint.config.js)) y `eslint-config-prettier`, que apaga las reglas de estilo para no chocar con Prettier. Además falla si un import cruza los límites de arquitectura o si un archivo del front supera 300 líneas, una función 200 o la complejidad 15 ([ADR-007](docs/adr/0007-estructura-del-front-y-reglas-de-lint.md)). Si desactivas una regla en una línea, deja un comentario con el motivo. No hay CI configurada. No reportes comprobaciones que no existen o que no ejecutaste. Si una prueba no puede ejecutarse, deja el motivo y el alcance sin verificar. Evita repetir todas las comprobaciones si no cambió código desde el último resultado pertinente.

## Recorrido manual de referencia

Usa un clóset de QA y fotos sintéticas. En web, un origen separado permite conservar el clóset habitual; documenta qué host y puerto usaste. No borres datos de la persona para preparar un caso.

1. Completar onboarding sin nombre ni colores; probar la elección de demo y la de clóset propio vacío por separado.
2. Agregar arriba + abajo, o prenda completa; el calzado es opcional. Confirmar que el clóset persiste después de cerrar y volver a abrir.
3. Cambiar temperatura, lluvia y el plan del día (y comprobar que otro día vuelve a un día ordinario); verificar que las sugerencias y advertencias corresponden a las prendas declaradas.
4. Excluir un color y desactivar una prenda; comprobar que las nuevas sugerencias y los intercambios respetan ambos límites.
5. Cambiar una pieza, guardar y registrar uso. Guardar no aumenta usos; repetir el registro del mismo conjunto el mismo día no lo duplica en la UI.
6. Revisar el comportamiento con un clóset insuficiente y con un guardado cuya prenda dejó de estar disponible.
7. Revisar los temas, explicaciones desactivadas y tamaños estrechos. Probar foto, teclado, áreas seguras y permisos en teléfono cuando el cambio los afecte.
8. En desarrollo, Mi clóset muestra abajo a la izquierda la etiqueta «Prueba: Actual», que abre un selector de datos de prueba ([qaCloset.ts](src/domain/qaCloset.ts)): peor caso, vacío, una prenda, 400 prendas y ejemplo editado. En web se elige también con `?closet=worst`. Esas prendas son de solo lectura y nunca se escriben en el documento local.

Selecciona los pasos que cubran el cambio. Guarda capturas útiles en `docs/evidence/`, sin datos personales, y distingue viewport web de teléfono real. Registra evidencia nueva en `docs/evaluacion.md` con fecha y entorno; conserva los resultados anteriores como históricos.

## Presentar la entrega

Si trabajas mediante una rama o pull request, usa un nombre descriptivo y un cambio acotado. El proyecto no prescribe todavía una estrategia de ramas ni un flujo de releases automatizado. Para una entrega local, proporciona la misma información que en la revisión:

- Problema concreto y comportamiento final.
- Motivo de la solución y cualquier alternativa relevante descartada.
- Comandos ejecutados y resultados; capturas o recorrido cuando hay UI.
- Migraciones, límites o comprobaciones pendientes.
- Documentación actualizada y ADR enlazado cuando corresponda.

No marques como terminada una fase del roadmap solo por una compilación exitosa. Su criterio de salida debe tener evidencia.

## Documentar decisiones

Un ADR recoge una decisión estructural difícil de cambiar o con consecuencias amplias. Una corrección de copy, una paleta o un componente nuevo no necesitan ADR. Usa la convención y los campos de [docs/adr/README.md](docs/adr/README.md).

El roadmap contiene hipótesis futuras; Open-Meteo y OpenAI tienen alcance documentado en ADR-004, mientras nube y pagos siguen pendientes. Al elegirlos, documenta el problema que resuelven, los costos y las alternativas reales.

No añadas secretos, fotos personales, artefactos generados de build ni paquetes instalados al control de versiones. La licencia de distribución aún no está definida; cualquier publicación debe resolverla expresamente.

## Pruebas de integraciones

- Ejecuta tests de clima y servidor: respuestas incompletas, cancelaciones, ciudad cambiada, caché caducada, límites de imágenes, orígenes y fallos del proveedor.
- Recorre ciudad → Automático → recarga → Manual y confirma que se conservan ambos contextos.
- Recorre foto sintética → Analizar → corregir propuesta → confirmar atributos → guardar → recarga. Cancelar o cambiar foto debe invalidar respuestas anteriores.
- Usa inyección de un proveedor falso en tests; no añadas un modo falso al servidor de uso normal. Marca esa evidencia como simulada. Una llamada real necesita una clave local y no debe imprimirla ni registrar las imágenes.

## Revisión de interacción móvil

Usa la [guía de iPhone](docs/prueba-iphone.md) para cámara, denegación y recuperación de permisos, cierre/reapertura y vibración. Las animaciones deben respetar Reducir movimiento y conservar el área táctil. Un haptic de éxito requiere escritura confirmada; no agregar vibración a cada pulsación. El proyecto (SDK 58) abre directamente en Expo Go actual; `scripts/prepare-expo-go-preview.mjs`, que preparaba una copia SDK 54, queda como histórico. Expo Go no sustituye una build propia.
