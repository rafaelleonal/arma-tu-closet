# Mi clóset · revisión para beta de amigos

19/12/2026. Revisión de diseño y código. Ver [criterios y capturas de la sesión](README.md).

La visión se cumple mejor en **Combínala** · partir de una prenda real, descubrir otra posibilidad y conservarla. El inventario sostiene esa decisión, aunque encontrar una pieza concreta y volver desde el alta todavía requieren comprobación.

| Pantalla o decisión | Claridad | Continuidad y retorno | Utilidad | Voz e identidad de marca | Confianza y recuperación | Total | Causa concreta y primer cambio o prueba para subir |
|---|---:|---:|---:|---:|---:|---:|---|
| Inventario por estantes | 2 | 1.5 | 1.5 | 2 | 1.5 | 8.5 | Categorías, total y fotos reconocibles. Cuenta también prendas no disponibles. Probar si se entiende esa diferencia sin abrirlas. |
| Encontrar una prenda / vitrina | 1.5 | 1.5 | 1 | 1.5 | 1.5 | 7 | No hay búsqueda textual ni filtros en Shelves/ShowcaseGrid. La navegación depende de recordar categoría y foto. Probar un clóset sintético de 40 prendas antes de decidir añadir búsqueda. |
| Clóset vacío y demo | 1.5 | 1.5 | 1.5 | 2 | 1.5 | 8 | Una acción principal, demo explícita y calzado opcional. Las tres siluetas favorecen arriba/abajo y ocultan la alternativa prenda completa. Comprobar que alguien con vestidos reconoce cómo empezar. |
| Abrir ficha / editar | 1.5 | 1.5 | 2 | 1.5 | 1.5 | 8 | La ficha es directamente un formulario. Atajos desaparecen con cambios y cerrar pide descartar. Probar que se distingue consultar de modificar y que el teclado no tapa guardar. |
| Alta manual sin foto | 1.5 | 1.5 | 2 | 1.5 | 1.5 | 8 | Nombre opcional, colores obligatorios y detalles plegados reducen esfuerzo. Categoría inicial arriba. Probar alta de una prenda completa sin guardar categoría por inercia. |
| Alta con cámara / álbum / lote | 1.5 | 1.5 | 2 | 1.5 | 1.5 | 8 | Revisión antes de guardar y espera real de persistencia. Permisos, cancelación y lote grande no observados. Conviene probar denegar permiso, cancelar, guardar 12 fotos y reabrir en iPhone. |
| Foto, análisis y quitar fondo | 1.5 | 1.5 | 1.5 | 1.5 | 1.5 | 7.5 | Análisis explícito y recorte local preservan control. Capacidades cambian por build. Verificar en el binario de beta qué botones aparecen y que original y recorte sobreviven al reinicio. |
| Eliminar prenda | 2 | 1 | 1.5 | 1.5 | 1.5 | 7.5 | Confirmación nombra prenda y outfits afectados. No hay deshacer. Probar cancelar y confirmar con dos guardados afectados, y explicar previamente la irreversibilidad. |
| Combínala y cambiar otra pieza | 2 | 1.5 | 2 | 2 | 1.5 | 9 | Fija la pieza, propone hasta dos outfits y conserva página tras intercambio. Probar retorno desde agregar la categoría faltante, con una prenda completa y sin zapatos. |
| Combínala sin resultado | 1.5 | 1 | 1.5 | 1.5 | 1.5 | 7 | Agregar solo aparece si la pieza es elegible. Otras causas dejan explicación sin acción local. Probar exclusión de color y lavandería. Ofrecer acceso concreto a resolver la causa si la persona se atasca. |
| Outfits guardados / vacío | 1.5 | 1.5 | 1.5 | 1.5 | 1.5 | 7.5 | Collages y contador permiten recuperar. Vacío solo ofrece texto dentro del panel. Probar encontrar Armar outfit desde vacío y reconocer dos collages similares. |
| Armar y guardar | 2 | 1.5 | 2 | 1.5 | 1.5 | 8.5 | Base explícita, zapatos opcionales, solo ropa disponible. Error identifica categorías faltantes. Probar cerrar sin guardar y fallo de escritura · conservar selección y evitar sensación de éxito. |

## Evidencia y recorrido de cada flujo

