import React, { useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { useCopy } from '../../i18n';
import { Preview } from '../try-on/Preview';
import type { TryOnSession } from '../try-on/session';
import { useUI } from '../ui';
import { FootLabel, Frame, Says, Scene } from './Scene';
import { useViewsCopy } from './useViewsCopy';
import type { WornView } from './useWorn';

/** Two pictures side by side: touching one chooses it. */
export function WornCompare({
  session,
  views,
  names,
  first,
  onPick,
  onBack,
}: {
  session: TryOnSession;
  views: WornView[];
  names: string[];
  first: number;
  onPick: (index: number) => void;
  onBack: () => void;
}) {
  const t = useCopy();
  const c = useViewsCopy().compare;
  const { palette: p } = useUI();
  const [other, setOther] = useState((first + 1) % views.length);
  return (
    <Scene
      title={c.title}
      onBack={onBack}
      picture={
        <View style={{ flex: 1, flexDirection: 'row', gap: 10 }}>
          {[first, other].map((index) => (
            <Pressable
              key={index}
              accessibilityRole="button"
              accessibilityLabel={names[index]}
              onPress={() => onPick(index)}
              style={({ pressed }) => ({
                flex: 1,
                gap: 8,
                opacity: pressed ? 0.75 : 1,
              })}
            >
              <Frame>
                <Preview session={session} look={views[index].look} />
                <FootLabel text={t.tryOn.approximate} />
              </Frame>
              <Text
                numberOfLines={2}
                style={{
                  minHeight: 36,
                  textAlign: 'center',
                  fontSize: 14,
                  lineHeight: 18,
                  fontWeight: '600',
                  color: p.ink,
                }}
              >
                {names[index]}
              </Text>
            </Pressable>
          ))}
        </View>
      }
    >
      <Says mood="look" say={c.ask} hint={c.hint} />
      {views.length > 2 && (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={{ flexGrow: 0 }}
          contentContainerStyle={{
            gap: 10,
            flexGrow: 1,
            justifyContent: 'center',
          }}
        >
          {views.map((view, index) =>
            index === first ? null : (
              <Pressable
                key={view.look.key}
                accessibilityRole="button"
                accessibilityLabel={names[index]}
                accessibilityState={{ selected: index === other }}
                onPress={() => setOther(index)}
                style={{
                  width: 48,
                  height: 72,
                  borderRadius: 13,
                  borderWidth: 2,
                  overflow: 'hidden',
                  borderColor: index === other ? p.ink : p.line,
                }}
              >
                <Preview thumbnail session={session} look={view.look} />
              </Pressable>
            ),
          )}
        </ScrollView>
      )}
    </Scene>
  );
}
