export const EXAMPLE_JACKET = { widthCm: 54, lengthCm: 62 } as const;
type NoMeasurement = { status: 'empty' | 'invalid' };
export type MeasurementComparison =
  NoMeasurement | { status: 'valid'; differenceCm: number };

/** Flat garment measurements only. Integer hundredths avoid floating point drift. */
export function parseMeasurement(
  input: string,
): NoMeasurement | { status: 'valid'; hundredths: number } {
  const normalized = input.trim();
  if (!normalized) return { status: 'empty' };
  if (!/^\d{1,3}([.,]\d{1,2})?$/.test(normalized)) return { status: 'invalid' };
  const [whole, fraction = ''] = normalized.replace(',', '.').split('.');
  const hundredths = Number(whole) * 100 + Number(fraction.padEnd(2, '0'));
  if (hundredths <= 0 || hundredths > 20000) return { status: 'invalid' };
  return { status: 'valid', hundredths };
}

export function compareJacketMeasurement(
  input: string,
  targetCm: number,
): MeasurementComparison {
  const measure = parseMeasurement(input);
  if (measure.status !== 'valid') return measure;
  if (!Number.isFinite(targetCm) || targetCm <= 0 || targetCm > 200)
    return { status: 'invalid' };
  return {
    status: 'valid',
    differenceCm: (Math.round(targetCm * 100) - measure.hundredths) / 100,
  };
}
