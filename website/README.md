# Sitio de Tenue

Ejecuta `pnpm build:site` en la raíz. El resultado autocontenido es `website/dist/`. Abre `index.html` o sirve la carpeta como sitio estático. No requiere JavaScript del lado del visitante, API, cookies, cuenta ni variables de entorno. El [video de presentación](../docs/presentacion-tenue/README.md) se reproduce bajo demanda desde el mismo sitio, con controles nativos, sin reproducción automática y con `preload="none"`. La portada ofrece transcripción en español e inglés.

## Actualizar la landing en Cloudflare Pages

**[tenue-mx.pages.dev](https://tenue-mx.pages.dev/)** se publicó el 18 de diciembre de 2026 en el proyecto `tenue-mx` de [Cloudflare Pages mediante Direct Upload](https://developers.cloudflare.com/pages/get-started/direct-upload/). El panel mostró el plan Free. Solo se sirven archivos estáticos en el subdominio incluido, sin Functions ni dominio comprado. Las [peticiones estáticas son gratuitas](https://developers.cloudflare.com/pages/functions/pricing/) y el video web cabe dentro del [límite de 25 MiB por archivo](https://developers.cloudflare.com/pages/platform/limits/). El alojamiento cubre la landing. La app, el probador remoto y un futuro marketplace se evalúan por separado.

El ZIP se arma desde una lista explícita para excluir exportaciones viejas, fuentes y archivos privados. En macOS, desde la raíz:

```sh
pnpm build:site
cd website/dist
zip -X -FS Tenue-landing.zip index.html en.html terminos.html terms.html lavanda-index.html lavanda-en.html lavanda-terminos.html lavanda-terms.html styles.css assets/*.webp assets/tenue-cover.jpg assets/tenue-28s.mp4
unzip -t Tenue-landing.zip
```

En el [panel de Cloudflare](https://dash.cloudflare.com/), abrir **Workers & Pages → tenue-mx → Create deployment**. Elegir *Production* para actualizar el sitio público o *Preview* para revisar una versión aparte. Subir solo `Tenue-landing.zip`. La carpeta completa puede contener exportaciones anteriores. Una vez cargados los archivos, pulsar **Deploy site**. Los cambios en Git no se publican automáticamente. Direct Upload de Pages exige crear otro proyecto para pasar a integración nativa con Git.

En la primera publicación, los 23 archivos descargados por HTTPS coincidieron byte por byte con el paquete local. Se probó en navegador la navegación entre idiomas, temas y términos, la transcripción y el video hasta el segundo 28. La revisión a 390 px fue en una ventana de navegador. Falta verificar en un teléfono real. Las solicitudes de rangos de bytes del MP4 recibieron el archivo completo (HTTP 200). Tener en cuenta el tamaño si se sustituye el video.

### Otras opciones consideradas

| Otra opción | Criterio de elección |
|---|---|
| [Netlify Free](https://www.netlify.com/pricing/pro-vs-free/) | Alternativa con 300 créditos mensuales. El proyecto se pausa al agotarlos. |
| [Vercel Hobby](https://vercel.com/docs/plans/hobby) | Uso personal y no comercial. Revisar el plan antes de promocionar una actividad comercial. |
| [Railway](https://docs.railway.com/pricing) | Contabiliza recursos por uso. La portada se sirve sin proceso de aplicación. |

## Páginas y recursos

| Español | English |
|---|---|
| index.html | en.html |
| terminos.html | terms.html |

Niebla abre por defecto. El enlace de la cabecera alterna con Lavanda. Las variantes con prefijo `lavanda-` conservan el idioma y la página. La disponibilidad figura en las preguntas frecuentes.

Las páginas se generan en [build.ts](build.ts) con [estilos compartidos](styles.css) y catálogos exclusivos de la web en [español](../src/i18n/website/es.ts) e [inglés](../src/i18n/website/en.ts). Los enlaces son relativos. La portada usa controles de radio nativos para vestir al fantasma y elementos `details` para las preguntas.

Las imágenes WebP de [assets](assets/) son exportaciones transparentes de [Tenue](../src/components/Tenue.tsx) a 900 px (144 px para el logo), con las telas y escenas existentes. El logo y la camisa con audífonos usan azul marino en Niebla y violeta en Lavanda, con los ojos del color del fondo claro. La lupa y la chamarra con espejo conservan el azul marino original. Chicle aporta la cámara con camisa, las cajas y el café con bufanda. Salvia aporta el suéter con muestras. No se generaron ilustraciones nuevas. Se usan las fuentes del sistema.

Queda pendiente confirmar el nombre legal y el contacto del responsable, revisar los términos para la jurisdicción de lanzamiento y preparar el aviso de privacidad según los servicios realmente activos. La referencia para México incluye la [Ley Federal de Protección al Consumidor](https://www.diputados.gob.mx/LeyesBiblio/pdf/LFPC.pdf) y la [Ley Federal de Protección de Datos Personales en Posesión de los Particulares](https://www.diputados.gob.mx/LeyesBiblio/pdf/LFPDPPP.pdf). Sustituir el estado de pruebas cuando exista un enlace de distribución.
