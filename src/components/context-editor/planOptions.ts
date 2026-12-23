import { plansInOrder, resolvePlan, type ActivityId } from '../../domain';

/** Keep the selected plan reachable when the list collapses, even outside the routine. */
export function planOptions(
  routine: readonly ActivityId[],
  value: ActivityId | undefined,
  today: string,
) {
  const { routine: mine, others } = plansInOrder(routine);
  const fallback = resolvePlan(routine, undefined, today).activity;
  const selected = value ?? fallback;
  const ordered = [
    ...new Set<ActivityId | undefined>([
      fallback,
      ...mine,
      'work',
      'social',
      ...others,
    ]),
  ];
  const quick = ordered.slice(0, 3);
  if (!quick.includes(selected)) quick[2] = selected;
  return { ordered, quick, selected, fallback };
}
