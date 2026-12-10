# ADR-015 — El calzado es opcional en la base de un outfit

- Fecha: 10/12/2026.
- Estado: **aceptada** por el titular el 10/12/2026 («Opcional siempre»).
- Alcance: el recomendador local ([`recommendations.ts`](../../src/domain/recommendations.ts)), el estilista ([`stylist.ts`](../../src/domain/stylist.ts) y el prompt de [`server/stylist.ts`](../../server/stylist.ts)), el compositor manual y el clóset vacío. Ajusta la base que fija [ADR-003](0003-recomendador-local.md).

## Contexto

Hasta ahora la base válida era arriba + abajo + calzado, o prenda completa + calzado. Al probar la build 1.0.0 (6) en TestFlight, el titular notó que pedir calzado frena el primer outfit: mucha gente fotografía primero lo que se pone en el cuerpo, y en casa o en home office el calzado pesa poco en la decisión.

## Decisión

- La base es arriba + abajo, o una prenda completa. Calzado, capa y accesorio son opcionales, como mucho uno de cada uno.
- Si hay calzado disponible y sin color excluido, el recomendador lo incluye en cada propuesta; sin calzado, la base va sola. No se inventa un par.
- Sin calzado en el outfit no se avisa «Calzado sin marcar para lluvia»: no hay nada que marcar.
- El estilista acepta looks sin calzado y pide al menos dos prendas disponibles.
- El compositor manual solo exige la base; el calzado queda entre las opciones.
- El clóset vacío pide dos prendas para el primer outfit y muestra el calzado como opcional.

## Alternativas

- Calzado opcional solo al empezar, y obligatorio en cuanto haya un par: más reglas que explicar y un cambio de comportamiento difícil de entender.
- Mantenerlo obligatorio: conserva outfits completos, pero retrasa el primer resultado.

## Consecuencias

El primer outfit llega con dos prendas. Un outfit sin calzado puede quedar incompleto para salir; con calzado en el clóset eso no pasa, porque siempre se incluye. `MissingPiece` conserva `shoes` por compatibilidad, pero el recomendador ya no lo devuelve y `onePieceWouldDo` es siempre verdadero.

## Revisión

Revisar si las personas guardan outfits sin calzado y luego se quejan de que falta, o si conviene un aviso suave cuando el clima o la ocasión lo piden.
