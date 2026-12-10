import type { GarmentKind, Occasion } from './types';

/**
 * What a person does in a normal week. Separate from occasions: garments keep their occasion tags
 * and an activity reaches the recommender only through `occasionForActivity`.
 */
export const ACTIVITY_IDS = [
  'home',
  'work',
  'study',
  'exercise',
  'errands',
  'leisure',
  'social',
  'events',
] as const;
export type ActivityId = (typeof ACTIVITY_IDS)[number];

/** The routine: the activities that are part of a normal week. Zero to all eight, no duplicates. */
export interface Lifestyle {
  activities: ActivityId[];
}

/** The plan chosen for one local day. It never outlives that day. */
export interface DayPlan {
  activity: ActivityId;
  /** Local calendar date, `YYYY-MM-DD`. */
  localDate: string;
}

// One occasion per activity for now; a list would allow several affinities later.
const OCCASION_FOR: Record<ActivityId, Occasion> = {
  home: 'casual',
  work: 'work',
  study: 'casual',
  exercise: 'sport',
  errands: 'casual',
  leisure: 'casual',
  social: 'outing',
  events: 'formal',
};

export function occasionForActivity(activity: ActivityId): Occasion {
  return OCCASION_FOR[activity];
}

/** What Tenue wears on each activity card. It shows the activity, not who does it. */
export const ACTIVITY_LOOK: Record<ActivityId, GarmentKind | undefined> = {
  home: 'hoodie',
  work: 'blazer',
  study: 'sweater',
  exercise: undefined,
  errands: 'tee',
  leisure: undefined,
  social: 'blouse',
  events: 'dress',
};

export function isActivityId(value: unknown): value is ActivityId {
  return (
    typeof value === 'string' &&
    (ACTIVITY_IDS as readonly string[]).includes(value)
  );
}

export function isLifestyle(value: unknown): value is Lifestyle {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return false;
  const { activities } = value as Record<string, unknown>;
  return (
    Array.isArray(activities) &&
    activities.every(isActivityId) &&
    new Set(activities).size === activities.length
  );
}

/** Adds or removes one activity and keeps the catalog's order. */
export function toggleActivity(
  activities: readonly ActivityId[],
  activity: ActivityId,
): ActivityId[] {
  const next = new Set(activities);
  if (next.has(activity)) next.delete(activity);
  else next.add(activity);
  return ACTIVITY_IDS.filter((id) => next.has(id));
}

/**
 * The routine for a document saved before routines existed. Only specific occasions become an
 * activity: «Día a día» says too little to pick one, and a formal event is not a weekly habit.
 */
export function activitiesFromOccasion(occasion: Occasion): ActivityId[] {
  if (occasion === 'work') return ['work'];
  if (occasion === 'sport') return ['exercise'];
  if (occasion === 'outing') return ['social'];
  return [];
}

const pad = (value: number) => String(value).padStart(2, '0');

/** The local calendar date of `date`, `YYYY-MM-DD`. */
export function localDateKey(date: Date): string {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

/** A real calendar date written as `YYYY-MM-DD`. */
export function isLocalDateKey(value: unknown): value is string {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value))
    return false;
  const [year, month, day] = value.split('-').map(Number);
  const date = new Date(year, month - 1, day);
  return (
    date.getFullYear() === year &&
    date.getMonth() === month - 1 &&
    date.getDate() === day
  );
}

export function isDayPlan(value: unknown): value is DayPlan {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return false;
  const { activity, localDate } = value as Record<string, unknown>;
  return isActivityId(activity) && isLocalDateKey(localDate);
}

/** Milliseconds from `now` to the next local midnight, so a screen left open can turn the day. */
export function msUntilNextLocalDay(now: Date): number {
  const next = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
  return Math.max(1, next.getTime() - now.getTime());
}

export interface ResolvedPlan {
  /** Undefined for an ordinary day with no plan. */
  activity?: ActivityId;
  occasion: Occasion;
  /** `today`: chosen for this local day; `routine`: the only habit; `everyday`: the fallback. */
  source: 'today' | 'routine' | 'everyday';
}

/**
 * The plan Hoy uses. A plan counts only on its own local day. Otherwise a routine of exactly one
 * activity stands in, unless it is events, which is never an every-day assumption; anything else
 * falls back to an ordinary day.
 */
export function resolvePlan(
  activities: readonly ActivityId[],
  plan: DayPlan | undefined,
  today: string,
): ResolvedPlan {
  if (plan && plan.localDate === today)
    return {
      activity: plan.activity,
      occasion: occasionForActivity(plan.activity),
      source: 'today',
    };
  if (activities.length === 1 && activities[0] !== 'events')
    return {
      activity: activities[0],
      occasion: occasionForActivity(activities[0]),
      source: 'routine',
    };
  return { occasion: 'casual', source: 'everyday' };
}

/** The routine's activities first, then the rest of the catalog, each in catalog order. */
export function plansInOrder(activities: readonly ActivityId[]): {
  routine: ActivityId[];
  others: ActivityId[];
} {
  const mine = new Set(activities);
  return {
    routine: ACTIVITY_IDS.filter((id) => mine.has(id)),
    others: ACTIVITY_IDS.filter((id) => !mine.has(id)),
  };
}
