import React from 'react';
import { Animated, Pressable, StyleSheet, Text, View } from 'react-native';
import { Button, useUI } from '../ui';
import { DrawingSticker } from '../Sticker';
import { useGlowColor } from '../GlowButton';
import { Tenue } from '../Tenue';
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
      <View style={{ gap: 14 }}>
        <OwnClothesCard onPress={() => onFinish('own')} />
        <DemoCard onPress={() => onFinish('demo')} />
      </View>
    </>
  );
}

/** The recommended start: a glowing border, a badge and Tenue already dressed. */
function OwnClothesCard({ onPress }: { onPress: () => void }) {
  const { palette } = useUI();
  const copy = useCopy().onboarding;
  const borderColor = useGlowColor();
  return (
    <Animated.View style={[styles.ring, { borderColor }]}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${copy.ownClothes}. ${copy.ownClothesBadge}`}
        accessibilityHint={copy.ownClothesHint}
        onPress={onPress}
        style={({ pressed }) => [
          styles.card,
          styles.ownCard,
          { backgroundColor: palette.white },
          pressed && { opacity: 0.85 },
        ]}
      >
        <View style={[styles.badge, { backgroundColor: palette.rust }]}>
          <Text style={[styles.badgeText, { color: palette.paper }]}>
            {copy.ownClothesBadge}
          </Text>
        </View>
        <View style={styles.row}>
          <View style={[styles.art, { backgroundColor: palette.wash }]}>
            <Tenue kind="shirt" mood="happy" size={80} />
          </View>
          <View style={{ flex: 1, gap: 4 }}>
            <Text style={[styles.title, { color: palette.ink }]}>
              {copy.ownClothes}
            </Text>
            <Text style={[styles.hint, { color: palette.muted }]}>
              {copy.ownClothesHint}
            </Text>
          </View>
        </View>
        <Text style={[styles.go, { color: palette.rust }]}>
          {copy.ownClothesGo}
        </Text>
      </Pressable>
    </Animated.View>
  );
}

/** The quieter way in: try the app with sample clothes. */
function DemoCard({ onPress }: { onPress: () => void }) {
  const { palette } = useUI();
  const copy = useCopy().onboarding;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityHint={copy.demoClothesHint}
      onPress={onPress}
      style={({ pressed }) => [
        styles.card,
        styles.row,
        { borderColor: palette.line, borderWidth: 1 },
        pressed && { opacity: 0.8 },
      ]}
    >
      <View style={[styles.smallArt, { backgroundColor: palette.wash }]}>
        <DrawingSticker kind="tee" maxWidth={44} maxHeight={44} />
      </View>
      <View style={{ flex: 1, gap: 2 }}>
        <Text style={[styles.demoTitle, { color: palette.ink }]}>
          {copy.demoClothes}
        </Text>
        <Text style={[styles.hint, { color: palette.muted }]}>
          {copy.demoClothesHint}
        </Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  ring: { borderWidth: 2.5, borderRadius: 28, padding: 3 },
  card: { padding: 16, borderRadius: 22 },
  ownCard: { gap: 12, paddingTop: 14 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  badge: {
    alignSelf: 'flex-start',
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  badgeText: { fontSize: 12, fontWeight: '700', letterSpacing: 0.3 },
  art: {
    width: 92,
    height: 92,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  smallArt: {
    width: 60,
    height: 60,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: { fontSize: 20, fontWeight: '700' },
  demoTitle: { fontSize: 16, fontWeight: '600' },
  hint: { fontSize: 14, lineHeight: 20 },
  go: { fontSize: 16, fontWeight: '700', textAlign: 'right' },
});
