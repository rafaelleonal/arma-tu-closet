# ADR-018 — Apariencia de Navidad e ícono opcional

Aceptada el 17/12/2026 para el prototipo.

## Contexto

Una temporada debe terminar sin perder el tema elegido ni requerir una nueva instalación. El cambio del ícono es visible fuera de la app y [iOS muestra un aviso](https://developer.apple.com/documentation/xcode/configuring-your-app-to-use-alternate-app-icons).

## Decisión

La [apariencia v3](../../src/storage/schema.ts) acepta dos booleanos opcionales. Si faltan, la migración por lectura activa la decoración y mantiene el ícono habitual. Solo el valor explícito `christmasIcon: true` habilita la sincronización. `christmasEnabled: false` desactiva ambas. Un valor con tipo incorrecto produce un error de carga recuperable. Se mantienen la clave, la versión, la cola de escritura y el tema base del [ADR-002](0002-persistencia-local.md).

La [fecha del saludo](../../src/storage/christmasGreeting.ts) usa una sola clave local, `@tenue/last-christmas-greeting`. Se evita reescribir todas las prendas y fotos al saludar. Si falla esa escritura, el saludo puede repetirse al volver a abrir. No se guarda un historial de aperturas.

## Alternativas y consecuencias

Sustituir el ícono principal obligaría a publicar otra build al acabar diciembre. Se incluyen dos variantes de Nochebuena en el catálogo de iOS y se utiliza el módulo local de apariencia. [La sincronización](../../src/hooks/useChristmasIcon.ts) ocurre en primer plano y reintenta al volver si iOS falla. No hay tareas en segundo plano. Android y web conservan su ícono. Revisar esta decisión si se añade otro calendario, un selector permanente de íconos o soporte para otros lanzadores.
