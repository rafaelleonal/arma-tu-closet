import { occasionForActivity, type ActivityId } from '../domain';
import type { LocalData } from '../storage/local';

/**
 * Applies an edited context, keeping what arrived while the editor was open: a newer forecast for
 * the same city, or the city itself if the device found it meanwhile.
 */
export function withContext(
  current: LocalData,
  context: LocalData['context'],
  edited: LocalData['weather'],
): LocalData {
  const settings =
    edited.mode === 'automatic' && !edited.location
      ? { ...edited, location: current.weather.location }
      : edited;
  const latest = current.weather.snapshot;
  const snapshot =
    settings.location?.id === current.weather.location?.id &&
    latest &&
    (!settings.snapshot ||
      Date.parse(latest.fetchedAt) > Date.parse(settings.snapshot.fetchedAt))
      ? latest
      : settings.snapshot;
  return {
    ...current,
    context,
    weather: { ...settings, snapshot },
    dislikedOutfitIds: [],
  };
}

/**
 * Today's plan, for this local day only. It never touches the routine, and choosing it records
 * no wear. Without a plan, an ordinary day.
 */
export function withPlan(
  current: LocalData,
  activity: ActivityId | undefined,
  today: string,
): LocalData {
  const { plan, ...rest } = current;
  if (!activity) return rest;
  return {
    ...rest,
    plan: { activity, localDate: today },
    context: { ...rest.context, occasion: occasionForActivity(activity) },
  };
}
