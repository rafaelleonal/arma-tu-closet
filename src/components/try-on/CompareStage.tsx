import React from 'react';
import { View, Pressable, Text, ScrollView } from 'react-native';
import type { Studio, StudioProps } from './PickStage';
import { useCopy } from '../../i18n';
import { useUI } from '../ui';
import { Preview } from './Preview';
import { mirrorTitle } from './studio';

export function CompareStage({
  flow,
  studio,
}: {
  flow: StudioProps;
  studio: Studio;
}) {
  const { palette: p } = useUI();
  const c = useCopy().tryOn;
  const pool = studio.results.filter((g) => g !== studio.current);
  return (
    <View style={{ alignItems: 'center', gap: 6, paddingVertical: 10 }}>
      <Text
        style={{
          fontSize: 20,
          fontWeight: '600',
          letterSpacing: -0.6,
          color: p.ink,
        }}
      >
        {c.favorite}
      </Text>
      <Text style={{ fontSize: 13, color: p.muted }}>{c.pickPhoto}</Text>
      {pool.length > 1 && (
        <>
          <Text style={{ fontSize: 12, marginTop: 6, color: p.muted }}>
            {c.compareWith}
          </Text>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={{ gap: 8 }}
          >
            {pool.map((g) => (
              <Pressable
                key={g.key}
                accessibilityRole="button"
                accessibilityState={{ selected: g === studio.other }}
                accessibilityLabel={mirrorTitle(g, studio.results)}
                onPress={() => studio.setPartner(g.key)}
                style={{
                  width: 48,
                  height: 68,
                  borderRadius: 12,
                  borderWidth: 2,
                  overflow: 'hidden',
                  borderColor: g === studio.other ? p.ink : p.line,
                }}
              >
                <Preview thumbnail session={flow.session} look={g} />
              </Pressable>
            ))}
          </ScrollView>
        </>
      )}
    </View>
  );
}
