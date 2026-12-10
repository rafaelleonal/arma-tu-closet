import { useMemo, useState } from 'react';
import {
  generateRecommendations,
  pickWearMoreItem,
  resolvePlan,
  styleContext,
  type Context,
} from '../domain';
import { createLocalData, type LocalData } from '../storage/local';
import type { useWeather } from '../weather/useWeather';
import { useLocalDay } from './useLocalDay';

type Weather = ReturnType<typeof useWeather>;

/**
 * Builds today's context and the top three outfits that were not dismissed. The occasion comes
 * from today's plan, which lapses when the local day changes.
 */
export function useRecommendations(data: LocalData | null, weather: Weather) {
  const [generation, setGeneration] = useState(0);
  const today = useLocalDay();
  const plan = useMemo(
    () => resolvePlan(data?.lifestyle?.activities ?? [], data?.plan, today),
    [data?.lifestyle, data?.plan, today],
  );
  const context = useMemo<Context>(
    () => ({
      ...(weather.effective?.context ||
        data?.context ||
        createLocalData().context),
      occasion: plan.occasion,
      ...(data?.preferences || createLocalData().preferences),
      ...styleContext(data?.profile.styleIds ?? [], data?.styleGoal),
      now: new Date().toISOString(),
    }),
    // weather.effective is rebuilt on every render: data.weather and its source capture the
    // changes that matter, and items/generation take a new `now` for rotation.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [
      data?.context,
      data?.weather,
      weather.effective?.source,
      data?.preferences,
      data?.profile.styleIds,
      data?.styleGoal,
      data?.items,
      plan,
      generation,
    ],
  );
  const result = useMemo(
    () => generateRecommendations(data?.items || [], context, { limit: 10 }),
    [data?.items, context],
  );
  const dismissedIds = data?.dislikedOutfitIds;
  const recommendations = useMemo(
    () =>
      result.outfits
        .filter((outfit) => !dismissedIds?.includes(outfit.id))
        .slice(0, 3),
    [result, dismissedIds],
  );
  const wearMoreItem = useMemo(
    () => pickWearMoreItem(recommendations, context, data?.items, dismissedIds),
    [recommendations, context, data?.items, dismissedIds],
  );
  return {
    today,
    plan,
    context,
    result,
    recommendations,
    wearMoreItem,
    regenerate: () => setGeneration((value) => value + 1),
  };
}
