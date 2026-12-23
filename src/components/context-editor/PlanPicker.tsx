import React, { useState } from 'react';
import { Pressable, View, Text, useWindowDimensions } from 'react-native';
import { localDateKey, type ActivityId } from '../../domain';
import { planOptions } from './planOptions';
import { useCopy } from '../../i18n';
import { useUI } from '../ui';
import { WardrobeIcon } from '../WardrobeIcon';

/** Clearing the plan restores a single recurring activity when there is one. */
export function PlanPicker({
  routine,
  value,
  onChange,
}: {
  routine: readonly ActivityId[];
  value?: ActivityId;
  onChange: (activity: ActivityId | undefined) => void;
}) {
  const [all, setAll] = useState(false);
  const { palette: p } = useUI();
  const t = useCopy();
  const narrow = useWindowDimensions().width < 385;
  const { fallback, selected, ordered, quick } = planOptions(
    routine,
    value,
    localDateKey(new Date()),
  );
  return (
    <View style={{ gap: 12 }}>
      <Text style={{ fontSize: 17, fontWeight: '600', color: p.ink }}>
        {t.plans.question}
      </Text>
      <View
        style={{
          flexDirection: 'row',
          flexWrap: 'wrap',
          alignItems: 'center',
          gap: 8,
        }}
      >
        {(all ? ordered : quick).map((id) => {
          const active = selected === id;
          const label = id ? t.activities[id].label : t.plans.everyday;
          return (
            <Pressable
              key={id ?? 'everyday'}
              accessibilityRole="button"
              aria-pressed={active}
              accessibilityState={{ selected: active }}
              accessibilityLabel={label}
              onPress={() => {
                onChange(id === fallback || active ? undefined : id);
                setAll(false);
              }}
              style={{
                flexDirection: 'row',
                gap: 6,
                paddingHorizontal: narrow ? 8 : 13,
                minHeight: 46,
                borderRadius: 26,
                alignItems: 'center',
                justifyContent: 'center',
                backgroundColor: active ? p.rust : p.white,
                borderWidth: 1,
                borderColor: active ? p.rust : p.line,
              }}
            >
              {active && (
                <WardrobeIcon name="check" color={p.paper} size={16} />
              )}
              <Text
                style={{
                  fontWeight: '600',
                  color: active ? p.paper : p.ink,
                  fontSize: narrow ? 13 : 15,
                }}
              >
                {label}
              </Text>
            </Pressable>
          );
        })}
        <Pressable
          accessibilityRole="button"
          accessibilityState={{ expanded: all }}
          onPress={() => setAll(!all)}
          style={{
            minWidth: 44,
            minHeight: 44,
            justifyContent: 'center',
            alignItems: 'center',
          }}
        >
          <Text style={{ color: p.rust, fontWeight: '600', fontSize: 15 }}>
            {all ? t.plans.seeLess : t.plans.seeAll}
          </Text>
        </Pressable>
      </View>
    </View>
  );
}
