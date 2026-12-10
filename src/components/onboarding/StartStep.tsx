import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Button, useUI } from '../ui';
import { DrawingSticker } from '../Sticker';
import { Guide } from './Guide';
import type { OnboardingEntry, StepProps } from './types';
import { useCopy } from '../../i18n';

/** Last step. Only the first run offers the example closet; it never replaces an existing one. */
export function StartStep({
  data,
  edit,
  onFinish,
}: StepProps & { edit: boolean; onFinish: (entry: OnboardingEntry) => void }) {
  const copy = useCopy().onboarding;
  const name = data.profile.name.trim();
  if (edit)
    return (
      <>
        <Guide mood="happy" say={copy.editSay} title={copy.done} />
        <Button
          label={copy.done}
          onPress={() => onFinish('keep')}
          style={{ minHeight: 56, borderRadius: 28 }}
        />
      </>
    );
  return (
    <>
      <Guide mood="happy" say={copy.startSay(name)} title={copy.startWith} />
      <View style={{ gap: 12 }}>
        <StartCard
          title={copy.ownClothes}
          hint={copy.ownClothesHint}
          art={<Camera />}
          onPress={() => onFinish('own')}
        />
        <StartCard
          title={copy.demoClothes}
          hint={copy.demoClothesHint}
          art={<DrawingSticker kind="tee" maxWidth={58} maxHeight={58} />}
          onPress={() => onFinish('demo')}
        />
      </View>
    </>
  );
}

function StartCard({
  title,
  hint,
  art,
  onPress,
}: {
  title: string;
  hint: string;
  art: React.ReactNode;
  onPress: () => void;
}) {
  const { palette } = useUI();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityHint={hint}
      onPress={onPress}
      style={({ pressed }) => [
        styles.card,
        { backgroundColor: palette.white, borderColor: palette.line },
        pressed && { opacity: 0.8 },
      ]}
    >
      <View style={[styles.art, { backgroundColor: palette.wash }]}>{art}</View>
      <View style={{ flex: 1, gap: 4 }}>
        <Text style={[styles.title, { color: palette.ink }]}>{title}</Text>
        <Text style={{ color: palette.muted, fontSize: 14, lineHeight: 20 }}>
          {hint}
        </Text>
      </View>
    </Pressable>
  );
}

/** A camera drawn with the theme's text color, so it reads on every paper. */
function Camera() {
  const { palette } = useUI();
  return (
    <View style={[styles.camera, { borderColor: palette.ink }]}>
      <View style={[styles.lens, { borderColor: palette.ink }]} />
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    padding: 16,
    borderRadius: 22,
    borderWidth: 1,
  },
  art: {
    width: 84,
    height: 84,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: { fontSize: 18, fontWeight: '600' },
  camera: {
    width: 40,
    height: 30,
    borderRadius: 8,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  lens: { width: 14, height: 14, borderRadius: 7, borderWidth: 2 },
});
