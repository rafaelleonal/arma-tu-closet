import { readFile } from 'node:fs/promises';
// Isolated preview assets. The same fixture data supplies the simulated OCR lines.
// Nothing here is a store, image recognizer, purchase link, or personal photo.
import sharp from 'sharp';
const root = new URL('../../assets/demo/', import.meta.url);
const png = async (input, size) =>
  sharp(input)
    .resize({
      width: size,
      height: size,
      fit: 'inside',
      withoutEnlargement: true,
    })
    .png({ palette: true, colors: 112 })
    .toBuffer();
const embed = (bytes) => 'data:image/png;base64,' + bytes.toString('base64');
export async function samplePhotos() {
  const approved = await readFile(
    new URL('../marketplace/approved.html', import.meta.url),
    'utf8',
  );
  const photo = approved.match(
    /\.interior\{background-image:url\("(data:image\/webp;base64,[A-Za-z0-9+/=]+)"\)/,
  )?.[1];
  const shot = approved.match(
    /\.chaqueta\{background-image:url\("data:image\/webp;base64,([A-Za-z0-9+/=]+)"\)/,
  )?.[1];
  if (!photo || !shot) throw new Error('Missing approved shop photo');
  const jacket = await png(
    new URL('chamarra-mezclilla.png', root).pathname,
    430,
  );
  const picture = (w, h, parts) =>
    Buffer.from(
      `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}"><rect width="100%" height="100%" fill="#faf9f5"/><g font-family="Arial" fill="#242427">${parts}</g></svg>`,
    );
  const page = picture(
    520,
    780,
    `<text x="260" y="52" font-size="28" font-weight="bold" letter-spacing="9" text-anchor="middle">BRUMA</text>
 <rect x="18" y="76" width="484" height="460" fill="#ede9e3"/>
 <text x="30" y="594" font-size="35" font-weight="bold">Chamarra Índigo</text>
 <text x="30" y="637" font-size="23" fill="#656466">REF. BR-1420</text>
 <text x="30" y="692" font-size="22">Tallas disponibles</text>
 <text x="30" y="750" font-size="26">S</text><text x="115" y="750" font-size="26">M</text><text x="200" y="750" font-size="26">L</text>`,
  );
  const label = picture(
    500,
    336,
    `<rect x="10" y="10" width="480" height="316" fill="none" stroke="#ccc5ba" stroke-width="2" stroke-dasharray="6,4"/>
 <g text-anchor="middle"><text x="250" y="78" font-size="37" font-weight="bold" letter-spacing="6">BRUMA</text>
 <text x="250" y="139" font-size="27">REF. BR-1420</text>
 <text x="250" y="213" font-size="45" font-weight="bold">Talla M</text>
 <text x="250" y="276" font-size="25">100% algodón</text></g>`,
  );
  // Synthetic person, already generated for Tenue: nobody's photo is used.
  const crop = async (name, box) =>
    'data:image/jpeg;base64,' +
    (
      await sharp(new URL(name, root).pathname)
        .extract(box)
        .resize({ width: 460, withoutEnlargement: true })
        .jpeg({ quality: 84 })
        .toBuffer()
    ).toString('base64');
  const mirror = async (name) => {
    const { width, height } = await sharp(
      new URL(name, root).pathname,
    ).metadata();
    // The edges carry marks of the screen they were captured from.
    const x = Math.round(width * 0.12),
      y = Math.round(height * 0.03);
    return crop(name, {
      left: x,
      top: y,
      width: width - 2 * x,
      height: height - 2 * y,
    });
  };
  const worn = { left: 650, top: 0, width: 580, height: 1254 };
  const size = await sharp(jacket).metadata();
  const screen = await sharp(page)
    .composite([
      {
        input: jacket,
        top: 76 + Math.floor((460 - size.height) / 2),
        left: Math.floor((520 - size.width) / 2),
      },
    ])
    .png({ palette: true })
    .toBuffer();
  return {
    __QA_PERSON__: await mirror('tenue-try-on-original.jpg'),
    __QA_WORN_ALONE__: await mirror('tenue-try-on-result.jpg'),
    __QA_WORN_DRESS__: await crop('market-dress-pair.png', worn),
    __QA_WORN_JEANS__: await crop('market-jeans-pair.png', worn),
    __QA_STORE__: embed(screen),
    __QA_SHOP_CUTOUT__: embed(await png(Buffer.from(shot, 'base64'), 440)),
    __QA_PHOTO__:
      'data:image/jpeg;base64,' +
      (
        await sharp(Buffer.from(photo.split(',')[1], 'base64'))
          .resize({ width: 610, withoutEnlargement: true })
          .jpeg({ quality: 86 })
          .toBuffer()
      ).toString('base64'),
    __QA_LABEL__: embed(await png(label, 500)),
    __QA_JACKET__: embed(jacket),
  };
}
