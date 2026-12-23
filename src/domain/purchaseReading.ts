import { parseGarmentLabel, printedSizes } from './garmentLabel';
import { COLOR_OPTIONS, type Category, type ColorId } from './types';

const garmentWords: [Category, RegExp][] = [
  [
    'layer',
    /^(chamarra|chaqueta|cazadora|abrigo|saco|gabardina|blazer|jacket|coat|cardigan|cárdigan)\b/i,
  ],
  [
    'top',
    /^(playera|camiseta|camisa|blusa|suéter|sudadera|top|shirt|t-shirt|tee|sweater|hoodie)\b/i,
  ],
  [
    'bottom',
    /^(jeans|vaqueros|pantalón|pantalones|shorts|falda|skirt|trousers|pants)\b/i,
  ],
  ['one-piece', /^(vestido|jumpsuit|dress|enterizo)\b/i],
  ['shoes', /^(tenis|sandalias|botas|zapatos|sneakers|boots|heels|shoes)\b/i],
  ['accessory', /^(gorra|bolsa|bolso|cinturón|bufanda|scarf|belt|bag|cap)\b/i],
];
const names: Record<ColorId, string[]> = {
  azul: ['azul', 'índigo', 'indigo', 'blue', 'navy'],
  negro: ['negro', 'negra', 'black'],
  blanco: ['blanco', 'blanca', 'white'],
  verde: ['verde', 'green'],
  gris: ['gris', 'grey', 'gray'],
  rojo: ['rojo', 'roja', 'red'],
  rosa: ['rosa', 'pink'],
  amarillo: ['amarillo', 'amarilla', 'yellow'],
  morado: ['morado', 'morada', 'purple'],
  beige: ['beige'],
  cafe: ['café', 'cafe', 'marrón', 'brown'],
  naranja: ['naranja', 'orange'],
};
function productName(rows: readonly string[]) {
  const choices = new Map<string, Category>();
  for (const row of rows) {
    const text = row
      .trim()
      .replace(/^(?:modelo|model)\s*:\s*/i, '')
      .replace(/\s+/g, ' ');
    if (!/^[\p{L} '-]{3,48}$/u.test(text)) continue;
    const subject = text.replace(
      /^(?:red|navy|blue|white|brown|grey|gray|black|green|pink|beige|yellow|orange|purple) /i,
      '',
    );
    const category = garmentWords.find(([, pattern]) =>
      pattern.test(subject),
    )?.[0];
    if (category) choices.set(text, category);
  }
  if (choices.size !== 1) return { ambiguous: choices.size > 1 };
  const [name, category] = [...choices.entries()][0];
  return { name, category };
}
type Subject = { category?: Category; kind?: 'jacket' };

function explicitColor(rows: readonly string[]) {
  const lines = rows.flatMap((row) => {
    const match = /^colou?r\s*:\s*(\p{L}+)$/iu.exec(row.trim());
    return match ? [match[1].toLowerCase()] : [];
  });
  return lines.length === 1 ? lines : [];
}

/** Keep local suggestions reversible. Disagreement should cost only one answer. */
export function purchaseReading(
  rows: readonly string[],
  dominant?: string,
  subject?: Subject,
) {
  const title = productName(rows);
  const conflict =
    title.ambiguous ||
    (title.category &&
      subject?.category &&
      title.category !== subject.category);
  const name = conflict ? undefined : title.name;
  const category = conflict ? undefined : (title.category ?? subject?.category);
  const words = name?.toLowerCase().split(/[ -]/) ?? [];
  const colors = COLOR_OPTIONS.filter((id) =>
    words.some((word) => names[id].includes(word)),
  );
  if (!colors.length && !conflict) {
    const [marked] = explicitColor(rows);
    const match = COLOR_OPTIONS.find((id) => names[id].includes(marked));
    if (match) colors.push(match);
  }
  const observed = COLOR_OPTIONS.find((id) => id === dominant);
  if (!colors.length && observed) colors.push(observed);
  const safeRows = conflict ? [] : rows;
  const label = parseGarmentLabel(safeRows);
  const options = printedSizes(safeRows);
  // Only a photographed tag after the wearer says they tried it on.
  const tagSize =
    !options.length &&
    safeRows.some((row) =>
      /^(?:talla|size)\s*[:\-]?\s*(?:[0-9]|[xsml])/i.test(row.trim()),
    ) &&
    !safeRows.some((row) =>
      /^(?:talla seleccionada|selected size|tallas|sizes|available sizes)\b/i.test(
        row.trim(),
      ),
    )
      ? label.size
      : '';
  // A catalog selection says nothing about the size actually tried on.
  return {
    name,
    category,
    colors,
    info: { ...label, size: '' },
    options,
    tagSize,
    jacket: category === 'layer' && !name && subject?.kind === 'jacket',
  };
}
export type PurchaseReading = ReturnType<typeof purchaseReading>;
