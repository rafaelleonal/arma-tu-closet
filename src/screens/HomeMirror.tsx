import React from 'react';
import type { Outfit } from '../domain';
import type { HomeShellProps } from './HomeShell';
import { samePieces } from '../components/try-on/studio';
import type { TodayIntent } from '../components/try-on/intent';
import type { DailyChoice } from './useDailyChoice';
import { TryOnFlow } from './TryOnFlow';
export function HomeMirror({
  props,
  choice,
  tryOn,
  close,
  show,
  scroll,
}: {
  props: HomeShellProps;
  choice: DailyChoice;
  tryOn: { itemId?: string; intent?: TodayIntent };
  close: () => void;
  show: (outfit: Outfit) => void;
  scroll: () => void;
}) {
  const { data, recs, onTab } = props;
  return (
    <TryOnFlow
      items={data.items}
      context={recs.context}
      outfits={recs.recommendations}
      itemId={tryOn.itemId}
      intent={tryOn.intent}
      choice={choice}
      onToday={(outfit, flat) => {
        choice.focus(outfit, flat);
        onTab('today');
        scroll();
        close();
      }}
      onClose={() => close()}
      onSaved={openStored(close, show)}
      {...studioSave(props)}
    />
  );
}
function studioSave({ data, autosave, update }: HomeShellProps) {
  return {
    saved: autosave.saveError ? [] : data.savedOutfits,
    onSave: (pieces: Outfit['items'], remove = false) => {
      const writing = autosave.waitForSave();
      const outfit: Outfit = {
        id: `manual-${Date.now()}`,
        items: pieces,
        score: 0,
        reasons: [],
        warnings: [],
      };
      update((current) => ({
        ...current,
        savedOutfits: remove
          ? current.savedOutfits.filter((o) => !samePieces(o, pieces))
          : current.savedOutfits.some((o) => samePieces(o, pieces))
            ? current.savedOutfits
            : [outfit, ...current.savedOutfits],
      }));
      return writing;
    },
  };
}

function openStored(close: (x: null) => void, show: (outfit: Outfit) => void) {
  return (outfit: Outfit) => {
    close(null);
    show(outfit);
  };
}
