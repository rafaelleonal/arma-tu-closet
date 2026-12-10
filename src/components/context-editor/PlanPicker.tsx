import React, { useState } from 'react';
import { Pressable, Text } from 'react-native';
import { plansInOrder, type ActivityId } from '../../domain';
import { useCopy } from '../../i18n';
import { ActivityGrid } from '../activities/ActivityGrid';
import { useUI } from '../ui';

/**
 * One plan for today. The routine comes first; every other plan is one tap away. Tapping the
 * chosen plan again leaves an ordinary day.
 */
export function PlanPicker({
  routine,
  value,
  onChange,
}: {
  routine: readonly ActivityId[];
  value?: ActivityId;
  onChange: (activity: ActivityId | undefined) => void;
}) {
  const { palette } = useUI();
  const t = useCopy();
  const { routine: mine, others } = plansInOrder(routine);
  // A plan outside the routine is shown too, so the current choice is never hidden.
  const [all, setAll] = useState(
    !mine.length || (value !== undefined && !mine.includes(value)),
  );
  const options = all || !mine.length ? [...mine, ...others] : mine;
  return (
    <>
      <ActivityGrid
        compact
        mode="single"
        options={options}
        selected={value ? [value] : []}
        onToggle={(activity) =>
          onChange(activity === value ? undefined : activity)
        }
      />
      {mine.length && others.length ? (
        <Pressable
          accessibilityRole="button"
          accessibilityState={{ expanded: all }}
          onPress={() => setAll((current) => !current)}
          style={{ minHeight: 44, justifyContent: 'center', marginTop: 4 }}
        >
          <Text
            style={{ color: palette.rust, fontSize: 14, fontWeight: '600' }}
          >
            {all ? t.plans.seeLess : t.plans.seeAll}
          </Text>
        </Pressable>
      ) : null}
    </>
  );
}
