# Cuánto costaría pasar Tenue de Expo a Swift

Evaluación del 19/12/2026 sobre la base `949b9d9`. Estimación de ingeniería para iPhone con las funciones visibles de la beta, sin portar Cortes.

**Mantendría Expo ahora.** La dificultad estimada es 3/10 para reforzar las pruebas existentes, 6/10 para aislar un flujo nativo y 9/10 para migrar toda la app de iPhone. La diferencia viene de conservar datos durante una actualización, repetir la lógica de las recomendaciones y volver a comprobar los recorridos completos. Las notas describen complejidad relativa y las horas estiman trabajo de una sola persona.

## Tamaño y alcance observados

Conteo reproducible con `Path.rglob`, extensiones `.ts`, `.tsx`, `.swift`, `.mjs`, `.kt`. Líneas físicas, incluidos comentarios y blancos. No representa complejidad ni productividad por línea

| Directorio | Archivos | Líneas |
|---|---:|---:|
| src | 292 | 37 346 |
| server | 8 | 1 030 |
| modules | 5 | 396 |
| tests | 27 | 6 849 |

En `src` hay 191 archivos de componentes, 16 de pantallas, 20 hooks, 12 dominio, 12 almacenamiento, 12 i18n, 9 IA, 7 clima, 6 analítica, 4 tema y 3 cuenta. Los archivos de pantallas no equivalen a 16 pestañas · existen Hoy, Mi clóset y Mi estilo, con hojas y subflujos. El conteo incluye cabello. No se estima una reimplementación de esa función. No se incluyen recursos, landing ni código generado.

`package.json` fija Expo ~58.1.4, React Native 0.88.2, React 19.3.0 y AsyncStorage 2.2.0. Hay 26 dependencias directas de ejecución. Varias pertenecen al servidor o a web, no son 26 SDK que haya que portar a iOS. El lockfile debe seguir siendo la referencia de resolución exacta.

| Bloque actual | Trabajo en SwiftUI |
|---|---|
| Onboarding, perfil, siete temas, inglés/español, animaciones de Tenue | Rehacer vistas, estado, navegación, catálogos y accesibilidad. Reutilizar imágenes y decisiones visuales |
| Alta individual/lote, edición, disponibilidad, fotos y filtros | Photos/cámara, permisos, formularios y gestión de archivos. Reproducir cancelaciones y errores |
| Sugerencias, intercambio, compositor, guardar y registrar uso | Portar reglas TypeScript y comprobar equivalencia con fixtures. Preservar exclusiones, calzado opcional y fechas |
| Open-Meteo y ubicación | URLSession/Core Location, validación, cancelaciones, ciudad correcta y respaldo manual |
| Análisis, estilista y elección IA opcionales | Rehacer clientes. Conservar contratos y servidor TypeScript donde corresponda |
| Espejo, confirmación de envío, comparar y recordar hasta 20 pruebas | Rehacer flujo y caché privada, invalidaciones, borrado y privacidad |
| Cuenta Apple/Supabase | AuthenticationServices, sesión y renovación. Conservar servicio remoto y acceso seguro al llavero |
| Analítica beta opcional | Reproducir consentimiento y envío existente, sin añadir proveedores |
| Módulos locales | Reusar/adaptar Swift existente, no empezar desde cero |

Expo ya proporciona cámara, selector/manipulador de imágenes, archivos, ubicación, haptics, localización, Apple Authentication y SecureStore. En Swift sus equivalentes implican coordinación propia de permisos, concurrencia y ciclo de vida. Zod y los tipos TypeScript no se trasladan automáticamente a Codable.

