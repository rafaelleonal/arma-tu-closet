# Tenue · ¿Qué quieres probar con tu pelo?

> Esta página conserva la etapa anterior. [Ver la implementación de Cortes y peinados](../../evidence/cortes-guia/README.md).

Exploración de producto, 18 de diciembre de 2026. Sin cambios en la app. La decisión es qué probar al peinarse o qué referencia llevar a la estética o barbería.

**Recomendación para iPhone.** Probar Apple Vision en el dispositivo para marcar cejas, ojos y contorno. La persona elige qué destacar y corrige la altura. Las preferencias y unas reglas de estilismo revisables seleccionan hasta dos ideas. El valor que falta demostrar es si la guía mejora la decisión frente a las mismas ideas sin foto.

## Segunda exploración

[Tu foto en Tenue](foto/README.md) incorpora selector, cámara, ajustes de foto y acompañamiento del fantasma. El recorrido que sigue documenta la primera propuesta para comparar ambas.

## Recorrido visual

| Hoy · captura de la web | Propuesta · primero el objetivo | Guía opcional para cortes |
|---|---|---|
| ![Tres cortes actuales](../../evidence/cortes/choose.png) | ![Preferencias](pantallas/inicio2.jpg) | ![Altura editable sobre una foto de ejemplo](pantallas/inicio.jpg) |

Mantener las entradas de [Mi estilo](../../evidence/cortes/style.png) y [Espejo](../../evidence/cortes/entry-picked.png). Cambiar «¿Y si me lo corto?» por «Cortes y peinados» en la entrada y conservar Mis versiones. En Espejo, elegir expresamente si se usa la foto disponible y volver a la misma prueba de ropa. La comparación de prendas, la ropa guardada y la pestaña Hoy quedan intactas. Es una propuesta de navegación, no está conectada a la sesión de la app.

1. **Empezar sin foto.** Escoger entre un corte y peinarse sin cortar. Para un peinado se pregunta el largo actual y se pasa directamente a ideas. Para un corte se pregunta el largo deseado. Textura declarada y esfuerzo diario afinan ambas opciones. El ejemplo inicial es pelo corto y ondulado, no una inferencia.
2. **Afinar un corte.** Si interesa, abrir la guía local. En la demo se elige entre dos ejemplos con puntos precalculados y un perfil que ilustra el rechazo de una pose. La línea sigue la inclinación de los ojos. La persona decide dónde colocarla.
3. **Comparar.** La referencia muestra otra persona sintética. Se puede consultar el motivo, el esfuerzo, el retoque y cómo pedirlo. La línea ayuda a hablar de la altura. No se sintetiza el cabello sobre una selfie ni se predice su caída.
4. **Recordar.** Mis versiones retiene el identificador en la demo. La versión propuesta conserva el contrato del [ADR-020](../../adr/0020-ideas-de-corte.md). Guardar el ajuste requeriría una decisión aparte. No sustituir los identificadores existentes de capas, bob y pixie al ampliar el catálogo.

| Fleco sobre las cejas | La misma selección con la guía más baja | Otro objetivo · mandíbula |
|---|---|---|
| ![Fleco corto](pantallas/corto.jpg) | ![Fleco lateral](pantallas/bajo.jpg) | ![Comparar dos bobs](pantallas/ideas.jpg) |

| Cómo pedirlo | Revisar la línea de corte | Recuperar la idea |
|---|---|---|
| ![Ficha](pantallas/detalle.jpg) | ![Guía](pantallas/comparar.jpg) | ![Mis versiones](pantallas/saved.jpg) |

También se probaron [perfil](pantallas/perfil.jpg), [rostro inclinado](pantallas/guia.jpg), [peinado sin cortar](pantallas/peinar.jpg), [catálogo insuficiente](pantallas/none.jpg) y [pantalla estrecha](pantallas/mini.jpg). Los controles superiores Antes, Inicio, Guía facial y Catálogo sirven para revisar el prototipo y no se proponen como pestañas de Tenue.

## Qué se midió

