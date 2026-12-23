# ADR-022 · Compra y tallas en TestFlight

22 de diciembre de 2026. Aceptada para la prueba de las fases 01 y 02 A/B en iPhone.

## Contexto

Rafael pidió probar la cámara y las etiquetas en TestFlight con el clóset que ya usa. Instalar un cliente de desarrollo exigiría otra app, otro clóset y Metro. TestFlight ejecuta la compilación Release, que excluía el recorrido y el lector según [ADR-021](0021-referencias-de-talla.md).

## Decisión

El [perfil testflight-shop](../../eas.json) hereda el Espejo de testflight-photos. Activa juntos la [pestaña de compra](../../src/screens/shopping.ts) y el [lector de Vision](../../modules/garment-label/ios/GarmentLabel.podspec). La beta excluye la ficha de venta ficticia y los retratos sintéticos. Las demás distribuciones mantienen desactivada la experiencia.

Esta elección aplica a toda la build. Cualquier persona con acceso a esa versión podrá probarla. No se crean grupos ni se envían invitaciones desde el [comando de envío](../../scripts/testflight-shop.sh). El acceso de los grupos existentes se comprueba en App Store Connect. La autorización se limita a TestFlight.

## Consecuencias y revisión

Se conservan las decisiones sobre datos y fotos del ADR-021. El permiso de envío es el del [ADR-014](0014-probador-con-foto-de-la-persona.md#permiso-único-en-lo-compro). El reconocimiento local de una etiqueta aporta la talla impresa. El ajuste lo declara la persona. Volver al perfil habitual oculta la entrada y conserva los datos locales. Para ampliar la distribución, revisar la [prueba en iPhone](../prueba-iphone.md#compra-y-tallas-en-testflight) y los errores de reconocimiento con dirección.
