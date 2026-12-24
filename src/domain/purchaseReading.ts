import { parseGarmentLabel, printedSizes, printsSize } from './garmentLabel';
import { readPrice } from './purchasePrice';
import { COLOR_OPTIONS, type Category, type ColorId } from './types';

type Words = Partial<Record<Category, string>>;
const spanish: Words = {
  layer: 'chamarra chaqueta cazadora abrigo saco gabardina cárdigan',
  top: 'playera camiseta camisa blusa suéter sudadera',
  bottom: 'vaqueros pantalón pantalones falda',
  'one-piece': 'vestido enterizo',
  shoes: 'tenis sandalias botas zapatos',
  accessory: 'gorra bolsa bolso cinturón bufanda',
};
const english: Words = {
  layer: 'blazer jacket coat cardigan',
  top: 'top shirt tshirt tee sweater hoodie',
  bottom: 'jeans shorts skirt trousers pants',
  'one-piece': 'jumpsuit dress',
  shoes: 'sneakers boots heels shoes',
  accessory: 'scarf belt bag cap',
};
function lookup(words: Words) {
  return new Map(
    (Object.entries(words) as [Category, string][]).flatMap(
      ([category, list]) =>
        list.split(' ').map((word) => [word, category] as const),
    ),
  );
}
const spanishWords = lookup(spanish);
const englishWords = lookup(english);
/** After these, English names what the garment has, not what it is. */
const detail = new Set(
  'with without for and in of con sin para de y tipo'.split(' '),
);
/** Shop furniture: the cart button and the best-seller heading are not garments. */
const furniture =
  /^(?:(?:mi |tu |my |your )?(?:bolsa|bag)|top (?:ventas|vendidos|sellers?|rated|picks|marcas|brands))$/i;

/**
 * Spanish names the garment first («Camisa de vestir»); English names it last («Dress shirt»,
 * «Cap sleeve dress»). Only a row that opens with a garment word is read as a title.
 */
function garmentIn(title: string): Category | undefined {
  if (furniture.test(title)) return undefined;
  const words = title
    .toLowerCase()
    .replace(/^t-shirt/, 'tshirt')
    .split(/[ -]/);
  const first = spanishWords.get(words[0]);
  if (first || !englishWords.has(words[0])) return first;
  let category: Category | undefined;
  for (const word of words) {
    if (detail.has(word)) break;
    category = englishWords.get(word) ?? category;
  }
  return category;
}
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
  cafe: ['café', 'cafe', 'marrón', 'marron', 'brown'],
  naranja: ['naranja', 'orange'],
};
/** «Zapatos negros» and «Pantalones azules» say the color in plural. */
function namesColor(id: ColorId, word: string) {
  return [word, word.replace(/s$/, ''), word.replace(/es$/, '')].some((form) =>
    names[id].includes(form),
  );
}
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
    const category = garmentIn(subject);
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
    words.some((word) => namesColor(id, word)),
  );
  if (!colors.length && !conflict) {
    const [marked] = explicitColor(rows);
    const match = marked && COLOR_OPTIONS.find((id) => namesColor(id, marked));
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
    safeRows.some(printsSize) &&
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
    price: readPrice(safeRows),
    jacket: category === 'layer' && !name && subject?.kind === 'jacket',
  };
}
export type PurchaseReading = ReturnType<typeof purchaseReading>;
