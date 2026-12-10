import React from 'react';
import { Text } from 'react-native';
import { ACTIVITY_IDS, toggleActivity } from '../../domain';
import { useCopy } from '../../i18n';
import { ActivityGrid } from '../activities/ActivityGrid';
import { useUI } from '../ui';
import { Guide } from './Guide';
import type { StepProps } from './types';

/**
 * The routine: any number of activities, none chosen in advance. It shapes the plans Hoy offers
 * first; it does not pick today's plan.
 */
export function ActivityStep({ data, onChange }: StepProps) {
  const copy = useCopy().onboarding;
  const { palette } = useUI();
  const activities = data.lifestyle?.activities ?? [];
  return (
    <>
      <Guide mood="look" say={copy.routineSay} title={copy.routineTitle} />
      <Text style={{ color: palette.muted, fontSize: 14, marginBottom: 14 }}>
        {copy.routineHint}
      </Text>
      <ActivityGrid
        options={ACTIVITY_IDS}
        selected={activities}
        mode="multiple"
        onToggle={(activity) =>
          onChange({
            lifestyle: { activities: toggleActivity(activities, activity) },
          })
        }
      />
    </>
  );
}
