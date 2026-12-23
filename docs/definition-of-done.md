# Definición de terminado

Una entrega se cierra por el resultado pedido y evidencia proporcional, según la [matriz de CONTRIBUTING](../CONTRIBUTING.md#validación-proporcional-al-cambio). El [contrato de diseño](design-review.md) contiene los criterios de UI; no hace falta copiarlos en cada entrega.

| Condición | Cómo se comprueba |
|---|---|
| Alcance y aprobación | Identificar petición, versión y decisión de dirección. Aprobar una UI no autoriza publicación, servicios ni capacidades nativas. |
| Esfuerzo de la persona | Se recorrió la entrada desde su origen. Cada dato pedido tiene una fuente razonable y un propósito inmediato. Comparar con la versión previa el esfuerzo hasta obtener y corregir un resultado. Verificar que se puede cancelar y reintentar sin repetir información disponible. Una ejecución con datos precargados no acredita una importación. |
| Resultado reproducible | El principal reproduce la tarea y los hallazgos relevantes; se reportan estados pendientes y fallos, además del camino exitoso. |
| Verificación proporcional | Registrar comandos realmente ejecutados y resultados. Distinguir tests, DOM simulado, navegador, exportación, simulador y teléfono físico. |
| Datos y simulación | Declarar qué es ejemplo, temporal, persistente o simulado y comprobar conservación de datos en las plataformas afectadas. |
| Entrega revisable | Mostrar evidencia en el canal de revisión o bloqueo y alternativa; enlazar una sola fuente de evidencia, incluidos vídeo y límites. |
| Documentación coherente | Revisar rutas, comandos y correspondencia con la versión entregada. Mantener hitos históricos identificados y actualizar el estado vigente. |

Para 01 E, ejecutar y reportar `pnpm qa:review` sobre `scripts/marketplace/approved.html` y `pnpm qa:docs`. No declarar navegador ni iPhone verificados por esos controles. La aprobación visual del 22/12/2026 es un hito confirmado; la validación funcional se informa por separado.

Para Mis tallas, comprobar que una imagen suficiente abre la combinación sin más toques, que un solo dato ausente se resuelve con una elección y que una lectura dudosa se puede corregir. Probar comparar sin registrar talla, volver a la misma prenda, leer una etiqueta si falta texto, elegir entre varias tallas sin preselección, recuperar el nombre del clóset, corregir, cancelar, olvidar y reintentar. La lectura nativa y la persistencia en teléfono requieren pruebas aparte. Ver [evidencia](evaluacion.md#mis-tallas-en-desarrollo).

Una limitación explícita puede permitir cerrar una entrega documental o una maqueta con alcance acotado. No permite cerrar una capacidad que depende justamente de esa prueba pendiente. Si hay pérdida de datos, exposición, transacción involuntaria o ajuste engañoso, corregirlo antes de ampliar el uso. No repetir controles sin cambios pertinentes ni crear pruebas que solo repitan etiquetas.
