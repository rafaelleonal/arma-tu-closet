import React from 'react';
import { Pressable, Text, View } from 'react-native';
import { COLOR_OPTIONS } from '../domain';
import { colorName, useCopy } from '../i18n';
import { useFeedback } from './Feedback';
import { Segmented } from './Segmented';
import { colorHex, useUI } from './ui';

export type ColorMode = 'favorite' | 'avoid';
export interface ColorChoices {
  preferredColors: string[];
  excludedColors: string[];
}

/** Swatches dark enough to need a light check mark on them. */
export const DARK_SWATCHES = ['negro', 'azul', 'cafe', 'rojo', 'morado'];

/** A color is either preferred or avoided; choosing it in one group removes it from the other. */
export function ColorPicker({
  value,
  onChange,
  mode,
  onMode,
  compact = false,
}: {
  value: ColorChoices;
  onChange: (next: ColorChoices) => void;
  mode: ColorMode;
  onMode: (mode: ColorMode) => void;
  compact?: boolean;
}) {
  const { s } = useUI();
  const t = useCopy();
  const feedback = useFeedback();
  const { preferredColors, excludedColors } = value;
  const current = mode === 'favorite' ? preferredColors : excludedColors;
  const other = mode === 'favorite' ? excludedColors : preferredColors;
  function select(color: string) {
    feedback.selection();
    const next = current.includes(color)
      ? current.filter((item) => item !== color)
      : [...current, color];
    const rest = other.filter((item) => item !== color);
    onChange({
      preferredColors: mode === 'favorite' ? next : rest,
      excludedColors: mode === 'avoid' ? next : rest,
    });
  }
  const modes = [
    {
      id: 'favorite',
      label: t.colorPicker.favorite,
      count: preferredColors.length,
    },
    { id: 'avoid', label: t.colorPicker.avoid, count: excludedColors.length },
  ] as const;
  return (
    <>
      <View style={{ marginBottom: compact ? 8 : 22 }}>
        <Segmented
          options={modes.map((option) => ({
            id: option.id,
            label: `${option.label} · ${option.count}`,
          }))}
          value={mode}
          onChange={onMode}
        />
      </View>
      <Text
        style={[
          s.subtitle,
          {
            fontSize: compact ? 14 : 12,
            marginBottom: compact ? 12 : 20,
            textAlign: compact ? 'center' : 'left',
          },
        ]}
      >
        {mode === 'favorite'
          ? t.colorPicker.favoriteHint
          : t.colorPicker.avoidHint}
      </Text>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
        {COLOR_OPTIONS.map((color) => (
          <ColorTile
            key={color}
            compact={compact}
            color={color}
            mode={mode}
            selected={current.includes(color)}
            inOther={other.includes(color)}
            onPress={() => select(color)}
          />
        ))}
      </View>
    </>
  );
}

/** The tile is the color itself, big enough to judge it; the name sits on it. */
function ColorTile({
  compact,
  color,
  mode,
  selected,
  inOther,
  onPress,
}: {
  compact: boolean;
  color: string;
  mode: ColorMode;
  selected: boolean;
  inOther: boolean;
  onPress: () => void;
}) {
  const { palette } = useUI();
  const t = useCopy();
  const name = colorName(t, color);
  const ink = DARK_SWATCHES.includes(color) ? '#FFFFFF' : '#242923';
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={t.colorPicker.tileLabel(
        name,
        selected,
        inOther,
        mode,
      )}
      accessibilityState={{ selected }}
      aria-pressed={selected}
      onPress={onPress}
      style={({ pressed }) => ({
        flexBasis: compact ? ('29%' as const) : 96,
        flexGrow: 1,
        minHeight: compact ? 60 : 84,
        borderRadius: 16,
        padding: compact ? (selected ? 5 : 7) : 10,
        justifyContent: 'space-between',
        backgroundColor: colorHex[color],
        borderWidth: selected ? 3 : 1,
        borderColor: selected ? palette.ink : palette.swatchBorder,
        opacity: pressed ? 0.85 : 1,
      })}
    >
      <View style={{ alignItems: 'flex-end', minHeight: 22 }}>
        {selected ? (
          <View
            style={{
              width: 22,
              height: 22,
              borderRadius: 11,
              backgroundColor: palette.ink,
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Text style={{ color: palette.paper, fontSize: 13 }}>
              {mode === 'favorite' ? '✓' : '−'}
            </Text>
          </View>
        ) : null}
      </View>
      <View>
        <Text style={{ color: ink, fontSize: 14, fontWeight: '600' }}>
          {name}
        </Text>
        {inOther ? (
          <Text style={{ color: ink, fontSize: 10, opacity: 0.8 }}>
            {mode === 'favorite'
              ? t.colorPicker.youAvoid
              : t.colorPicker.youLike}
          </Text>
        ) : null}
      </View>
    </Pressable>
  );
}
