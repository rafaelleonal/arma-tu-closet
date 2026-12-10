import React from 'react';
import { Pressable, StyleSheet, Text } from 'react-native';
import { useCopy } from '../../i18n';
import { STICKER_PAPER } from '../../theme/palettes';
import { useUI } from '../ui';

export function RoundClose({
  onPress,
  dark,
}: {
  onPress: () => void;
  dark?: boolean;
}) {
  const { palette } = useUI();
  const t = useCopy();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={t.common.close}
      onPress={onPress}
      style={[
        styles.close,
        dark
          ? { backgroundColor: '#00000066' }
          : {
              backgroundColor: palette.white,
              borderWidth: 1,
              borderColor: palette.line,
            },
      ]}
    >
      <Text style={{ fontSize: 24, color: dark ? STICKER_PAPER : palette.ink }}>
        ×
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  close: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
