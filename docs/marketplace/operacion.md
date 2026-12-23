# Operación del marketplace

Propuesta del 21/12/2026 para fases futuras. Dirección debe resolver las decisiones abiertas antes de habilitar operaciones reales. Este documento desarrolla [Otra vuelta](../moda-circular.md) y los límites del [backend público](../backend-publico.md#5-preparación-para-el-marketplace). No selecciona proveedor ni fija tarifas.

## Una prenda, un pedido

La primera operación propuesta conecta a una persona que vende una pieza única con una que la compra. El anuncio tiene fotos elegidas, medidas en plano, estado, defectos, precio y zona amplia. La ficha explica el total y la forma de entrega antes de confirmar.

El clóset privado, el anuncio, la reserva, el pago y la entrega conservan estados independientes. Retirar un anuncio no cancela un cobro pendiente. Un retorno a la app tampoco confirma por sí solo un pago.

| Momento | Resultado que debemos garantizar | Incidencia que debe poder resolver soporte |
|---|---|---|
| Publicar | La persona revisa una copia pública independiente y puede retirarla mientras no tenga operación activa. | Foto con datos privados, prenda prohibida por las reglas acordadas o descripción engañosa. |
| Reservar | Una sola persona obtiene la reserva, con vencimiento visible. Quien pierde la reserva no recibe un cobro. | Abandono, expiración o notificación de pago tardía. |
| Pagar | Reintentar conserva el pedido y la intención de cobro. El servidor concilia el resultado con el proveedor. | Resultado incierto, pago rechazado, cobro duplicado o importe diferente al confirmado. |
| Entregar | Cada parte conoce el compromiso de envío o entrega y puede consultar su avance. | Vendedor que no entrega, paquete perdido o entrega a persona equivocada. |
| Recibir | Quien compra confirma recepción o abre una incidencia dentro del plazo acordado. | Defectos omitidos, artículo distinto, talla o medida declarada incorrecta. |
| Resolver | La decisión deja un motivo, un responsable y constancia de los movimientos confirmados. | Reembolso fallido, devolución incompleta, disputa o reclamación posterior al cierre. |

Las decisiones del clóset siguen siendo explícitas. Vender no borra historial privado y recibir no agrega automáticamente la compra al clóset. El reparto de fondos no equivale a retenerlos hasta la entrega. Cualquier protección ofrecida necesita un mecanismo confirmado con el proveedor.

## Responsables del piloto

Antes del primer pedido real, asignar una persona titular y una suplente para soporte. Pueden ser miembros del equipo, pero deben tener horarios y un canal de contacto definido.

| Responsabilidad | Trabajo y evidencia |
|---|---|
| Dirección | Aprueba reglas comerciales, presupuesto máximo, cupo del piloto y facultad para autorizar compensaciones. |
| Soporte | Abre un caso por pedido, escucha ambas partes, pide solo evidencia necesaria, comunica próximos pasos y registra el cierre. |
| Moderación | Revisa anuncios reportados, retira contenido según reglas públicas y gestiona bloqueos con acceso limitado. |
| Ingeniería | Concilia estados e importes, investiga fallos con identificadores de pedido y mantiene una forma de detener nuevas compras. |
| Operación financiera | Verifica cobros, comisiones, reembolsos y disputas contra los registros del proveedor. Escala diferencias sin prometer dinero aún no confirmado. |

La IA puede ayudar a clasificar casos o redactar respuestas para revisión. Una persona resuelve excepciones que impliquen dinero o bloqueo durante el piloto.

## Decisiones pendientes

- Definir qué prendas se aceptan y qué declaraciones o fotos se exigen. Determinar cómo tratar falsificaciones y defectos omitidos.
- Elegir entrega local, envío o ambos, quién contrata y paga, plazos y evidencia admisible.
- Acordar cancelaciones, devoluciones por ajuste, devoluciones por descripción incorrecta y quién paga cada traslado.
- Definir comisión, base de cálculo, impuestos y retenciones que correspondan tras revisión profesional, además de descuentos o compensaciones.
- Confirmar con el proveedor verificación de vendedores, reparto, liberación, conciliación y recuperación de fondos ante reembolsos y disputas.
- Acordar atención, plazo de respuesta, escalamiento, cupo de pedidos y pérdida máxima tolerable del piloto.
- Definir qué datos exige cada etapa, quién los consulta, conservación, eliminación y tratamiento de un pedido activo al cerrar una cuenta.

## Pruebas necesarias

Usar identidades y direcciones ficticias en simulación y sandbox. Los registros técnicos excluyen fotos personales, tarjetas, credenciales y direcciones completas.

| Escenario | Evidencia de aprobación |
|---|---|
| Dos reservas simultáneas | Una gana y la otra recibe estado no disponible. Se mantiene una sola venta posible incluso con solicitudes repetidas. |
| Reserva vencida con pago tardío | El sistema detecta el conflicto antes de adjudicar dos ventas. Aplica la resolución acordada y deja el caso visible. |
| Doble toque y reintento tras pérdida de conexión | Un pedido y un cobro. La misma clave de operación no crea otro cargo. |
| Notificaciones repetidas o fuera de orden | Un resultado final conciliado. Una notificación antigua no revierte una entrega ni duplica una devolución. |
| Cobro aprobado sin retorno a la app | El pedido refleja el resultado confirmado por el proveedor. La compra se puede recuperar al abrir de nuevo. |
| Reembolso repetido, parcial o fallido | El total reembolsado no supera lo cobrado. Cada intento conserva estado verificable y el fallo llega a soporte. |
| Disputa después de liberar fondos | El equipo puede identificar el pedido, conciliar el movimiento y aplicar el procedimiento y presupuesto acordados. |
| No envío, pérdida o artículo incorrecto | Ambas partes reciben información coherente y soporte puede aplicar la política sin editar estados arbitrariamente. |
| Acceso indebido y retirada de publicación | Otra cuenta no puede leer datos privados ni evidencias de casos ajenos. Retirar el anuncio no elimina la trazabilidad del pedido. |
| Fotos y permisos | Solo se publican las fotos confirmadas. Ninguna URL pública expone clóset, Espejo o historial privado. |

## Coste por pedido

Preparar una hoja de escenarios con precio de la prenda, envío, comisión de Tenue, coste del procesador confirmado, impuestos aplicables revisados, devolución, disputa y minutos de soporte. Separar ingreso bruto de margen después de costes. Incluir el caso de venta fallida y el de devolución completa.

Antes del piloto, dirección fija presupuesto y pérdida máxima. Las comisiones no se evalúan solo con pedidos entregados sin incidencias. El coste de IA de comparar o probar una prenda también puede existir aunque nadie compre.

## Paso a sandbox

Proceder cuando la prueba de oferta y demanda de Otra vuelta justifique otra ronda, exista un recorrido revisado de compra y venta y tengamos reglas provisionales para cancelación, entrega y devolución. Ingeniería debe poder demostrar reserva y pedido con simulación. Un proveedor evaluado debe confirmar capacidades y entorno de pruebas para los casos anteriores.

Sandbox usa dinero y personas de prueba. Cada fallo tiene responsable y un resultado esperado escrito. Resolver reservas concurrentes, idempotencia y privacidad antes de conectar el recorrido completo.

## Paso a piloto real

Dirección revisa evidencia del sandbox y decide abrir un cupo acotado. Antes deben estar asignados soporte y suplencia, presupuesto, reglas comunicadas, proveedor confirmado y revisión profesional de las obligaciones aplicables. Las pruebas críticas deben pasar y los reembolsos deben poder ejecutarse y conciliarse.

Definir desde el inicio cómo detener nuevas compras y terminar los pedidos abiertos. Pausar ante duplicación de cobros, doble venta o exposición de datos privados. Registrar también esfuerzo por publicación, compras abandonadas por talla o coste total, minutos de soporte y margen por pedido. Esos resultados determinan si ampliamos la operación.
