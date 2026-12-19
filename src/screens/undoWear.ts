import type { LocalData } from '../storage/local';

type History = LocalData['wearHistory'];
// Restore only wear metadata. Preserve edits and any more recent wear of shared items.
export function undoWear(
  data: LocalData,
  entry: History[number],
  snapshot?: { date: string; items: LocalData['items']; history: History },
): LocalData {
  if (!data.wearHistory.includes(entry)) return data;
  const original = snapshot?.date === entry.date ? snapshot : undefined;
  const history = data.wearHistory.filter((e) => e !== entry);
  const dropped = original?.history[364];
  if (
    dropped &&
    history.length === 364 &&
    data.wearHistory[0] === entry &&
    !history.includes(dropped)
  )
    history.push(dropped);
  return {
    ...data,
    wearHistory: history,
    items: data.items.map((item) => {
      if (!entry.itemIds.includes(item.id)) return item;
      const before = original?.items.find((i) => i.id === item.id);
      const prior = history.find((e) => e.itemIds.includes(item.id));
      const latest = item.lastWornAt === entry.date;
      return {
        ...item,
        wearCount:
          latest && before
            ? before.wearCount
            : Math.max(0, (item.wearCount ?? 1) - 1),
        lastWornAt: latest
          ? (before?.lastWornAt ?? prior?.date)
          : item.lastWornAt,
      };
    }),
  };
}
