# Cortes a partir de facciones: evaluación técnica

18/12/2026. Investigación documental; sin enviar imágenes, instalar dependencias ni ejecutar inferencias. Recomendación propuesta, no función disponible ni autorización de implementación.

## Decisión recomendada

Para uso real, comenzar con preferencias explícitas y referencias de cortes revisadas por profesionales. Usar detección local de puntos faciales para encuadrar y, solo después de validar su estabilidad, ofrecer proporciones aproximadas que la persona pueda corregir. No convertir «rostro ovalado» en diagnóstico ni prometer un corte objetivamente favorecedor: detectar geometría y aconsejar estilismo son problemas diferentes. Ninguna fuente técnica consultada valida una correspondencia universal entre proporciones y cortes.

Para el foco iPhone de Tenue, Apple Vision es la primera opción para un experimento de encuadre local. MediaPipe es preferible si se necesita una malla más densa y comportamiento comparable en Android y web; exige más integración. No recomendaría que un LLM remoto mida facciones ni decida por sí solo. Puede redactar alternativas a partir de preferencias confirmadas, sin recibir la selfie.

## Evidencia del repositorio

[La visión](../../vision.md) prioriza ayudar a decidir y aprender, con control de la persona. [ADR-020](../../adr/0020-ideas-de-corte.md) limita cortes a composición local y guardado de identificadores de referencias: no conserva foto, puntos o montaje ni envía imágenes. [ADR-010](../../adr/0010-colorimetria-en-el-dispositivo.md) mantiene la selfie local; la excepción del probador no autoriza análisis remoto de cabello. Una nueva ruta de envío necesitaría una decisión explícita y revisión de ese contrato.

El [README](../../../README.md) describe encuadre manual entre ojos y barbilla y tres cortes. El análisis de prendas en [server/openai.ts](../../../server/openai.ts) declara `DEFAULT_OPENAI_MODEL = 'gpt-6-luna'`, configurable desde [server/index.ts](../../../server/index.ts). Esto acredita el valor predeterminado del código, no el modelo efectivo de una sesión ni su precisión en cabello. No se inspeccionaron secretos ni se comprobó disponibilidad de ese identificador con una llamada. Opus no es requisito para resolver este problema.

## Comparación

