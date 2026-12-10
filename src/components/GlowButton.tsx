import React, { useEffect, useState } from 'react';
import { Animated, Pressable, StyleSheet, Text } from 'react-native';
import { useFeedback } from './Feedback';
import { useUI } from './ui';

const CYCLE_MS = 5200;

/**
 * The one thing to do next, with a border that slowly shifts between the theme's colors. With
 * Reducir movimiento the border stays still in the accent.
 */
export function GlowButton({
  label,
  onPress,
}: {
  label: string;
  onPress: () => void;
}) {
  const { palette } = useUI();
  const { reduceMotion } = useFeedback();
  const [cycle] = useState(() => new Animated.Value(0));
  useEffect(() => {
    if (reduceMotion) {
      cycle.setValue(0);
      return;
    }
    const loop = Animated.loop(
      Animated.timing(cycle, {
        toValue: 1,
        duration: CYCLE_MS,
        // Colors are not supported by the native driver.
        useNativeDriver: false,
      }),
    );
    loop.start();
    return () => loop.stop();
  }, [cycle, reduceMotion]);
  const borderColor = cycle.interpolate({
    inputRange: [0, 0.33, 0.66, 1],
    outputRange: [palette.rust, palette.ink, palette.green, palette.rust],
  });
  return (
    <Animated.View style={[styles.ring, { borderColor }]}>
      <Pressable
        accessibilityRole="button"
        onPress={onPress}
        style={({ pressed }) => [
          styles.button,
          { backgroundColor: palette.white },
          pressed && { opacity: 0.8 },
        ]}
      >
        <Text style={[styles.label, { color: palette.ink }]}>{label}</Text>
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  ring: { borderWidth: 2.5, borderRadius: 31, padding: 3 },
  button: {
    minHeight: 54,
    borderRadius: 27,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 20,
  },
  label: { fontSize: 17, fontWeight: '600' },
});
