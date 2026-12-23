import React, { useMemo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { CATEGORIES, COLOR_OPTIONS, type Category } from '../../domain';
import { useCopy } from '../../i18n';
import type { Palette } from '../../theme/ThemeProvider';
import { DARK_SWATCHES } from '../ColorPicker';
import { categoryDrawing } from '../garmentDrawings';
import { DrawingSticker } from '../Sticker';
import { colorHex, FieldLabel, useUI } from '../ui';

/** What the garment is, chosen by its drawing instead of by reading a list. */
export function CategoryChoices({
  value,
  onChange,
  readable = false,
}: {
  value: Category | undefined;
  onChange: (value: Category) => void;
  readable?: boolean;
}) {
  const { palette } = useUI();
  const styles = useMemo(() => createStyles(palette), [palette]);
  const t = useCopy();
  return (
    <>
      <ChoiceLabel readable={readable}>{t.itemEditor.whatIsIt}</ChoiceLabel>
      <View accessibilityRole="radiogroup" style={styles.grid}>
        {CATEGORIES.map((category) => {
          const selected = category === value;
          return (
            <Pressable
              key={category}
              accessibilityRole="radio"
              accessibilityLabel={t.categories[category]}
              accessibilityState={{ checked: selected }}
              aria-checked={selected}
              onPress={() => onChange(category)}
              style={({ pressed }) => [
                styles.kind,
                readable && {
                  paddingVertical: 10,
                  minHeight: 110,
                  borderRadius: 16,
                  backgroundColor: selected ? palette.wash : 'transparent',
                },
                pressed && { opacity: 0.72 },
              ]}
            >
              <View
                style={[
                  styles.drawing,
                  !selected && { opacity: readable ? 0.9 : 0.4 },
                ]}
              >
                <DrawingSticker
                  kind={categoryDrawing[category]}
                  maxWidth={76}
                  maxHeight={70}
                  style={
                    selected ? { transform: [{ rotate: '-4deg' }] } : undefined
                  }
                />
              </View>
              {selected ? (
                <View style={styles.check}>
                  <Text style={styles.checkMark}>✓</Text>
                </View>
              ) : null}
              <Text
                numberOfLines={2}
                style={[
                  styles.kindLabel,
                  readable && { fontSize: 14, lineHeight: 20 },
                  selected && { fontWeight: '700' },
                ]}
              >
                {t.categories[category]}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </>
  );
}

/** The garment's colors as swatches; it can have several. */
export function ColorChoices({
  value,
  onChange,
  error,
  label,
  readable = false,
}: {
  value: string[];
  onChange: (colors: string[]) => void;
  error?: string;
  /** Replaces the question the editor asks. */
  label?: string;
  readable?: boolean;
}) {
  const { palette } = useUI();
  const styles = useMemo(() => createStyles(palette), [palette]);
  const t = useCopy();
  return (
    <>
      <ChoiceLabel readable={readable}>
        {label ?? t.itemEditor.whichColor}
      </ChoiceLabel>
      <View style={styles.grid}>
        {COLOR_OPTIONS.map((color) => {
          const selected = value.includes(color);
          return (
            <Pressable
              key={color}
              accessibilityRole="checkbox"
              accessibilityLabel={t.colors[color]}
              accessibilityState={{ checked: selected }}
              aria-checked={selected}
              onPress={() =>
                onChange(
                  selected
                    ? value.filter((item) => item !== color)
                    : [...value, color],
                )
              }
              style={({ pressed }) => [
                styles.color,
                readable && { width: '24%', minHeight: 74, paddingVertical: 4 },
                pressed && { opacity: 0.72 },
              ]}
            >
              <View
                style={[
                  styles.swatch,
                  { backgroundColor: colorHex[color] },
                  selected && styles.swatchOn,
                ]}
              >
                {selected ? (
                  <Text
                    style={{
                      fontSize: 16,
                      color: DARK_SWATCHES.includes(color)
                        ? '#FFFFFF'
                        : '#242923',
                    }}
                  >
                    ✓
                  </Text>
                ) : null}
              </View>
              <Text
                numberOfLines={1}
                style={[
                  styles.colorLabel,
                  readable && { fontSize: 14, lineHeight: 20 },
                  selected && { fontWeight: '700' },
                ]}
              >
                {t.colors[color]}
              </Text>
            </Pressable>
          );
        })}
      </View>
      {error ? (
        <Text accessibilityRole="alert" style={styles.error}>
          {error}
        </Text>
      ) : null}
    </>
  );
}

function ChoiceLabel({
  children,
  readable,
}: {
  children: React.ReactNode;
  readable: boolean;
}) {
  const { palette } = useUI();
  return readable ? (
    <Text
      accessibilityRole="header"
      style={{
        color: palette.ink,
        fontSize: 16,
        lineHeight: 22,
        fontWeight: '600',
        marginBottom: 12,
      }}
    >
      {children}
    </Text>
  ) : (
    <FieldLabel>{children}</FieldLabel>
  );
}

const createStyles = (palette: Palette) =>
  StyleSheet.create({
    grid: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      justifyContent: 'space-between',
      rowGap: 12,
    },
    kind: { width: '32%', alignItems: 'center', paddingVertical: 6 },
    drawing: { height: 74, alignItems: 'center', justifyContent: 'center' },
    check: {
      position: 'absolute',
      top: 2,
      right: 10,
      width: 24,
      height: 24,
      borderRadius: 12,
      backgroundColor: palette.ink,
      borderWidth: 2,
      borderColor: palette.paper,
      alignItems: 'center',
      justifyContent: 'center',
    },
    checkMark: { color: palette.onInk, fontSize: 12, fontWeight: '700' },
    kindLabel: {
      fontSize: 12,
      lineHeight: 16,
      color: palette.ink,
      textAlign: 'center',
      marginTop: 4,
    },
    color: { width: '16%', minHeight: 62, alignItems: 'center' },
    swatch: {
      width: 40,
      height: 40,
      borderRadius: 20,
      borderWidth: 1,
      borderColor: palette.swatchBorder,
      alignItems: 'center',
      justifyContent: 'center',
    },
    swatchOn: { borderWidth: 2, borderColor: palette.ink },
    colorLabel: {
      fontSize: 10,
      lineHeight: 14,
      color: palette.ink,
      marginTop: 5,
    },
    error: { color: palette.rust, marginTop: 8, fontSize: 12 },
  });
