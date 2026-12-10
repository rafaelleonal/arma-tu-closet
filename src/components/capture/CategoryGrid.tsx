import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { CATEGORIES, type Category } from '../../domain';
import { useCopy } from '../../i18n';
import type { IllustrationKind } from '../Garment';
import { DrawingSticker } from '../Sticker';
import { useUI } from '../ui';

const DRAWING: Record<Category, IllustrationKind> = {
  top: 'tee',
  bottom: 'trousers',
  'one-piece': 'dress',
  shoes: 'sneakers',
  layer: 'jacket',
  accessory: 'scarf',
};

/** Every category in view, each with its drawing, so a jacket is never saved as a top by habit. */
export function CategoryGrid({
  value,
  onChange,
}: {
  value?: Category;
  onChange: (value: Category) => void;
}) {
  const { palette } = useUI();
  const t = useCopy();
  return (
    <View accessibilityRole="radiogroup" style={styles.grid}>
      {CATEGORIES.map((category) => {
        const selected = category === value;
        return (
          <Pressable
            key={category}
            accessibilityRole="radio"
            accessibilityState={{ selected }}
            aria-checked={selected}
            onPress={() => onChange(category)}
            style={({ pressed }) => [
              styles.tile,
              {
                backgroundColor: selected ? palette.wash : palette.paper,
                borderColor: selected ? palette.ink : palette.line,
                borderWidth: selected ? 2 : 1,
              },
              pressed && { opacity: 0.8 },
            ]}
          >
            <DrawingSticker
              kind={DRAWING[category]}
              maxWidth={40}
              maxHeight={40}
            />
            <Text
              numberOfLines={1}
              style={[
                styles.label,
                {
                  color: palette.ink,
                  fontWeight: selected ? '600' : '400',
                },
              ]}
            >
              {t.categories[category]}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  tile: {
    flexBasis: '30%',
    flexGrow: 1,
    height: 84,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    paddingHorizontal: 4,
  },
  label: { fontSize: 12 },
});
