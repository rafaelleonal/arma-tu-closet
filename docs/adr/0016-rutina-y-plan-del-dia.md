# ADR-016 — Rutina habitual y plan del día, separados de la ocasión

- Fecha: 10/12/2026.
- Estado: **aceptada** por el titular el 10/12/2026, a partir de su especificación «Lifestyle onboarding y planes contextuales».
- Alcance: el onboarding, Hoy, Mi estilo y el documento local. No cambia la puntuación del recomendador ni las etiquetas de las prendas.

## Contexto

El onboarding pedía una sola ocasión y Hoy la guardaba en `context.occasion` sin fecha. Una vida real mezcla trabajo remoto, ejercicio, pendientes y salidas en la misma semana, y una ocasión elegida para una boda seguía vigente días después. Además, Tenue se usa de vez en cuando: no puede depender de que la persona la abra a diario ni registre lo que se puso.

## Decisión

- Un catálogo de ocho actividades (`home`, `work`, `study`, `exercise`, `errands`, `leisure`, `social`, `events`) en [`src/domain/activities.ts`](../../src/domain/activities.ts), con un mapeo explícito a las ocasiones que ya existen. Las prendas conservan sus ocasiones.
- **Rutina** (`lifestyle.activities`): de cero a ocho actividades, sin duplicados. Es una preferencia: ordena los planes que Hoy ofrece primero y se edita en el onboarding y en Mi estilo.
- **Plan del día** (`plan: { activity, localDate }`): uno a la vez, elegido en Hoy. Solo vale en su fecha local (`YYYY-MM-DD`); al cambiar el día deja de usarse sin borrarse. Elegirlo no registra uso ni entra a la rutina.
- `resolvePlan` decide el contexto: el plan si es de hoy; si no, la única actividad de la rutina, salvo Eventos; si no, un día ordinario (`casual`). La fecha la da la interfaz: `useLocalDay` la relee al volver al primer plano y al pasar la medianoche con la app abierta.
- Ambos campos son opcionales en la versión 3, como `hapticsEnabled` y `styleGoal`; la clave no cambia. Al leer un documento sin rutina, se deriva de su ocasión solo cuando es específica: trabajo → `work`, actividad física → `exercise`, salida → `social`. Día a día y evento formal dejan la rutina vacía, para no inventar un hábito.
- `context.occasion` se sigue guardando y se actualiza al elegir un plan, por compatibilidad; Hoy usa siempre la ocasión que resuelve `resolvePlan`.

## Alternativas

- Varias ocasiones en lugar de actividades: más corto, pero «Salida» y «Día a día» no distinguen un home office de unas diligencias.
- El día por momentos (mañana, tarde, noche): pide un motor que combine outfits; queda para después.
- Subir el documento a la versión 4: no hace falta para dos campos opcionales y obligaría a otra migración completa.

## Consecuencias

Hoy siempre abre con un outfit, sin preguntas. Dos actividades con la misma ocasión (En casa y Estudio) dan hoy las mismas sugerencias; la interfaz muestra el nombre del plan, pero no promete diferencias. Un plan de días pasados queda guardado hasta el siguiente cambio, sin efecto.

## Revisión

Revisar cuando una actividad necesite varias afinidades de ocasión, o cuando se quiera distinguir entre semana y fin de semana.
