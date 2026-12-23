import React from 'react';
import { ContextEditor } from '../components/ContextEditor';
import { ManualBuilder } from '../components/ManualBuilder';
import { useCopy } from '../i18n';
import { withContext, withPlan } from './contextActions';
import type { HomeShellProps } from './HomeShell';

export type ContextStart = 'plan' | 'city';

/** The day's context and the outfit put together by hand. */
export function HomeEditors({
  props: { data, update, autosave, recs, onTab },
  context,
  closeContext,
  manual,
  closeManual,
}: {
  props: HomeShellProps;
  context?: ContextStart;
  closeContext: () => void;
  manual: boolean;
  closeManual: () => void;
}) {
  const t = useCopy();
  return (
    <>
      {context ? (
        <ContextEditor
          startAtCity={context === 'city'}
          value={data.context}
          weather={data.weather}
          routine={data.lifestyle?.activities}
          plan={recs.plan}
          onClose={closeContext}
          onSave={(value, settings, activity) => {
            update((current) =>
              withPlan(
                withContext(current, value, settings),
                activity,
                recs.today,
              ),
            );
            closeContext();
          }}
        />
      ) : null}
      {manual ? (
        <ManualBuilder
          items={data.items}
          onClose={closeManual}
          onSave={(outfit) => {
            update((current) => ({
              ...current,
              savedOutfits: [outfit, ...current.savedOutfits],
            }));
            closeManual();
            onTab('style');
            autosave.noticeAfterSave(t.notices.outfitSaved);
          }}
        />
      ) : null}
    </>
  );
}
