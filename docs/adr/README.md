# Decisiones de arquitectura

Estos ADRs documentan las decisiones estructurales aceptadas y su estado de implementación en el prototipo. Los primeros se registraron el 23/10/2026 a partir del código y del objetivo del proyecto. Las alternativas describen el razonamiento de esta revisión; no implican que se hayan construido o medido prototipos de cada una.

| ADR | Decisión | Estado |
|---|---|---|
| [001](0001-react-native-expo.md) | React Native y Expo como base móvil compartida | Aceptada para el prototipo |
| [002](0002-persistencia-local.md) | Datos locales versionados y fotos por plataforma | Aceptada para el prototipo |
| [003](0003-recomendador-local.md) | Recomendador local determinista con contexto explícito | Aceptada para el prototipo |
| [004](0004-servicios-externos-opcionales.md) | Clima automático y análisis opcional con confirmación | Aceptada para el prototipo local; «No pedir GPS» sustituido por ADR-005 |
| [005](0005-ubicacion-para-elegir-ciudad.md) | Ubicación aproximada para elegir la ciudad del clima; primera solicitud automática en Hoy y siguientes al pulsar | Aceptada para el prototipo local |
| [006](0006-recorte-de-fondo-en-dispositivo.md) | Recorte de fondo en el dispositivo con un módulo local y build de desarrollo | Aceptada para el prototipo local (iOS) |
| [007](0007-estructura-del-front-y-reglas-de-lint.md) | Pantallas, hooks y componentes separados; límites de arquitectura y tamaño con ESLint | Aceptada para el prototipo |
| [008](0008-eleccion-opcional-con-ia.md) | Elección opcional entre conjuntos locales válidos | Aceptada para evaluación en desarrollo |
| [009](0009-foto-de-persona-y-objetivo-de-estilo.md) | Foto de la persona con permiso explícito y objetivo de estilo | Foto sustituida por ADR-010; objetivo de estilo vigente |
| [010](0010-colorimetria-en-el-dispositivo.md) | Prueba de colorimetría con la selfie solo en el dispositivo | Aceptada para el prototipo local; ADR-014 abre una excepción para el probador |
| [011](0011-backend-publico-con-cuentas-opcionales.md) | Backend público en NestJS con cuentas opcionales, en un repositorio aparte | Aceptada; cuenta integrada en el cliente para IA remota, sin respaldo ni sincronización del clóset; verificar el despliegue por separado |
| [012](0012-idiomas-con-catalogos-tipados.md) | Español e inglés con catálogos tipados; el dominio y los adaptadores devuelven códigos | Aceptada para el prototipo local |
| [013](0013-estilista-con-ia.md) | Estilista con IA: compone looks con índices de la ropa propia que el cliente valida | Aceptada para evaluación en desarrollo |
| [014](0014-probador-con-foto-de-la-persona.md) | Probador: una foto de la persona sale del dispositivo solo para generar la prueba, con confirmación en cada envío y permiso único en ¿Lo compro? | Aceptada el 6/12/2026; cliente remoto implementado, requiere ruta configurada y verificada; sin ella solo simula en desarrollo |
| [016](0016-rutina-y-plan-del-dia.md) | Rutina habitual y plan del día separados de la ocasión; el plan solo vale en su fecha local | Aceptada el 10/12/2026 |
| [015](0015-calzado-opcional.md) | El calzado es opcional en la base de un outfit; si hay, se incluye | Aceptada el 10/12/2026; ajusta la base de ADR-003 |
| [017](0017-estadisticas-beta.md) | Analítica opcional de la beta por eventos validados y con permiso revocable | Aceptada para la beta de Tenue |
| [018](0018-nochebuena.md) | Preferencias de Navidad, saludo local e ícono alternativo de iPhone | Aceptada el 17/12/2026 |
| [019](0019-memoria-local-del-espejo.md) | Reutilizar pruebas en el iPhone bajo control de la persona | Aceptada el 18/12/2026 |
| [020](0020-ideas-de-corte.md) | Mis versiones guarda referencias de cortes y peinados sin fotos personales | Aceptada para el prototipo local el 18/12/2026 |
| [021](0021-referencias-de-talla.md) | Mis tallas con lectura local en iOS y referencias separadas del clóset | Aceptada el 22/12/2026. Distribución revisada en ADR-022 |
| [022](0022-beta-tienda-ios.md) | Compra y tallas con un perfil específico de TestFlight | Aceptada para la beta de iPhone el 22/12/2026 |
| [023](0023-ideas-de-compra-guardadas.md) | Ideas de compra con su foto y sus vistas guardadas en el dispositivo | Aceptada para la beta de iPhone el 22/12/2026 |

## Cuándo crear un ADR

Registrar una decisión cuando cambie una frontera importante del sistema, el modo de conservar datos, un contrato central o una dependencia costosa de sustituir. Ejemplos futuros: introducir sincronización remota, cambiar la fuente del recomendador o necesitar código nativo que altere el flujo de desarrollo.

Ajustes de texto, paletas, ilustraciones, componentes y pesos concretos del ranking se explican en la guía correspondiente o en la entrega. Las fases propuestas pertenecen al [roadmap](../../ROADMAP.md); no tienen estado de decisión aceptada.

## Convención

Crear `NNNN-titulo-breve.md` con el siguiente número disponible. Incluir:

- Fecha y estado: propuesta, aceptada, rechazada o sustituida.
- Contexto y problema que exige decidir.
- Decisión y alcance concreto.
- Alternativas y motivos de descarte.
- Consecuencias favorables y costos asumidos.
- Condiciones para revisarla y enlaces al código/evidencia.

Si cambia una decisión, crear un nuevo ADR y marcar el anterior como sustituido con enlace al sucesor. Conservar el contexto original; corregir errores factuales de forma explícita. La aceptación corresponde a una decisión dentro del alcance acordado del proyecto, no a una aprobación automática de todo el roadmap.
