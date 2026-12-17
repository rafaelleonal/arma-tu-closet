import type { GarmentSuggestion } from '../../ai/contracts';
import type { Category } from '../../domain';
import type { Shot } from './shot';

export interface CaptureDraft {
  id: string;
  shot: Shot;
  category?: Category;
  colors: string[];
  name: string;
  touched: Partial<Record<'category' | 'colors' | 'name', boolean>>;
  suggestion?: GarmentSuggestion;
  reviewed: boolean;
  error?: string;
}

export function editDraft(
  draft: CaptureDraft,
  patch: Partial<Pick<CaptureDraft, 'category' | 'colors' | 'name'>>,
): CaptureDraft {
  const touched = { ...draft.touched };
  for (const key of Object.keys(patch) as (keyof typeof patch)[])
    touched[key] = true;
  return { ...draft, ...patch, touched, reviewed: false };
}

/** A late analysis never replaces a field that the person already edited. */
export function suggestDraft(
  draft: CaptureDraft,
  suggestion: GarmentSuggestion,
): CaptureDraft {
  return {
    ...draft,
    category: draft.touched.category ? draft.category : suggestion.category,
    colors: draft.touched.colors ? draft.colors : suggestion.colors,
    name: draft.touched.name ? draft.name : suggestion.name,
    suggestion,
    reviewed: false,
    error: undefined,
  };
}

export function draftComplete(draft: CaptureDraft): boolean {
  return !!draft.category && draft.colors.length > 0;
}
