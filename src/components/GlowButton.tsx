import React, { useEffect, useState } from 'react';
import { Animated, Pressable, StyleSheet, Text } from 'react-native';
import { useFeedback } from './Feedback';
import { useUI } from './ui';

const CYCLE_MS = 5200;

/**
 * A border color that slowly shifts between the theme's accent, its second color and its line. With Reducir movimiento it stays
 * still in the accent.
 */
export function useGlowColor() {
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
  return cycle.interpolate({
    inputRange: [0, 0.33, 0.66, 1],
    // Through the theme's light line, so the border breathes even where accent and ink are close.
    outputRange: [palette.rust, palette.green, palette.line, palette.rust],
  });
}

/** The one thing to do next, inside a glowing border. */
export function GlowButton({
  label,
  onPress,
}: {
  label: string;
  onPress: () => void;
}) {
  const { palette } = useUI();
  const borderColor = useGlowColor();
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
