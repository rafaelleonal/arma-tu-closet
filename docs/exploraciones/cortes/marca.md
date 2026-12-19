# Cortes y peinados: experiencia de marca

18 de diciembre de 2026. Exploración documental; propuesta sin implementación ni validación con personas.

La decisión útil es «¿qué idea quiero llevar a la estética o probar al peinarme?». Recomiendo ampliar el recorrido actual, sin convertir Tenue en un juez de rostros. La utilidad depende de explicar mantenimiento, textura y preferencias, y de que la persona termine con una referencia que pueda discutir con quien le corta el cabello.

## Punto de partida comprobado en código

`HairEntry` abre `HairFlow` desde Mi estilo y permite entrar a Mis versiones. `HairLink` ya aparece en PhotoStage, PhotoMenu y StudioControls de Espejo. `Choose` presenta tres cortes, permite elegir foto propia, ejemplo o imágenes disponibles del Espejo y marca la opción seleccionada. La documentación y ADR-020 delimitan una composición local con dibujos; Mis versiones conserva referencias de ejemplo, no retratos personales. No hay evidencia revisada de asesoría por facciones o preferencias capilares. Esta revisión fue estática: no acredita apariencia ni funcionamiento en dispositivo.

La visión mantiene como promesa actual decidir qué ponerse con ropa propia. Esta ampliación tiene coherencia como experimento optativo de estilo; no justifica alterar Hoy ni el onboarding. También debe servir con el clóset vacío.

## Recorrido candidato

1. **Mi estilo → ¿Y si me lo corto?** conserva la entrada actual. El título interior podría ser «Una idea para tu pelo», que admite corte y peinado. En Espejo, conservar una sola entrada contextual; volver debe recuperar la ropa y foto que se estaban mirando.
2. **¿Qué te gustaría probar?** Elección entre «Otro corte» y «Peinarlo distinto». Mostrar preferencias en la misma hoja: largo que quiere conservar, textura declarada y tiempo que quiere dedicar. Todas corregibles y con «No sé» donde corresponda. No pedir datos que no cambien las ideas disponibles. Explorar primero sin foto sigue siendo posible.
3. **Dos ideas, con motivos.** Cada tarjeta muestra referencia identificada, qué cambia, esfuerzo habitual aproximado y una pregunta para la estética. «Conservar el largo y recoger los lados» informa mejor que «Ideal para tu rostro». Si el catálogo no cubre una textura o necesidad, decirlo y ofrecer referencias generales, sin fingir personalización.
4. **Ver la idea.** Reutilizar la prueba local actual como exploración opcional: «Es un dibujo sobre tu foto. No predice el resultado». Mantener original y comparación con el mismo encuadre. No llamar al dibujo reconstrucción ni antes/después.
5. **Guardar idea.** Mantener una referencia recuperable en Mis versiones. La propuesta de guardar preferencias o motivos junto a ella necesitaría revisar el contrato de ADR-020; no está autorizada por esta exploración. No cambiar estilos de ropa, colores, uso ni historial al guardar.

## Facciones sin convertirlas en diagnóstico

La primera versión debería permitir que la persona diga qué quiere destacar o dejar más despejado, con lenguaje opcional: «Dejar la cara despejada», «Probar flequillo», «Conservar volumen». No clasificar belleza, edad, género, origen ni supuestos defectos. Evitar «corregir mandíbula» y «disimular cara redonda».

Si más adelante se propone medir facciones, requerir una hipótesis aparte: qué decisión mejora frente a preferencias y una referencia sin foto. La forma aparente cambia con postura, lente y cabello. No presentar un corte como objetivamente adecuado por una proporción ni atribuir certeza a una selfie. Una foto capilar enviada a un proveedor no está cubierta por la excepción actual de ropa del ADR-014.

## Botones y decisiones

Puntuaciones estimadas de utilidad/satisfacción, de 1 a 10; no son métricas observadas.

| Control | Acción y destino | Utilidad / satisfacción | Criterio |
|---|---|---|---|
| ¿Y si me lo corto? | Abre el recorrido desde Mi estilo | 8 / 8 | Curiosidad de Tenue, sin promesa de perfección |
| Otro corte / Peinarlo distinto | Cambia el objetivo en la misma hoja | 9 / 8 | Evita recomendar un cambio irreversible a quien solo quiere peinarse |
| Ver ideas | Usa las elecciones y abre dos referencias | 9 / 8 | Una acción principal al terminar la elección |
| Probar sobre una foto | Abre el selector o reutiliza una foto con elección explícita | 7 / 8 | Opcional: ayuda a imaginar, con límites visibles |
| Ver con una foto de ejemplo | Abre la demostración identificada | 8 / 8 | Valor antes del permiso y alternativa al rechazo |
| Comparar | Alterna con el original manteniendo encuadre | 8 / 8 | Ayuda a evaluar la idea; no duplica Ver original en la misma vista |
| Ajustar dibujo | Abre movimiento y tamaño locales | 6 / 6 | Solo en detalle; el ajuste no es asesoría facial |
| Guardar idea | Guarda referencia y confirma tras escritura | 9 / 9 | Deja una salida concreta para hablar en la estética |
| Mis versiones | Recupera o elimina referencias | 8 / 8 | Evita perder lo elegido |
| Volver / Cerrar | Recupera la pantalla anterior | 9 / 7 | Salida constante, sin reiniciar el outfit |

