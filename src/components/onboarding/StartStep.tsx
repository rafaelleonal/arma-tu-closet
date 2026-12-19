import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Button, useUI } from '../ui';
import { useCopy } from '../../i18n';
import { Question } from './OnboardingChrome';
import type { OnboardingEntry } from './types';

export function StartStep({
  name,
  edit,
  onFinish,
}: {
  name: string;
  edit: boolean;
  onFinish: (entry: OnboardingEntry) => void;
}) {
  const copy = useCopy().onboarding;
  if (edit)
    return (
      <>
        <Question title={copy.done} hint={copy.editSay} />
        <Button
          label={copy.done}
          onPress={() => onFinish('keep')}
          style={{ borderRadius: 28, minHeight: 56 }}
        />
      </>
    );
  return (
    <>
      <Question title={copy.startWith(name)} />
      <View style={{ gap: 12 }}>
        <Choice
          title={copy.ownClothes}
          hint={copy.ownClothesHint}
          primary
          onPress={() => onFinish('own')}
        />
        <Choice
          title={copy.demoClothes}
          hint={copy.demoClothesHint}
          onPress={() => onFinish('demo')}
        />
      </View>
    </>
  );
}
function Choice({
  title,
  hint,
  primary = false,
  onPress,
}: {
  title: string;
  hint: string;
  primary?: boolean;
  onPress: () => void;
}) {
  const { palette: p } = useUI();
  const color = primary ? p.onInk : p.ink;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={title}
      accessibilityHint={hint}
      onPress={onPress}
      style={({ pressed }) => [
        styles.card,
        {
          backgroundColor: primary ? p.ink : p.white,
          borderColor: primary ? p.ink : p.line,
          opacity: pressed ? 0.8 : 1,
        },
      ]}
    >
      <View style={{ flex: 1, gap: 5 }}>
        <Text style={{ color, fontSize: 17, fontWeight: '600' }}>{title}</Text>
        <Text
          style={{
            color: primary ? p.onInk : p.muted,
            fontSize: 14,
            lineHeight: 20,
          }}
        >
          {hint}
        </Text>
      </View>
      <Text style={{ color, fontSize: 22 }}>→</Text>
    </Pressable>
  );
}
const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderRadius: 21,
    borderWidth: 1,
  },
});
