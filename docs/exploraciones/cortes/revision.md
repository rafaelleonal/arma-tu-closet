# Revisión crítica de la exploración de cortes

18/12/2026. Revisión documental y estática independiente de analisis.md, marca.md y catalogo.json, contrastada con README, ADR-020 y los componentes Choose, Art y fit. No se ejecutaron inferencias, pruebas de dispositivo ni evaluación profesional capilar. Las capacidades de proveedores descritas por el análisis no se revalidaron aquí en documentación externa.

## Dictamen

La mejor dirección es preferencias explícitas primero y ajuste geométrico local opcional después. Vision merece un experimento en iPhone para colocar una referencia respecto a los ojos o la barbilla. Eso personaliza la posición del dibujo; no demuestra que un corte favorezca a la persona. Opus no es necesario para esa operación: un modelo que redacte bien no sustituye una medición estable ni conocimiento profesional validado.

La propuesta de situar un mechón según un objetivo elegido es más defendible que clasificar formas de cara, pero todavía tiene un salto: los landmarks no describen la caída, el nacimiento ni el volumen del cabello. Un objetivo como «que el mechón termine cerca de mis ojos» puede convertirse en un ancla editable. «Equilibrar mis facciones» no tiene una conversión geométrica validada. Mantener ese límite en la promesa, el título y la explicación del resultado.

## Hallazgos que deben resolverse

1. **El arte actual no permite personalizar un mechón.** Art muestra recortes de un atlas de tres dibujos; fit solo representa posición y tamaño global. Alterar el tamaño mueve todo el corte. Para probar la hipótesis haría falta arte por capas o referencias con anclas y variantes diseñadas, sin deformar arbitrariamente el cabello. No presentar el experimento como una incorporación pequeña de Vision.
2. **El catálogo es contenido editorial, no un recomendador validado.** Las texturas permitidas y los niveles de cuidado pueden excluir opciones de forma demasiado rígida. «Bajo» mezcla tiempo diario, retoques y dificultad inicial. Separar esas dimensiones y revisar las afirmaciones con alguien profesional antes de convertirlas en filtros excluyentes. Una textura desconocida debe producir incertidumbre, nunca un descarte silencioso.
3. **M/F introduce una clasificación ambigua.** Aunque no se muestre, parece una organización por género que no aporta a la decisión y distribuye largo y estilo de forma estereotipada. Sustituirla en la exploración por agrupaciones de longitud, silueta u objetivo; no inferir grupo desde una foto. Estos identificadores aún no equivalen a los identificadores persistidos layers/bob/pixie y no deben sustituirlos sin migración.
4. **Guardar una idea no conserva la personalización.** ADR-020 guarda solo el identificador. Tras ajustar fleco o mechón, abrir Mis versiones perdería el ajuste. Debe explicarse antes de guardar o proponerse explícitamente un contrato nuevo, con decisión de persistencia y validación. No prometer una referencia personalizada recuperable con el contrato actual.
5. **La comparación visual necesita identidad de encuadre.** El ejemplo actual utiliza una hoja de imágenes con columnas y escalas distintas para original y cortes. No es prueba de que una comparación nueva mantenga encuadre idéntico. El mockup y después la app deben verificarlo expresamente.
6. **No basta con contar landmarks.** Antes de depender de un punto concreto, verificar que la API y revisión elegidas lo exponen de manera útil. Evitar estimar línea capilar o alto de frente a partir del contorno visible; pelo y oclusiones pueden impedirlo.

## Enfoque y descartes

| Alternativa | Criterio | Recomendación |
|---|---|---|
| Preferencias y referencias revisadas | Da valor sin permisos y permite explicar el mantenimiento | Base del recorrido |
| Anclas manuales actuales | Costo bajo, corrección explícita y alternativa accesible | Conservar y mejorar antes de automatizar |
| Vision local en iPhone | Puede reducir esfuerzo de encuadre, con compatibilidad y estabilidad pendientes | Experimento separado, reversible y sin guardar puntos |
| MediaPipe | Mayor superficie multiplataforma e integración adicional | Posponer hasta que exista necesidad probada fuera de iPhone |
| Opus u otro LLM para medir o elegir por selfie | No hay comparación reproducible ni garantía espacial o capilar; envío fuera del contrato | Descartar en esta propuesta |
| LLM para redactar desde preferencias confirmadas | Puede ayudar al trabajo editorial, pero añade variabilidad si se usa en cada sesión | Preferir textos revisados del catálogo en esta escala |
| Forma facial y puntuación de compatibilidad | Convierte una regla editorial en aparente diagnóstico | Descartar |

