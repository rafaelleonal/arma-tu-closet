import {
  CATEGORIES,
  COLOR_OPTIONS,
  FITS,
  GARMENT_KINDS,
  PATTERNS,
  kindsFor,
  type Category,
  type Fit,
  type GarmentKind,
  type Pattern,
} from '../domain/types';

export const MAX_IMAGE_BYTES = 4 * 1024 * 1024;

export interface GarmentSuggestion {
  name: string;
  category: Category;
  colors: string[];
  /** Optional visible description; a kind always belongs to the suggested category. */
  kind?: GarmentKind;
  pattern?: Pattern;
  fit?: Fit;
}

const REQUIRED_KEYS = ['name', 'category', 'colors'];
const OPTIONAL_KEYS = ['kind', 'pattern', 'fit'];

function invalid(): never {
  throw new Error('La sugerencia de prenda no es válida.');
}

/** Absent, undefined or null means "not proposed"; anything else must be a listed value. */
function optional<T extends string>(
  value: unknown,
  allowed: readonly T[],
): T | undefined {
  if (value === undefined || value === null) return undefined;
  if (
    typeof value !== 'string' ||
    !(allowed as readonly string[]).includes(value)
  )
    invalid();
  return value as T;
}

/**
 * Shared client/server boundary. Suggestions never contain inferred operational attributes.
 * An unknown optional value rejects the whole suggestion, like any other field. A real kind
 * that belongs to another category is only dropped: the person still reviews name, category
 * and colors, and losing them over an optional detail would cost more than it protects.
 */
export function parseGarmentSuggestion(value: unknown): GarmentSuggestion {
  if (!value || typeof value !== 'object' || Array.isArray(value)) invalid();
  const candidate = value as Record<string, unknown>;
  if (
    Object.keys(candidate).some(
      (key) => ![...REQUIRED_KEYS, ...OPTIONAL_KEYS].includes(key),
    ) ||
    typeof candidate.name !== 'string' ||
    !candidate.name.trim() ||
    candidate.name.trim().length > 60 ||
    /[\u0000-\u001f\u007f]/.test(candidate.name) ||
    typeof candidate.category !== 'string' ||
    !(CATEGORIES as readonly string[]).includes(candidate.category) ||
    !Array.isArray(candidate.colors) ||
    !candidate.colors.length ||
    candidate.colors.length > COLOR_OPTIONS.length ||
    candidate.colors.some(
      (color) =>
        typeof color !== 'string' ||
        !(COLOR_OPTIONS as readonly string[]).includes(color),
    ) ||
    new Set(candidate.colors).size !== candidate.colors.length
  ) {
    invalid();
  }
  const category = candidate.category as Category;
  const anyKind = optional(candidate.kind, GARMENT_KINDS);
  const kind =
    anyKind && kindsFor(category).includes(anyKind) ? anyKind : undefined;
  const pattern = optional(candidate.pattern, PATTERNS);
  const fit = optional(candidate.fit, FITS);
  return {
    name: candidate.name.trim(),
    category,
    colors: [...candidate.colors] as string[],
    ...(kind ? { kind } : {}),
    ...(pattern ? { pattern } : {}),
    ...(fit ? { fit } : {}),
  };
}
