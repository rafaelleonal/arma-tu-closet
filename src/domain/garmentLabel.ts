export type GarmentLabel = {
  brand: string;
  model: string;
  size: string;
  composition: string;
};

export const GARMENT_LABEL_LIMITS = {
  brand: 60,
  model: 100,
  size: 24,
  composition: 180,
} as const;

const recognizableBrands =
  /^(?:BRUMA|ZARA|MANGO|UNIQLO|H&M|LEVI'S|LEVI’S|NIKE|ADIDAS)$/i;
const unsafe =
  /[@€$£]|https?:|\b(?:precio|price|lavar|wash|chest|bust|waist|hip|pecho|busto|cintura|cadera|body|corporal)\b/i;
// Mexican labels use CH, M, G and EG next to the international letters.
const sizeValue =
  /^(?:[2-6]?X[SLG]|X{2,3}[SLG]|XX?CH|CH|E?EG|[SMLG]|\d{1,3}(?:[.,]5)?|\d{2}\s?x\s?\d{2}|W\s?\d{2}[\s/]*L\s?\d{2}|ONE SIZE|UNITALLA|TALLA ÚNICA|TALLA UNICA)$/i;
const region = /^(?:MEX|MX|EUR|EU|USA|US|UK|INT)\b\.?\s*:?\s*(?=\S)/i;
/** «EUR M» and «M (38)» print one size with extra context. «28/38» prints two. */
function readSize(value: string): string {
  const text = value
    .trim()
    .replace(region, '')
    .replace(/^(\S+)\s*\([^()]{1,12}\)$/, '$1');
  return sizeValue.test(text) ? text : '';
}
const fiber =
  '(?:algod[oó]n|cotton|poli[eé]ster|polyester|elastano|elastane|spandex|lana|wool|lino|linen|viscosa|viscose|nylon|poliamida|polyamide|seda|silk|acr[ií]lico|acrylic|lyocell|modal)';
const compositionValue = new RegExp(
  `^\\d{1,3}(?:[.,]\\d+)?\\s*%\\s*${fiber}(?:\\s*[,;/+]?\\s*\\d{1,3}(?:[.,]\\d+)?\\s*%\\s*${fiber})*$`,
  'i',
);
const fieldLine =
  /^(marca|brand|modelo|model|ref(?:erencia)?\.?|reference|talla|size|composici[oó]n|composition|material(?:es|s)?)(?=\s|:|$)\s*(:|[-–])?\s*(.*)$/i;

// «MODEL WEARS SIZE S» describes the photo; «MARCA REGISTRADA» is a legal notice.
const notAName =
  /\b(?:wears?|wearing|is|usa|viste|lleva|mide|height|altura|estatura|talla|size)\b|^(?:registrad[ao]|new|nueva)$/i;
/** Without a colon only a code or a known brand can follow the word. */
function namesField(key: string, separated: boolean, value: string) {
  if (notAName.test(value)) return false;
  if (separated || key.startsWith('ref')) return true;
  return /^(?:marca|brand)$/.test(key)
    ? recognizableBrands.test(value)
    : /^[\p{L}\d._/-]*\d[\p{L}\d._/-]*$/u.test(value);
}

function unique(values: string[]): string {
  const distinct = new Map(values.map((value) => [value.toUpperCase(), value]));
  return distinct.size === 1 ? [...distinct.values()][0] : '';
}

function validText(value: string, limit: number): boolean {
  return value.length > 0 && value.length <= limit && !unsafe.test(value);
}

function resolveSize(
  lines: readonly string[],
  labelled: string[],
  hasReference: boolean,
): string {
  const selection = /^(?:talla seleccionada|selected size)\s*:\s*(.*)$/i;
  const selected = lines.filter((line) => selection.test(line));
  if (selected.length) {
    const values = selected.map((line) => readSize(selection.exec(line)![1]));
    return values.every(Boolean) ? unique(values) : '';
  }
  // A list on a store page is never a selection, even when OCR splits rows.
  if (
    lines.some((line) =>
      /^(?:tallas? disponibles|available sizes|tallas|sizes)\b/i.test(line),
    )
  )
    return '';
  if (
    labelled.some((value) => /^\d/.test(value)) &&
    lines.some(
      (line) => /^\d{1,3}(?:[.,]5)?$/.test(line) && !labelled.includes(line),
    )
  )
    return '';
  const hasOptions = lines.some((line) => {
    const tokens = line
      .replace(/^(?:size|talla)\s*:?\s*/i, '')
      .split(/[\s,;/]+/);
    return tokens.length > 1 && tokens.every((token) => sizeValue.test(token));
  });
  if (hasOptions) return '';
  // Bare numbers may be prices or washing codes. Only named sizes corroborate a label.
  const bare = lines.map(readSize).filter((size) => size && !/^\d/.test(size));
  if (!labelled.length && !hasReference) return '';
  return unique([...labelled, ...bare]);
}

/** Visible text only: proposals require confirmation; no fit or size inference. */
export function parseGarmentLabel(lines: readonly string[]): GarmentLabel {
  const candidates: Record<keyof GarmentLabel, string[]> = {
    brand: [],
    model: [],
    size: [],
    composition: [],
  };
  const normalized = lines
    .flatMap((line) => line.split(/\r?\n|[|·\t]/))
    .map((line) => line.trim().replace(/\s+/g, ' '))
    .filter(Boolean);
  for (let index = 0; index < normalized.length; index += 1) {
    const line = normalized[index];
    if (unsafe.test(line)) continue;
    const explicit = fieldLine.exec(line);
    if (explicit) {
      const key = explicit[1].toLowerCase();
      const value = explicit[3] || normalized[index + 1] || '';
      if (fieldLine.test(value)) continue;
      const named = namesField(key, !!explicit[2] || !explicit[3], value);
      if (/^(marca|brand)$/.test(key)) {
        if (
          named &&
          validText(value, GARMENT_LABEL_LIMITS.brand) &&
          /^[\p{L}][\p{L}\d &'’.-]*$/u.test(value)
        )
          candidates.brand.push(value);
      } else if (/^(talla|size)$/.test(key)) {
        const size = readSize(value);
        if (size) candidates.size.push(size);
      } else if (/^(modelo|model|ref|reference)/.test(key)) {
        if (
          named &&
          validText(value, GARMENT_LABEL_LIMITS.model) &&
          /^[\p{L}\d][\p{L}\d ._'’/-]*$/u.test(value)
        )
          candidates.model.push(value);
      } else {
        addComposition(value, candidates.composition);
      }
      continue;
    }
    if (recognizableBrands.test(line)) candidates.brand.push(line);
    addComposition(line, candidates.composition);
  }
  return {
    brand: unique(candidates.brand),
    model: unique(candidates.model),
    size: resolveSize(
      normalized,
      candidates.size,
      Boolean(unique(candidates.brand) && unique(candidates.model)),
    ),
    composition: unique(candidates.composition),
  };
}

function addComposition(value: string, candidates: string[]): void {
  if (
    value.length > GARMENT_LABEL_LIMITS.composition ||
    !compositionValue.test(value)
  )
    return;
  const total = [...value.matchAll(/(\d+(?:[.,]\d+)?)\s*%/g)].reduce(
    (sum, match) => sum + Number(match[1].replace(',', '.')),
    0,
  );
  if (total === 100) candidates.push(value);
}

/** Offer only the sizes printed as alternatives, never a default selection. */
export function printedSizes(lines: readonly string[]): string[] {
  const rows = lines
    .flatMap((line) => line.split(/\r?\n/))
    .map((line) => line.trim())
    .filter(Boolean);
  const heading =
    /^(?:tallas disponibles|available sizes|tallas|sizes)\s*:?\s*(.*)$/i;
  const index = rows.findIndex((row) => heading.test(row));
  if (index === -1 || rows.slice(index + 1).some((row) => heading.test(row)))
    return [];
  const inline = heading.exec(rows[index])?.[1];
  const candidates = inline ? [inline] : rows.slice(index + 1);
  const choices = new Set<string>();
  for (const row of candidates) {
    const tokens = row.split(/[\s,|·]+/);
    if (!tokens.every((token) => sizeValue.test(token))) break;
    for (const token of tokens) choices.add(token.toUpperCase());
    if (choices.size > 12) return [];
    if (tokens.length > 1) break;
  }
  return choices.size < 2 ? [] : [...choices];
}

/** A row such as «Talla: CH» that prints exactly one size. */
export function printsSize(row: string): boolean {
  const match = /^(?:talla|size)\s*(?::|[-–])?\s*(\S.*)$/i.exec(row.trim());
  return !!match && !!readSize(match[1]);
}
