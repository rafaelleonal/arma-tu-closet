# Sitio de Tenue

Ejecuta `pnpm build:site` en la raíz. El resultado autocontenido es `website/dist/`. Abre `index.html` o sirve la carpeta como sitio estático. No requiere JavaScript del lado del visitante, API, cookies, cuenta ni variables de entorno. Publicar únicamente el contenido de esa carpeta evita exponer la app web.

| Español | English |
|---|---|
| index.html | en.html |
| terminos.html | terms.html |

Niebla abre por defecto. El enlace de la cabecera alterna con Lavanda. Las variantes con prefijo `lavanda-` conservan el idioma y la página. La disponibilidad figura en las preguntas frecuentes.

Las páginas se generan en [build.ts](build.ts) con [estilos compartidos](styles.css) y catálogos exclusivos de la web en [español](../src/i18n/website/es.ts) e [inglés](../src/i18n/website/en.ts). Los enlaces son relativos. La portada usa controles de radio nativos para vestir al fantasma y elementos `details` para las preguntas.

Las imágenes WebP de [assets](assets/) son exportaciones transparentes de [Tenue](../src/components/Tenue.tsx) a 900 px (144 px para el logo), con las telas y escenas existentes. El logo y la camisa con audífonos usan azul marino en Niebla y violeta en Lavanda, con los ojos del color del fondo claro. La lupa y la chamarra con espejo conservan el azul marino original. Chicle aporta la cámara con camisa, las cajas y el café con bufanda. Salvia aporta el suéter con muestras. No se generaron ilustraciones nuevas. Se usan las fuentes del sistema.

Antes de publicar, confirmar el nombre legal y el contacto del responsable, revisar los términos para la jurisdicción de lanzamiento y preparar el aviso de privacidad según los servicios realmente activos. La referencia para México incluye la [Ley Federal de Protección al Consumidor](https://www.diputados.gob.mx/LeyesBiblio/pdf/LFPC.pdf) y la [Ley Federal de Protección de Datos Personales en Posesión de los Particulares](https://www.diputados.gob.mx/LeyesBiblio/pdf/LFPDPPP.pdf). Sustituir el estado de pruebas cuando exista un enlace de distribución.
