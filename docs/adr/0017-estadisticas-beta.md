# ADR-017 — Estadísticas de la beta con permiso revocable

Aceptada el 17/12/2026 para la beta de Tenue.

## Contexto

TestFlight aporta fallos y comentarios. Para entender dónde se interrumpe una prueba y qué secciones vuelven a visitar quienes participan, necesitamos registrar algunas acciones con permiso. El clóset y el probador manejan fotos personales.

## Decisión

Usar un proyecto exclusivo de Tenue en PostHog con descarte de IP activado. La [lista cerrada de eventos](../../src/analytics/events.ts) valida los valores y descarta campos adicionales. [Capture v1](https://posthog.com/docs/api/capture-v1) permite enviar esas acciones sin inicializar un SDK con grabaciones, perfiles, captura automática o ajustes descargados. La API recibe las solicitudes por Internet. Descartar la IP en el proyecto y pedir que se omita el enriquecimiento geográfico reduce los datos conservados.

La [elección](../../src/analytics/consent.ts) comienza desactivada. Solo se habilita el envío después de guardar un identificador aleatorio de instalación. Un rechazo guarda `off`. La clave local `@tenue/analytics/826598/v1` pertenece a esta versión del aviso y proyecto, fuera del clóset v3 y del llavero de la cuenta. Revocar cancela peticiones en curso, impide envíos nuevos y sustituye el identificador por `off`. Si falla esa escritura se pausa el envío en memoria y Ajustes permite reintentar. El permiso anterior podría reaparecer al reiniciar. Volver a aceptar crea otro identificador. Los eventos ya recibidos se rigen por la retención del proyecto.

## Consecuencias

La app funciona sin configurar el proyecto y sin aceptar. La elección es independiente del análisis de prendas y de cada envío del probador. No hay reintentos en segundo plano ni cola persistente. Una interrupción puede perder eventos. Revisar la decisión antes de añadir otra categoría de datos, conectar identidades o ampliar la distribución. Ver [plan de prueba](../beta-cinco-personas.md).