- **Inventario y búsqueda** · [Shelves](../../src/components/closet/Shelves.tsx), [ShelfGrid](../../src/components/closet/ShelfGrid.tsx), [ShowcaseGrid](../../src/components/closet/ShowcaseGrid.tsx), [agrupación](../../src/components/closet/shelfGroups.ts). Estante → vitrina → formulario, Atrás retorna a estantes. Sin búsqueda implementada en ese circuito.
- **Vacío y demo** · [ClosetScreen](../../src/screens/ClosetScreen.tsx). Sin prendas evita repetir Agregar en encabezado. Demo comprueba que el clóset siga vacío antes de incorporarse. La demostración visual previa no se evaluó como Espejo.
- **Ficha, alta manual, edición y eliminación** · [ItemEditor](../../src/components/ItemEditor.tsx), [confirmación de eliminar](../../src/components/item-editor/DeleteGarment.tsx), [coordinación y persistencia](../../src/screens/ClosetSheets.tsx). Guardar edición cierra y agenda aviso posterior a escritura. A diferencia del lote, el formulario no espera abierto. Riesgo a probar · recuperar una edición ante fallo de guardado.
- **Fotos y lote** · [CaptureFlow](../../src/components/capture/CaptureFlow.tsx), [useCaptureBatch](../../src/components/capture/useCaptureBatch.ts), [AnalysisControl](../../src/components/capture/AnalysisControl.tsx). Selección no dispara análisis. El lote valida documento completo y espera guardado. El análisis depende de disponibilidad y el código indica que builds de tienda pueden no ofrecerlo. No debe prometerse a todos los amigos. Recorte requiere iOS 17+ y módulo nativo. Web no lo acredita.
- **Combínala** · [CombineGarmentSheet](../../src/screens/CombineGarmentSheet.tsx), [OutfitSheets](../../src/components/OutfitSheets.tsx). Prenda fija → propuestas → intercambio → misma página. Vacío elegible → agregar manteniendo combineItemId. El acceso tras alta usa una condición de tres prendas disponibles en ClosetSheets · es más restrictiva que una base válida prenda completa o arriba+abajo. Revisar con casos mínimos antes de beta. Estilista opcional dentro de Combínala se considera capacidad condicionada de desarrollo, no promesa general.
- **Guardados y armado** · [Shelves](../../src/components/closet/Shelves.tsx), [ManualBuilder](../../src/components/ManualBuilder.tsx), [OutfitSheets](../../src/components/OutfitSheets.tsx). Guardar y registrar uso son acciones distintas. El guardado conserva instantánea y su hoja avisa que no adapta al clima actual. La selección manual permite colores excluidos por decisión explícita.

En [estantes de iOS](capturas/estantes.png) se distingue Agregar de Armar outfit. El botón fijo cubre parte de la fila de abajo en reposo. En [Medianoche web a 320 px](capturas/medianoche.png) comprobar mediante desplazamiento si se entienden todos los accesos. La [captura anterior](../evidence/tenue-estantes/nightcloset.png) sirve como referencia histórica.

## Condiciones pendientes para beta

1. **Probar el alta** con cámara/álbum, permisos denegados, cancelación, cierre/reapertura y conservación de fotos. Son la entrada al valor de ropa propia. No basta la captura web.
2. **Probar la recuperación** al simular fallo de escritura al editar, borrar y guardar outfit. Confirmar aviso de error visible y ruta para reintentar sin perder datos ni afirmar éxito.
3. **Revisar el acceso a Combínala tras el alta** porque el acceso exige tres prendas, aunque ya puede existir una base válida. La prueba mínima debe incluir una prenda completa sola y arriba+abajo sin zapatos.
4. **Intentar resolver** una causa de cero resultados, agregar lo que falta y regresar a la misma prenda. Si la persona no puede continuar sola, esa recuperación necesita ajuste antes del piloto.
5. Antes de entregar instrucciones a amigos, enumerar capacidades reales de esa build · análisis, recorte y estilista. No dar por disponible un servidor local en sus teléfonos.

No se halló evidencia suficiente para declarar ninguno de estos pendientes aprobado ni para diagnosticar pérdida de datos reproducida. No se ejecutaron tests ni exports porque la entrega es documental. Las rutas citadas se contrastaron con los archivos leídos. La inspección no sustituye VoiceOver, teclado, pantalla estrecha ni prueba nativa.
