export const CURRENCIES = ['MXN', 'USD', 'EUR'] as const;
/** What the store shows. Without a currency the page printed only «$». */
export type Price = { amount: number; currency?: (typeof CURRENCIES)[number] };

export const PRICE_LIMIT = 1_000_000;
const number = String.raw`\d{1,3}(?:[,. ]\d{3})+(?:[.,]\d{1,2})?|\d+(?:[.,]\d{1,2})?`;
const printed = new RegExp(
  String.raw`(US\$|USD\s*\$?|MXN\s*\$?|MX\$|EUR|€|\$)\s*(${number})(?!\d|[.,]\d)(?:\s*(MXN|USD|EUR|€))?|(?<![\d.,])(${number})(?!\d|[.,]\d)\s*(MXN|USD|EUR|€|pesos\b)`,
  'gi',
);
const discount = /[-–]?\s*\d{1,2}\s*%(?:\s*(?:off|dto\.?|de descuento))?/gi;
/** Installments, shipping, coupons and «from»: amounts that are not what the piece costs. */
const another =
  /(?<!\p{L})(?:msi|mes(?:es)?|mensual\p{L}*|quincen\p{L}*|pagos?|payments?|months?|env[ií]os?|shipping|desde|from|ahorr\p{L}*|sav(?:e|ings?)|descuento|off|cup[oó]n|coupon|gratis|free|m[ií]nim\p{L}*|puntos|points|regalo|gift)(?!\p{L})/iu;

function toAmount(text: string) {
  const [, whole, cents] = /^(.*?)(?:[.,](\d{1,2}))?$/.exec(text)!;
  const amount = Number(whole.replace(/\D/g, '') + '.' + (cents ?? '0'));
  return amount > 0 && amount <= PRICE_LIMIT ? amount : undefined;
}
function toCurrency(mark = ''): Price['currency'] {
  if (/€|EUR/i.test(mark)) return 'EUR';
  if (/US/i.test(mark)) return 'USD';
  return /MX|pesos/i.test(mark) ? 'MXN' : undefined;
}
function pricesIn(row: string): Price[] {
  const text = row.replace(discount, ' ');
  if (another.test(text)) return [];
  return [...text.matchAll(printed)].flatMap((match) => {
    const amount = toAmount(match[2] ?? match[4]);
    const currency = toCurrency([match[1], match[3], match[5]].join(' '));
    return amount ? [{ amount, ...(currency ? { currency } : {}) }] : [];
  });
}

/**
 * The price of the piece in a store page, or nothing. The reader cannot see that a price is
 * crossed out: with two together, the one before the discount goes first or shares the row.
 */
export function readPrice(rows: readonly string[]): Price | undefined {
  const found = rows.flatMap((row, index) =>
    pricesIn(row).map((price) => ({ price, index })),
  );
  const distinct = found.filter(
    ({ price }, index) =>
      found.findIndex((other) => other.price.amount === price.amount) === index,
  );
  if (distinct.length === 1) return distinct[0].price;
  if (distinct.length !== 2) return undefined;
  const [first, second] = distinct;
  if (first.price.currency !== second.price.currency) return undefined;
  if (first.index === second.index)
    return first.price.amount < second.price.amount
      ? first.price
      : second.price;
  return second.index - first.index === 1 &&
    first.price.amount > second.price.amount
    ? second.price
    : undefined;
}

/** What the person writes: «1299», «1,299.50» or «US$60». */
export function typedPrice(
  text: string,
  currency?: Price['currency'],
): Price | undefined {
  const value = text.trim();
  const [price, ...rest] = pricesIn(value);
  if (price && !rest.length)
    return { ...(currency && !price.currency ? { currency } : {}), ...price };
  if (!new RegExp(`^(?:${number})$`).test(value)) return undefined;
  const amount = toAmount(value);
  return amount ? { amount, ...(currency ? { currency } : {}) } : undefined;
}

export function formatPrice({ amount, currency }: Price) {
  const [whole, cents] = amount.toFixed(2).split('.');
  const text =
    whole.replace(/\B(?=(\d{3})+$)/g, ',') +
    (cents === '00' ? '' : `.${cents}`);
  if (currency === 'EUR') return `€${text}`;
  if (currency === 'USD') return `US$${text}`;
  return `$${text}${currency ? ` ${currency}` : ''}`;
}