`modules/subject-cutout` ya usa Swift para recorte, brillo, límites corporales y puntos del retrato, `modules/theme-ink` contiene transición UIKit e icono estacional. Esto demuestra acceso a APIs Apple dentro de Expo. La [API de módulos Expo](https://docs.expo.dev/modules/overview/) permite ampliar con Swift/Kotlin. Para SDK 58 conviene conservar su API compatible, sin adoptar por anticipación ejemplos nuevos de API 2.0. SwiftUI puede integrarse mediante UIKit y hosting controllers según [Apple](https://developer.apple.com/documentation/swiftui/uikit-integration).

## Beneficios reales y límites

SwiftUI ofrece acceso directo a componentes, herramientas y ciclo de vida de Apple, sin puente JavaScript en los flujos reescritos. Facilita aprender el ecosistema iOS. Puede simplificar coordinación de cámara y procesamiento nativo si ese es el cuello medido. No existe aquí una comparación instrumentada que permita prometer menor consumo, más velocidad, menos cierres o menos errores. Las interfaces personalizadas y el fantasma siguen necesitando diseño y pruebas. [SwiftUI](https://developer.apple.com/documentation/swiftui/) permite integrar UIKit y personalizar accesibilidad/localización, pero no acredita por sí solo la calidad de una app.

Una reescritura no mejora automáticamente las recomendaciones, no valida utilidad, no arregla calidad/latencia de IA externa, no crea respaldo o sincronización y no elimina permisos, errores de red, firma o revisión de tienda. Los problemas de QA y de interacción pueden reaparecer. Se conserva el servidor y su coste operativo. No se incluyen nuevas funciones del roadmap ni backend adicional.

## Tres opciones y horas sumables

Se supone una persona con experiencia en React/TypeScript. La opción Swift presupone manejo práctico básico de SwiftUI. Paridad de los recorridos actuales visibles, sin rediseño ni cabello visible. QA con datos sintéticos y dos iPhone representativos. Cada fila es trabajo activo. La contingencia cubre incertidumbre normal, no ampliaciones de alcance. No sumar las tres opciones entre sí.

| Paquete | Expo + QA | Un flujo nativo parcial | SwiftUI completo iPhone |
|---|---:|---:|---:|
| Diagnóstico y criterios de aceptación | 8–12 | 8–16 | 16–24 |
| Base, estado, navegación y UI compartida | 0 | 8–16 | 72–112 |
| Clóset, fotos y formularios | 8–16 | 0 | 56–88 |
| Recomendaciones, guardar y uso | 0 | 0 | 40–64 |
| Espejo o flujo nativo elegido | 0 | 24–48 | 64–104 |
| Clima, cuenta, IA, consentimiento | 0 | 8–16 | 40–64 |
| Persistencia y migración | 4–8 | 0 | 40–72 |
| Temas, idiomas y accesibilidad | 4–8 | 4–8 | 32–56 |
| Regresión, dispositivo y correcciones | 16–24 | 16–24 | 48–88 |
| Preparación técnica de actualización | 0 | 4–8 | 16–32 |
| Subtotal | **40–68** | **72–136** | **424–704** |
| Contingencia explícita | 8–16 | 16–32 | 88–176 |
| Total | **48–84 h** | **88–168 h** | **512–880 h** |

Para SwiftUI sin experiencia práctica, sumar **40–80 h de aprendizaje inicial** para un total de **552–960 h**. El rango global de decisión es 512–960 h. Los máximos no mezclan tarifas ni equipos. El módulo parcial supone que no cambia el formato de datos ni la lógica de dominio. Si lo hace, debe reestimarse. No equivale a portar toda la app de forma incremental.

Con 25 horas productivas semanales, Expo requiere **1.9–3.4 semanas**, parcial **3.5–6.7**, Swift **20.5–38.4**. Con 15 horas semanales se estiman, respectivamente, **3.2–5.6**, **5.9–11.2** y **34.1–64**. Plazos de Apple, disponibilidad de testers y pausas no están incluidos.

El cálculo en MXN usa una tarifa hipotética de **$500/h** o **$900/h**, sin afirmar que sean tarifas de mercado, sin IVA, equipos, membresías, IA ni operación. Tiempo propio también tiene coste de oportunidad

| Opción | A $500/h | A $900/h |
|---|---:|---:|
| Expo 48–84 h | $24 000–42 000 | $43 200–75 600 |
| Parcial 88–168 h | $44 000–84 000 | $79 200–151 200 |
| Swift 512–960 h | $256 000–480 000 | $460 800–864 000 |

## Actualizar sin perder el clóset

Mantener `mx.rafaleon.outfit`, el mismo registro de app, equipo de firma y entitlements es necesario. No convierte AsyncStorage en UserDefaults ni migra automáticamente sus valores. `app.config.js` agrega sufijos para algunas variantes · confirmar el bundle real de la beta instalada antes de planificar el reemplazo.

El documento de `src/storage/local.ts` se guarda con la clave `@arma-tu-outfit/v1`. El esquema es v3 y migra v1/v2. Las fotos se resuelven desde `Documents/wardrobe/` con referencias relativas. La foto propia está en `try-on-person/person.jpg`, los resultados en `try-on-person/results/`, y la preferencia de memoria es independiente. Hay otras claves de consentimiento y temporada, y datos de cabello que deben permanecer intactos aunque la función esté oculta. La sesión usa SecureStore con accesibilidad `AFTER_FIRST_UNLOCK_THIS_DEVICE_ONLY`.

Antes de sustituir el motor conviene inventariar claves y formatos en la versión instalada, crear un lector compatible de AsyncStorage o una versión Expo puente que exporte un archivo privado versionado, validar el documento y referencias, y escribir una nueva copia atómica solo tras validar. Conservar originales y marcador de migración idempotente. Ante datos inválidos, mostrar recuperación y no inicializar demo. Mantener cola de escrituras, errores y confirmación posterior a persistencia. No cambiar el esquema por usar Swift ni usar SwiftData como requisito.

Apple documenta que Documents y Library, salvo caches, se preservan en actualizaciones. Las rutas absolutas no deben fijarse. Véase [Testing iOS App Updates](https://developer.apple.com/library/archive/technotes/tn2285/). Esto no es garantía de que el lector Swift entienda el contenido. Comprobar acceso al llavero con los mismos atributos/grupos y renovar sesión. Si falla, pedir nueva autenticación sin tocar el clóset.

La aceptación exige instalar la actualización encima de una beta con datos de prueba que cubran un clóset vacío, v1/v2/v3, fotos, guardados, historial, exclusiones, disponibilidad, preferencias y biblioteca del Espejo. Cerrar/reabrir, repetir migración y simular escritura fallida. Comparar identificadores y contenido, no solo conteos. No desinstalar como procedimiento de prueba. [Apple recomienda probar específicamente actualización y migración](https://developer.apple.com/documentation/xcode/testing-a-release-build). Esta preservación aún no se ha demostrado y constituye el mayor riesgo de la opción completa.

## Android, web y decisión

SwiftUI es una vía para plataformas Apple. No genera las actuales aplicaciones Android y web de React Native. Mantenerlas implica conservar Expo con dos implementaciones de UI, reglas y pruebas, o congelarlas explícitamente. Estas horas cubren solo iPhone y no incluyen paridad futura en las otras plataformas. La landing estática puede continuar aparte. El módulo parcial requiere fallback y QA de Android/web, sin pretender implementar Vision de iOS allí.

Elegir Expo ahora si el objetivo es comprobar que las personas eligen y usan conjuntos, y los fallos son corregibles en UI/almacenamiento. Elegir parcial si un problema reproducible sobrevive a correcciones y un experimento acotado demuestra mejora en latencia, memoria, errores o interacción. Elegir Swift completo si iPhone es prioridad explícita, aprender Swift es un objetivo en sí, se acepta el coste y el mantenimiento de las otras plataformas, y la prueba de actualización sin pérdida funciona antes de reescribir el resto.

El cálculo se basa en lectura de código y documentación. Para afinarlo, medir primero un recorrido completo con fotos de ejemplo, registrar cancelaciones, tiempo hasta la primera imagen visible y fallos al reabrir. Comparar la misma tarea en los mismos dispositivos antes de decidir una migración.
