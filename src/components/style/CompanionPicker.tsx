import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { COMPANION_LOOKS, type CompanionLook } from '../../storage/schema';
import { useCopy } from '../../i18n';
import { Tenue } from '../Tenue';
import { useUI } from '../ui';

export function Companion({
  look,
  size,
}: {
  look: CompanionLook;
  size: number;
}) {
  return (
    <Tenue
      size={size}
      kind={look === 'scarf' ? 'scarf' : 'shirt'}
      scene={look === 'classic' || look === 'scarf' ? undefined : look}
    />
  );
}

export function CompanionPicker({
  value,
  onChange,
}: {
  value: CompanionLook;
  onChange: (look: CompanionLook) => void;
}) {
  const { s, palette } = useUI();
  const copy = useCopy().companion;
  return (
    <View style={styles.section}>
      <Text accessibilityRole="header" style={s.sectionTitle}>
        {copy.title}
      </Text>
      <Text style={s.subtitle}>{copy.hint}</Text>
      <View accessibilityRole="radiogroup" style={styles.options}>
        {COMPANION_LOOKS.map((look) => {
          const selected = look === value;
          return (
            <Pressable
              key={look}
              accessibilityRole="radio"
              accessibilityLabel={copy.looks[look]}
              accessibilityState={{ checked: selected }}
              aria-checked={selected}
              onPress={() => onChange(look)}
              style={[
                styles.option,
                {
                  backgroundColor: palette.white,
                  borderColor: selected ? palette.rust : palette.line,
                  borderWidth: selected ? 2 : 1,
                },
              ]}
            >
              <Companion look={look} size={50} />
              <Text
                style={{
                  color: palette.ink,
                  fontWeight: selected ? '700' : '400',
                }}
              >
                {copy.looks[look]}
              </Text>
              {selected && (
                <Text
                  accessible={false}
                  style={[styles.check, { color: palette.rust }]}
                >
                  ✓
                </Text>
              )}
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}
const styles = StyleSheet.create({
  section: { marginTop: 28 },
  options: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 12 },
  option: {
    minWidth: 76,
    padding: 8,
    alignItems: 'center',
    borderRadius: 14,
    justifyContent: 'center',
  },
  check: { position: 'absolute', top: 2, right: 5, fontSize: 12 },
});