Desde esta carpeta se ejecutó `swift comprobar.swift` con una caché de módulos temporal. [El experimento](comprobar.swift) divide los dos mosaicos sintéticos en 24 recuadros de 362 × 362 y consulta [VNDetectFaceLandmarksRequest](https://developer.apple.com/documentation/vision/vndetectfacelandmarksrequest). En el entorno restringido Vision devolvió un error en los 24 intentos. Fuera de ese entorno, en macOS con la revisión 3, devolvió una cara por recuadro, 6 puntos por ojo, 6 por ceja y 17 de contorno en cada uno.

| Giro lateral estimado por Vision | Retratos |
|---|---|
| 0° | 17 |
| 45° en valor absoluto | M08, M12, F02, F09, F12 |
| 90° en valor absoluto | M02, M11 |

**Interpretación.** Los 24 resultados prueban que la llamada devolvió puntos en estas imágenes. No se midió error de posición, no hay referencia anatómica de verdad y el giro estimado puede equivocarse. En los perfiles también devolvió puntos de ambos ojos. Por eso habría que comprobar pose, visibilidad, número de caras y calidad antes de usar la geometría. Si la toma falla, se conserva la selección y se ofrece continuar sin foto. La detección en iPhone, la comparación con MediaPipe y la evaluación con personas siguen pendientes.

## Qué cambia la recomendación

El prototipo toma los centros aproximados de los ojos y una selección de puntos de cejas y contorno precalculados en M06 y F05. Corrige la inclinación a partir de los ojos y usa la distancia vertical entre la mirada y el mentón como escala relativa. No mide centímetros, densidad o nacimiento del pelo. Los retratos no determinan el género, la textura ni la colección.

- La demo acota por intención, largo, esfuerzo y textura si se conoce. «No sé» deja abierta la textura. Se omite el propio ejemplo. Si la combinación queda sin referencias, el catálogo completo sigue accesible. Las etiquetas editoriales de textura necesitan revisión antes de convertirlas en exclusiones reales.
- Para la mirada, una línea cercana al borde superior de las cejas da prioridad al fleco corto. Al bajarla más de 2.5 % de la escala por debajo de esa referencia se prioriza el lateral si está disponible. Para la mandíbula, al bajar la guía más del 5 % de la escala respecto al mentón se cambia el orden de los dos bobs. Los umbrales son recursos de la demo, sin calibración profesional. El cambio prueba la interacción, no eficacia estética.
- Solo cinco referencias se vinculan a estas dos guías. El resto se elige por preferencias. Los empates mantienen el orden de catálogo, por lo que la primera opción no representa un cálculo de superioridad. Para producción conviene revisar diversidad, cobertura y desempates, y comparar las mismas ideas con y sin guía.
- El análisis de pose y puntos se hizo por separado en Mac. El prototipo no procesa fotos nuevas. Las pruebas de Chromium cubrieron selección, ajuste por teclado, alternancia de recomendaciones, filtro de 24 a 6 peinados, guardado y retirada simulados, ancho de 320 y navegación de ejemplo. No cubren permisos, guardado persistente, fallo real de escritura, lector de pantalla ni un dispositivo nativo.

## Por qué esta ruta

[Apple Vision](https://developer.apple.com/documentation/vision/vnfacelandmarks2d) ofrece los puntos que necesita esta hipótesis sin integrar un segundo modelo de visión en iOS. Evaluar [MediaPipe](https://developers.google.com/edge/mediapipe/solutions/vision/face_landmarker) si Android y web necesitan paridad o Vision no es estable. La documentación de [Claude](https://platform.claude.com/docs/en/build-with-claude/vision) describe el uso de imágenes. El Estilista existente tiene Opus configurado por defecto para datos del clóset. No hay ventaja demostrada en que reciba fotos de caras y el acuerdo de privacidad actual de Tenue excluye ese envío. Si se usa para edición de contenido, emplear solo fichas generales que después revise una persona experta.

**Decisión de marca.** Tiene sentido como ayuda optativa para decidir un cambio concreto. Si la gente interpreta la línea como una calificación de su cara o no entiende cómo pedir el corte, la guía falla. Primero comparar a igualdad de catálogo la experiencia con y sin foto, invertir el orden entre participantes y pedir que expliquen su elección y su cuidado. La propuesta de 4 de 6 en dos minutos es un criterio de exploración. Si la guía no mejora la decisión o empeora la confianza, conservar la recomendación por preferencias y limitar Vision al encuadre.

[Análisis técnico](analisis.md) · [24 referencias visuales](referencias.md) · [Catálogo estructurado](catalogo.json) · [Experiencia de marca](marca.md) · [Revisión crítica](revision.md)
