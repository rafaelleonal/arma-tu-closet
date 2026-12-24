import React from 'react';
import { Pressable, Text, View } from 'react-native';
import { colorHex, useUI } from '../ui';
import { WardrobeIcon } from '../WardrobeIcon';

/** A fact about the piece that can be changed, or one of its options. */
export function Choice({
  label,
  onPress,
  selected,
  edit,
  color,
  accessibilityLabel = label,
}: {
  label: string;
  accessibilityLabel?: string;
  onPress: () => void;
  selected?: boolean;
  edit?: boolean;
  color?: string;
}) {
  const { palette: p } = useUI();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      accessibilityState={{ selected }}
      onPress={onPress}
      style={({ pressed }) => ({
        minHeight: 44,
        paddingVertical: 8,
        paddingHorizontal: 13,
        flexDirection: 'row',
        alignItems: 'center',
        gap: 7,
        borderRadius: 18,
        backgroundColor: pressed || selected ? p.line : p.wash,
        maxWidth: '100%',
      })}
    >
      {color && (
        <View
          style={{
            width: 16,
            height: 16,
            borderRadius: 8,
            backgroundColor: colorHex[color],
            borderColor: p.line,
            borderWidth: 1,
          }}
        />
      )}
      <Text style={{ color: p.ink, fontSize: 15, flexShrink: 1 }}>{label}</Text>
      {edit && <WardrobeIcon name="next" size={13} color={p.muted} />}
    </Pressable>
  );
}