| Opción | Evidencia oficial y capacidad | Coste de integración y límites | Uso razonable |
|---|---|---|---|
| Apple Vision | [VNDetectFaceLandmarksRequest](https://developer.apple.com/documentation/vision/vndetectfacelandmarksrequest) localiza caras y rasgos como ojos y boca. [VNFaceObservation](https://developer.apple.com/documentation/vision/vnfaceobservation) contiene observaciones y landmarks. | Requiere puente nativo Expo y build compatible; no resuelve Android/web. Los puntos no son segmentación de cabello ni línea de implantación. Hay que verificar versiones de API y revisión del modelo en los iPhone objetivo. | Centrar imagen, proponer anclas editables, rechazar capturas insuficientes. |
| MediaPipe Face Landmarker | [Guía oficial](https://developers.google.com/edge/mediapipe/solutions/vision/face_landmarker): 478 puntos, matrices de transformación y 52 blendshapes opcionales; SDKs por plataforma. | Integración nativa en móvil; el SDK web no se convierte automáticamente en módulo React Native. Malla estimada, no escaneo métrico. Empaquetar recursos para funcionamiento sin red y medir tamaño, memoria y latencia. | Geometría local más detallada y prototipo multiplataforma, con corrección manual. |
| LLM de visión remoto, como el adaptador OpenAI existente | [Documentación de imágenes](https://developers.openai.com/api/docs/guides/images-vision): puede interpretar imágenes, con limitaciones de localización espacial y exactitud. | Red, precio por solicitud, retención y variabilidad. Una respuesta JSON válida no demuestra medidas correctas. No hay ensayo del modelo del repo para cortes. | Explicar opciones desde datos confirmados; no producir medidas faciales de referencia ni enviar selfies con el contrato actual. |

La densidad de landmarks no demuestra calidad de recomendación. La [model card de Face Mesh V2](https://storage.googleapis.com/mediapipe-assets/Model%20Card%20MediaPipe%20Face%20Mesh%20V2.pdf) es evidencia del modelo de geometría, no validación de recomendaciones de peluquería. Blendshapes no son necesarios para recomendar un corte.

## Qué recomendar y cómo

Preguntar primero longitud deseada, textura que la persona reconoce, rutina de peinado, tiempo disponible, uso de calor y deseo de conservar largo. Una foto frontal no revela con fiabilidad densidad, caída, remolinos o mantenimiento. Ofrecer dos o tres referencias con razones condicionales («si buscas volumen lateral…»), esfuerzo de mantenimiento y dudas para consultar en la estética. No inferir género, edad, etnia, salud, personalidad o atractivo.

Si se experimenta con proporciones, pedir una cara frontal con expresión neutra y luz uniforme; comprobar orientación, espejo y rotación EXIF. Evitar medidas de frente cuando el cabello la tapa. Pose, distancia y gran angular cambian proporciones: una malla 3D estimada no elimina ese error. Mantener alternativa manual, sin obligar a repetir fotos indefinidamente. Una superposición ilustrada ayuda a imaginar; no simula resultado real, textura ni comportamiento del cabello.

## Privacidad y condiciones antes de un uso remoto

Procesar en el dispositivo reduce transferencia, pero requiere verificar con captura de tráfico que fotos y puntos no aparecen en telemetría, registros o informes de error. Mantenerlos temporales y fuera del documento, como exige ADR-020. No reutilizar puntos como identificador facial.

Según los [controles de datos de OpenAI](https://developers.openai.com/api/docs/guides/your-data), la API no usa datos para entrenamiento por defecto; pueden existir registros de abuso hasta 30 días y estado de aplicación. `store: false` no equivale por sí mismo a retención cero; controles especiales requieren elegibilidad. Antes de cualquier piloto remoto, verificar endpoint, cuenta, proveedor e intermediarios, retención efectiva, borrado y [políticas vigentes](https://openai.com/policies/usage-policies/). La nota histórica de ADR-010 no sustituye esa revisión actual. No se concluye aquí que toda recomendación de cabello esté prohibida o autorizada por esas políticas.

Para distribuir MediaPipe, revisar licencia del SDK y del archivo de modelo concretos, versiones fijadas y avisos exigidos: la licencia de la documentación no establece automáticamente los derechos del modelo. Para Apple, revisar requisitos del SDK, permisos de fototeca/cámara y declaraciones de privacidad aplicables al binario final. No se realizó una auditoría legal ni contractual completa.

## Pruebas para decidir si continuar

1. Separar encuadre, geometría y utilidad: detectar ojos correctamente no demuestra que la recomendación ayude.
2. Con imágenes sintéticas y material con consentimiento específico, cubrir pieles, texturas y largos diversos, gafas, fleco, oclusión, caras múltiples, imágenes giradas, poca luz y cámaras diferentes. No conservar fotos personales en evidencia o commits.
3. Medir fallos de detección, error de anclas respecto a anotaciones, variación de proporciones de la misma persona entre capturas y correcciones manuales. Acordar umbrales con ejemplos antes de comparar proveedores; no hay resultados medidos todavía.
4. En iPhone físico y Android si se ofrece, medir latencia p50/p95, memoria y comportamiento sin red, cancelación, cierre y limpieza de caché. Verificar VoiceOver y que el flujo manual sigue disponible. La exportación web no demuestra funcionamiento nativo.
5. Con revisión de peluquería y sesiones voluntarias, observar si la persona puede escoger una referencia, explicar por qué la eligió y conocer su mantenimiento. Comparar preferencias solas frente a preferencias más geometría. Continuar solo si esta última aporta utilidad clara sin aumentar confusión o presión estética.

Falta comprobar compatibilidad exacta Expo/API, licencias de artefactos, calidad real en dispositivos, precisión y utilidad con personas. No se ejecutaron tests ni builds porque esta entrega solo documenta alternativas. No hay base para anunciar recomendaciones personalizadas por facciones como función fiable hasta completar esas pruebas.

## Verificación posterior del Estilista

[El Estilista](../../../server/stylist.ts) de ropa sí declara `anthropic/claude-opus-5.5` por defecto, a través de OpenRouter. [Su contrato](../../../src/ai/stylistContract.ts) recibe información estructurada del clóset y del plan. La ruta de análisis de prendas mencionada arriba es distinta. La [guía de visión de Anthropic](https://platform.claude.com/docs/en/build-with-claude/vision) documenta imágenes, redimensionado y coordenadas. La capacidad de procesar imágenes no valida precisión facial. Reutilizaría Opus, si aporta valor, para preparar una primera redacción editorial que revise una persona experta. A este tamaño de catálogo se pueden entregar explicaciones locales sin llamadas por sesión. No se verificó la configuración efectiva del servidor en producción.

La [prueba sintética de escritorio](README.md) se realizó después de esta evaluación documental.