Retiraría un CTA adicional «Analizar mi rostro»: fuerza una foto y promete precisión que la prueba actual no ofrece. No añadiría puntuación de compatibilidad, carrusel infinito, compra de productos ni chat en esta prueba. El gesto de deslizar necesita alternativa visible y etiquetas de selección.

## Estados y confianza

- Sin foto o permiso denegado: conservar las preferencias y ofrecer ejemplo sin bloquear el recorrido.
- Foto sin encuadre útil: permitir cambiarla o continuar entendiendo el límite; no declarar que el rostro es inválido.
- Sin ideas suficientes: mostrar la cobertura real del catálogo y permitir ajustar preferencias. No inventar confianza.
- Error al guardar: conservar la idea abierta, explicar que no se guardó y ofrecer reintento. Éxito solo tras escritura.
- Idea ya guardada: estado «Guardada» y acceso a su referencia; evitar duplicaciones involuntarias.
- Cabello que oculta el sticker: advertencia junto a la imagen; la prueba no borra pelo existente.
- Reducir movimiento, lector de pantalla y ancho estrecho: controles equivalentes sin gesto; texto escalable y foco al abrir/cerrar hojas. Revisar todos los temas, especialmente Medianoche.

## Cómo comprobar si merece seguir

Probar el recorrido interactivo con 5–6 personas que estén considerando un corte o peinado y diversidad de texturas. Comparar referencias con preferencias frente al recorrido actual sin asesoría. Observar si pueden elegir sin ayuda, explicar por qué y recordar las limitaciones de la imagen. Preguntar satisfacción después de decidir, sin equipararla a precisión del resultado capilar.

Criterios propuestos para continuar: al menos 4 de 6 eligen una referencia útil en dos minutos y explican un motivo propio; todas distinguen el dibujo de una predicción real. Una incomprensión repetida de esa diferencia obliga a revisar la presentación. Son umbrales exploratorios, no evidencia de eficacia ni demanda. Que alguien decida conservar su corte también es un resultado útil.

Antes de construir: presentar el recorrido completo, estados y antes/después visual; contrastarlo con la app real y preferencias de iPhone y obtener aprobación visual. Después verificar navegador y dispositivo por separado. En esta entrega solo se inspeccionaron documentos y fuentes; no se ejecutó QA de UI ni tests.

Fuentes del repo: visión, producto, README, roadmap, guía de diseño (Cortes en el Espejo), ADR-020 y componentes HairEntry, HairLink y Choose. No se modificó código ni se produjeron imágenes.

## Controles incorporados después de la revisión

El [recorrido final de la propuesta](README.md) abre las preferencias primero. El ajuste facial es opcional y solo se ofrece para cortes. Estimaciones internas de utilidad y satisfacción sobre 10, pendientes de prueba.

| Control | Decisión y destino | Utilidad / satisfacción | Motivo |
|---|---|---|---|
| Ajustar con una foto de ejemplo | Abre la guía de altura | 8 / 8 | Comprobar con un rostro sintético qué aporta el análisis antes de pedir una selfie |
| La mirada o La mandíbula | Cambia la zona de la guía | 8 / 8 | La intención pertenece a la persona |
| Altura | Sube o baja la línea sobre el rostro | 8 / 7 | Permite corregir una estimación y hablar de un largo concreto |
| Usar esta guía | Incorpora la referencia al ordenar ideas | 8 / 8 | Hace visible la relación entre intención y corte |
| Ver ideas sin foto | Selecciona solo por preferencias | 9 / 8 | Mantiene el recorrido disponible para cualquiera |
| Consultar mi guía de altura | Reúne la foto con la línea y la ficha | 8 / 8 | Ayuda a mostrar la altura sin guardar el rostro |
| Explorar las 24 referencias | Abre la colección completa | 7 / 7 | Ofrece otra salida si las dos ideas no convencen |

La comparación con un dibujo ajustado de la primera propuesta se mantiene solo en el flujo existente. Aquí se muestra una línea porque no hay arte de prueba para 24 estilos. El catálogo combina ambas láminas sin pedir ni estimar género. Los peinados sin cortar aún no cubren el pelo corto.
