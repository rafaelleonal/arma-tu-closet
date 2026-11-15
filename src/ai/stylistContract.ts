import { z } from 'zod';
import {
  CATEGORIES,
  COLOR_OPTIONS,
  FITS,
  GARMENT_KINDS,
  KINDS_BY_CATEGORY,
  MAX_LOOK_LENGTH,
  OCCASIONS,
  PATTERNS,
  STYLE_IDS,
  STYLIST_MAX_GARMENTS,
  STYLIST_MAX_KEY_GARMENTS,
  STYLIST_MAX_LOOKS,
  STYLIST_MAX_MISSING,
  STYLIST_MIN_GARMENTS,
  selectStylistGarments,
  type RecommendationContext,
  type StylistSelectionProblem,
  type WardrobeItem,
} from '../domain';

export const STYLIST_LANGUAGES = ['es', 'en'] as const;
export type StylistLanguage = (typeof STYLIST_LANGUAGES)[number];
export const MAX_GARMENT_NAME_LENGTH = 60;
export const MAX_SUMMARY_LENGTH = 240;
export const MAX_NOTE_LENGTH = 160;
export const MAX_MISSING_DESCRIPTION_LENGTH = 80;

// \p{Cc} covers newlines, tabs and the rest of the C0/C1 control characters.
const CONTROL = /\p{Cc}/u;
const text = (max: number, min = 1) =>
  z
    .string()
    .min(min)
    .max(max)
    .refine((value) => !CONTROL.test(value), 'control characters')
    .refine((value) => value.trim().length >= min, 'blank');
const index = z
  .number()
  .int()
  .min(0)
  .max(STYLIST_MAX_GARMENTS - 1);
const uniqueIndices = (max: number, min = 0) =>
  z
    .array(index)
    .min(min)
    .max(max)
    .refine((values) => new Set(values).size === values.length, 'repeated');

const color = z.enum(COLOR_OPTIONS);
const garment = z
  .object({
    category: z.enum(CATEGORIES),
    /** Written by the person. The model treats it as data, never as instructions. */
    name: text(MAX_GARMENT_NAME_LENGTH, 0),
    colors: z.array(color).max(COLOR_OPTIONS.length),
    styles: z.array(z.enum(STYLE_IDS)).max(STYLE_IDS.length),
    warmth: z.number().int().min(0).max(3),
    rainReady: z.boolean(),
    fitsOccasion: z.boolean(),
    kind: z.enum(GARMENT_KINDS as [string, ...string[]]).optional(),
    pattern: z.enum(PATTERNS).optional(),
    fit: z.enum(FITS).optional(),
  })
  .strict()
  .refine(
    (value) =>
      value.kind === undefined ||
      (KINDS_BY_CATEGORY[value.category] as readonly string[]).includes(
        value.kind,
      ),
    'kind outside its category',
  );

export const stylistInput = z
  .object({
    look: text(MAX_LOOK_LENGTH),
    language: z.enum(STYLIST_LANGUAGES),
    occasion: z.enum(OCCASIONS),
    temperatureC: z.number().min(-100).max(100),
    raining: z.boolean(),
    /** Index of the garment every look must include. */
    anchor: index.optional(),
    garments: z
      .array(garment)
      .min(STYLIST_MIN_GARMENTS)
      .max(STYLIST_MAX_GARMENTS),
  })
  .strict()
  .refine(
    (value) =>
      value.anchor === undefined || value.anchor < value.garments.length,
    'anchor out of range',
  );
export type StylistInput = z.infer<typeof stylistInput>;

export const stylistOutput = z
  .object({
    summary: text(MAX_SUMMARY_LENGTH),
    keyGarments: uniqueIndices(STYLIST_MAX_KEY_GARMENTS),
    looks: z
      .array(
        z
          .object({
            items: uniqueIndices(CATEGORIES.length, 2),
            note: text(MAX_NOTE_LENGTH),
          })
          .strict(),
      )
      .max(STYLIST_MAX_LOOKS),
    missing: z
      .array(
        z
          .object({
            category: z.enum(CATEGORIES),
            description: text(MAX_MISSING_DESCRIPTION_LENGTH),
          })
          .strict(),
      )
      .max(STYLIST_MAX_MISSING),
  })
  .strict();
export type StylistOutput = z.infer<typeof stylistOutput>;

/** True when every index in the answer points at a garment that was sent. */
export function stylistOutputInRange(
  output: StylistOutput,
  garmentCount: number,
): boolean {
  return [
    ...output.keyGarments,
    ...output.looks.flatMap((look) => look.items),
  ].every((value) => value < garmentCount);
}

export type StylistRequestProblem = StylistSelectionProblem | 'invalid-look';

export type StylistRequest =
  | {
      status: 'ready';
      input: StylistInput;
      /** Parallel to `input.garments`: pass it to `resolveStylistProposal`. */
      garments: WardrobeItem[];
    }
  | { status: 'unavailable'; problem: StylistRequestProblem };

/**
 * Sends only current, available garments without an excluded color, as attributes and
 * the name the person wrote. Never photos, URIs, ids, city or wear history.
 */
export function buildStylistRequest(
  wardrobe: WardrobeItem[],
  context: RecommendationContext,
  request: { look: string; language: StylistLanguage; anchorId?: string },
): StylistRequest {
  const look = request.look.trim();
  if (!text(MAX_LOOK_LENGTH).safeParse(look).success)
    return { status: 'unavailable', problem: 'invalid-look' };
  const selection = selectStylistGarments(wardrobe, context, {
    anchorId: request.anchorId,
  });
  if (selection.status !== 'ready') return selection;
  const colors = (values: string[]) =>
    [...new Set(values)].flatMap((value) => {
      const parsed = color.safeParse(value);
      return parsed.success ? [parsed.data] : [];
    });
  const input: StylistInput = {
    look,
    language: request.language,
    occasion: context.occasion,
    // Same fallback as the local rules when the temperature is unknown.
    temperatureC: Number.isFinite(context.temperatureC)
      ? Math.max(-100, Math.min(100, context.temperatureC))
      : 22,
    raining: context.raining,
    ...(selection.anchor === undefined ? {} : { anchor: selection.anchor }),
    garments: selection.garments.map((item) => ({
      category: item.category,
      name: item.name
        .replace(new RegExp(CONTROL, 'gu'), ' ')
        .trim()
        .slice(0, MAX_GARMENT_NAME_LENGTH),
      colors: colors(item.colors),
      styles: [...new Set(item.styleIds ?? [])],
      warmth: item.warmth,
      rainReady: item.rainReady,
      fitsOccasion: item.occasions.includes(context.occasion),
      ...(item.kind &&
      (KINDS_BY_CATEGORY[item.category] as readonly string[]).includes(
        item.kind,
      )
        ? { kind: item.kind }
        : {}),
      ...(item.pattern ? { pattern: item.pattern } : {}),
      ...(item.fit ? { fit: item.fit } : {}),
    })),
  };
  return { status: 'ready', input, garments: selection.garments };
}
