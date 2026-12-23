import { parseMeasurement } from './compareJacket';
export type SaleCondition = 'good' | 'worn';
export interface SaleDraftInput {
  photo: boolean;
  size: string;
  brand: string;
  condition?: SaleCondition;
  defect: string;
  price: string;
  widthCm?: string;
  lengthCm?: string;
}
export interface SalePreview {
  size: string;
  brand?: string;
  condition: SaleCondition;
  defect: string;
  priceMxn: string;
  widthCm?: string;
  lengthCm?: string;
}

/** Explicit projection excludes private or unexpected properties from a preview. */
export function reviewSaleDraft(
  input: SaleDraftInput,
): SalePreview | undefined {
  const amount = input.price.trim().replace(',', '.');
  const price = Number(amount);
  if (
    !input.photo ||
    !input.size.trim() ||
    input.size.length > 20 ||
    input.brand.length > 60 ||
    (input.condition === 'worn' && !input.defect.trim()) ||
    [input.widthCm, input.lengthCm].some(
      (value) => parseMeasurement(value ?? '').status === 'invalid',
    ) ||
    input.defect.length > 200 ||
    (input.condition !== 'good' && input.condition !== 'worn') ||
    !/^\d{1,6}(\.\d{1,2})?$/.test(amount) ||
    price < 1 ||
    price > 100000
  )
    return;
  return {
    size: input.size.trim(),
    ...(input.brand.trim() ? { brand: input.brand.trim() } : {}),
    condition: input.condition,
    defect: input.defect.trim(),
    priceMxn: price.toFixed(2),
    ...(input.widthCm?.trim() ? { widthCm: input.widthCm.trim() } : {}),
    ...(input.lengthCm?.trim() ? { lengthCm: input.lengthCm.trim() } : {}),
  };
}