## Qué debe demostrar el mockup

La persona elige corte o peinado, declara solo preferencias que cambian las opciones y recibe dos referencias con motivos concretos. Puede explorar sin foto. En la prueba opcional, elige un objetivo visible, entiende que ajusta una ilustración y corrige el ancla. Si no se detecta, continúa manualmente. El catálogo reconoce cuándo no cubre la necesidad. Guardar explica qué se recuperará realmente.

Mostrar también cancelación, falta de detección, cabello que tapa el dibujo, preferencia desconocida y error de guardado. Revisar lenguaje, foco, tamaño de texto y Medianoche. Una animación de escaneo no debe insinuar que el sistema está evaluando belleza o descubriendo un corte ideal.

Para decidir implementación, comparar preferencias solas con preferencias más anclas: tiempo para alcanzar un ajuste aceptable, correcciones necesarias y comprensión de sus límites. Medir aparte estabilidad entre capturas en iPhone físico. Los umbrales de 4/6 y dos minutos de marca son criterios exploratorios útiles para detectar problemas, no validación de precisión ni generalización.

La exploración está bien delimitada como propuesta; falta resolver representación del cabello, persistencia de ajustes y revisión del catálogo antes de prometer personalización facial. Esta revisión no autoriza cambios de producto ni acredita funcionamiento nativo.

## Segunda vuelta: mockup interactivo

Revisión actualizada de las capturas de inicio, guía, recomendaciones de corte corto, guía más baja, mandíbula, cero resultados y perfil, junto con la plantilla del prototipo. Es revisión visual de capturas y lectura de lógica; no prueba interactiva independiente, de accesibilidad ni de iPhone.

Los hallazgos principales quedan atendidos en la demostración: se identifica que usa puntos precalculados y no pide subir fotos; se retiró la atribución visual de inferencia en vivo a Vision. Según la evidencia comunicada por el agente principal, las coordenadas proceden de ejecutar comprobar.swift con Apple Vision en macOS sobre dos láminas sintéticas. Mi afirmación anterior de que eran coordenadas inventadas manualmente era incorrecta. Ese experimento externo no equivale a integrar Vision en Expo ni a validar iPhone.

La altura ahora interviene en target(): al cruzar umbrales relativos a cejas o barbilla cambia el orden editorial de referencias. Las capturas de fleco inicial y más bajo muestran ese cambio, y las de mandíbula presentan referencias correspondientes. La explicación comprueba que la primera opción coincida con el objetivo; si no, reconoce que priorizó preferencias. Ya no ofrece el mismo identificador que la foto base cuando se usa la guía. Esto demuestra una regla trazable del prototipo, no eficacia capilar ni recomendación aprendida.

La línea acompaña ahora la inclinación entre ojos; el slider muestra Inicial, Más arriba o Más abajo y proporciona aria-valuetext. El filtro de peinados respeta el largo seleccionado. Cero resultados conserva salidas claras, y perfil ofrece continuar sin guía. Medianoche mantiene jerarquía legible, acciones distinguibles y una alternativa sin foto. El detalle revisado anteriormente explica que el guardado conserva solo referencia, sin ajustes; reabrir desde guardados no recupera la guía.

**Cierre posterior a la revisión.** La primera versión abría directamente la guía. Se cambió la entrada a preferencias y se repitió el recorrido en Chromium desde un estado limpio. La guía sigue accesible como vista directa para la comparación.

Persisten límites de alcance: umbrales y asociaciones de estilos requieren revisión profesional; dos ejemplos sintéticos no validan estabilidad, cobertura ni utilidad. Los controles iniciales ya contienen preferencias seleccionadas y deben entenderse como valores del ejemplo, no rasgos inferidos. Faltan comprobaciones completas de teclado, lector de pantalla, escalado de texto, dispositivos y ejecución del fallo de guardado. La revisión visual no constituye aprobación del usuario ni autorización de implementación.
