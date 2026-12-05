import React, { useMemo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import type { WardrobeItem } from '../../domain';
import { colorName, useCopy, type Copy } from '../../i18n';
import type { Palette } from '../../theme/ThemeProvider';
import { CrewSticker } from '../onboarding/CrewSticker';
import { useUI } from '../ui';
import { garmentFromItem } from './session';
import { GarmentArt } from './Tile';

/** Room the card takes under the day's ideas, margin included, so both fit on one screen. */
export const TRY_ON_CARD_SPACE = 88;

/**
 * The question the person already has, in as few words as their two garments allow: by color
 * when the colors tell them apart, otherwise simply which one.
 */
export function tryOnQuestion(t: Copy, pair: WardrobeItem[]): string {
  if (pair.length < 2) return t.tryOn.cardHint;
  const [first, second] = pair.map((item) => item.colors[0]);
  if (!first || !second || first === second) return t.tryOn.cardWhich;
  return t.tryOn.cardQuestion(
    colorName(t, first),
    colorName(t, second).toLocaleLowerCase(),
  );
}

/**
 * The way into the fitting room from Hoy, under the day's main action. With two jackets ready
 * to compare it shows them and asks which; otherwise Chama, the jacket, stands in.
 */
export function TryOnCard({
  suggested,
  onPress,
}: {
  suggested: WardrobeItem[];
  onPress: () => void;
}) {
  const { palette } = useUI();
  const styles = useMemo(() => createStyles(palette), [palette]);
  const t = useCopy();
  const pair = suggested.length >= 2 ? suggested.slice(0, 2) : [];
  const question = tryOnQuestion(t, pair);
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${t.tryOn.cardLabel}. ${question}`}
      onPress={onPress}
      style={({ pressed }) => [styles.row, pressed && { opacity: 0.72 }]}
    >
      <View style={styles.thumbs}>
        {pair.length ? (
          pair.map((item) => (
            <View key={item.id} style={styles.thumb}>
              <GarmentArt garment={garmentFromItem(item)} />
            </View>
          ))
        ) : (
          <CrewSticker kind="jacket" size={48} />
        )}
      </View>
      <View style={{ flex: 1 }}>
        <Text style={styles.eyebrow}>{t.tryOn.title}</Text>
        <Text numberOfLines={1} style={styles.question}>
          {question}
        </Text>
      </View>
      <Text style={styles.chevron}>›</Text>
    </Pressable>
  );
}

const createStyles = (palette: Palette) =>
  StyleSheet.create({
    row: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 14,
      minHeight: 72,
      marginTop: 16,
      paddingVertical: 8,
      paddingLeft: 10,
      paddingRight: 16,
      borderRadius: 24,
      borderWidth: 1,
      borderColor: palette.line,
      backgroundColor: palette.white,
    },
    thumbs: { flexDirection: 'row', alignItems: 'center', gap: 6 },
    thumb: { width: 46, height: 56, borderRadius: 14, overflow: 'hidden' },
    eyebrow: {
      fontSize: 10,
      letterSpacing: 2,
      fontWeight: '700',
      color: palette.green,
      textTransform: 'uppercase',
    },
    question: {
      fontSize: 17,
      letterSpacing: -0.3,
      color: palette.ink,
      marginTop: 2,
    },
    chevron: { fontSize: 20, color: palette.muted },
  });
