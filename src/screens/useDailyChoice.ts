import { useState, useRef } from 'react';
import {
  fingerprint,
  isItemEligible,
  localDateKey,
  recordOutfitWorn,
  type Outfit,
} from '../domain';
import { useCopy } from '../i18n';
import { sameIds } from './actions';
import type { HomeShellProps } from './HomeShell';
import { outfitOf } from '../components/try-on/intent';
import { undoWear } from './undoWear';

export function useDailyChoice({
  data,
  update,
  autosave,
  recs,
}: HomeShellProps) {
  const t = useCopy();
  const [pin, pinToDay] = useState<{
    items: Outfit['items'];
    day: string;
    flat: boolean;
  }>();
  const [busy, setBusy] = useState(false);
  const lock = useRef(false);
  const pieces =
    pin?.items.flatMap(
      (old) =>
        data.items.find(
          (i) =>
            i.id === old.id &&
            i.category === old.category &&
            isItemEligible(i, recs.context),
        ) ?? [],
    ) ?? [];
  const pinned =
    pin?.day === recs.today && pieces.length === pin.items.length
      ? outfitOf(pieces)
      : undefined;
  const [snapshot, setSnapshot] = useState<{
    date: string;
    items: Outfit['items'];
    history: typeof data.wearHistory;
  }>();
  function match(outfit: Outfit) {
    return data.wearHistory.find(
      (entry) =>
        sameIds(entry.itemIds, outfit.items) &&
        localDateKey(new Date(entry.date)) === recs.today,
    );
  }
  function focus(outfit?: Outfit, flat = false) {
    pinToDay(
      outfit ? { items: outfit.items, day: recs.today, flat } : undefined,
    );
  }
  async function choose(outfit: Outfit) {
    if (lock.current) return false;
    if (match(outfit)) {
      if (autosave.saveError) return false;
      focus(outfit);
      return true;
    }
    const now = new Date().toISOString();
    const wear = recordOutfitWorn(data.items, outfit, now);
    if (wear.status !== 'recorded') {
      autosave.setNotice(t.notices.wearFailed);
      return false;
    }
    lock.current = true;
    setBusy(true);
    const written = autosave.waitForSave();
    const entry = {
      id: fingerprint(outfit.items),
      itemIds: outfit.items.map((i) => i.id),
      date: now,
    };
    setSnapshot({ date: now, items: data.items, history: data.wearHistory });
    focus(outfit);
    update((current) => ({
      ...current,
      items: wear.wardrobe,
      wearHistory: [entry, ...current.wearHistory].slice(0, 365),
    }));
    try {
      await written;
      return true;
    } catch {
      return false;
    } finally {
      lock.current = false;
      setBusy(false);
    }
  }
  function undo(outfit: Outfit) {
    const entry = match(outfit);
    if (!entry || lock.current || localDateKey(new Date()) !== recs.today)
      return;
    update((current) => undoWear(current, entry, snapshot));
    autosave.noticeAfterSave(t.tryOn.undone);
  }
  return {
    choose,
    undo,
    pinned,
    flat: !!pinned && !!pin?.flat,
    focus,
    busy,
    isWorn: (o: Outfit) => !busy && !autosave.saveError && !!match(o),
  };
}
export type DailyChoice = ReturnType<typeof useDailyChoice>;
