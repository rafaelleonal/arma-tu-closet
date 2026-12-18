import React, { useEffect, useState } from 'react';
import {
  Animated,
  Easing,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import Svg, { Defs, LinearGradient, Path, Rect, Stop } from 'react-native-svg';
import { useFeedback } from '../Feedback';
import { useUI } from '../ui';

const SPARK =
  'M35 0Q38 43 70 45Q39 48 35 89Q32 48 0 45Q32 42 35 0M78 47Q80 70 98 72Q80 74 78 98Q76 74 58 72Q76 70 78 47';
const STAR = 'M10 0Q11 9 20 10Q11 11 10 20Q9 11 0 10Q9 9 10 0';
/** Where the small stars twinkle, as fractions of the button. */
const STARS = [
  { left: 0.07, top: 0.16, size: 12, delay: 0 },
  { left: 0.82, top: 0.58, size: 10, delay: 800 },
  { left: 0.88, top: 0.12, size: 14, delay: 1600 },
];

/**
 * The fitting room's AI action: the theme's accent with a sheen that crosses it and stars that
 * twinkle, so it reads apart from the plain choices below. With Reducir movimiento it holds still.
 */
export function MagicButton({
  label,
  disabled,
  onPress,
}: {
  label: string;
  disabled?: boolean;
  onPress: () => void;
}) {
  const { palette } = useUI();
  const { reduceMotion } = useFeedback();
  const [width, setWidth] = useState(0);
  const [sheen] = useState(() => new Animated.Value(0));
  const [twinkle] = useState(() => STARS.map(() => new Animated.Value(1)));
  useEffect(() => {
    if (reduceMotion || !width) return;
    const loops = [
      Animated.loop(
        Animated.sequence([
          Animated.timing(sheen, {
            toValue: 1,
            duration: 1800,
            easing: Easing.inOut(Easing.quad),
            useNativeDriver: true,
          }),
          Animated.delay(1400),
          Animated.timing(sheen, {
            toValue: 0,
            duration: 0,
            useNativeDriver: true,
          }),
        ]),
      ),
      ...twinkle.map((value, index) =>
        Animated.loop(
          Animated.sequence([
            Animated.delay(STARS[index].delay),
            Animated.timing(value, {
              toValue: 0.15,
              duration: 1200,
              useNativeDriver: true,
            }),
            Animated.timing(value, {
              toValue: 1,
              duration: 1200,
              useNativeDriver: true,
            }),
          ]),
        ),
      ),
    ];
    loops.forEach((loop) => loop.start());
    return () => loops.forEach((loop) => loop.stop());
  }, [reduceMotion, width, sheen, twinkle]);
  const band = Math.max(60, width * 0.3);
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: !!disabled }}
      disabled={disabled}
      onPress={onPress}
      onLayout={(event) => setWidth(event.nativeEvent.layout.width)}
      style={({ pressed }) => [
        styles.button,
        {
          backgroundColor: palette.rust,
          opacity: disabled ? 0.5 : pressed ? 0.85 : 1,
        },
      ]}
    >
      {width ? (
        <Animated.View
          pointerEvents="none"
          style={[
            styles.sheen,
            {
              width: band,
              transform: [
                {
                  translateX: sheen.interpolate({
                    inputRange: [0, 1],
                    outputRange: [-band, width + band],
                  }),
                },
                { skewX: '-20deg' },
              ],
            },
          ]}
        >
          <Svg width={band} height="100%">
            <Defs>
              <LinearGradient id="sheen" x1="0" y1="0" x2="1" y2="0">
                <Stop offset="0" stopColor="#FFFFFF" stopOpacity={0} />
                <Stop offset="0.5" stopColor="#FFFFFF" stopOpacity={0.28} />
                <Stop offset="1" stopColor="#FFFFFF" stopOpacity={0} />
              </LinearGradient>
            </Defs>
            <Rect width={band} height="100%" fill="url(#sheen)" />
          </Svg>
        </Animated.View>
      ) : null}
      {width
        ? STARS.map((star, index) => (
            <Animated.View
              key={index}
              pointerEvents="none"
              style={{
                position: 'absolute',
                left: star.left * width,
                top: star.top * 60,
                opacity: twinkle[index],
              }}
            >
              <Svg width={star.size} height={star.size} viewBox="0 0 20 20">
                <Path d={STAR} fill={palette.onInk} />
              </Svg>
            </Animated.View>
          ))
        : null}
      <View style={styles.content}>
        <Svg width={20} height={20} viewBox="0 0 100 100" aria-hidden>
          <Path d={SPARK} fill={palette.onInk} />
        </Svg>
        <Text style={[styles.label, { color: palette.onInk }]}>{label}</Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    minHeight: 60,
    borderRadius: 30,
    overflow: 'hidden',
    justifyContent: 'center',
    alignItems: 'center',
  },
  sheen: { position: 'absolute', top: 0, bottom: 0, left: 0 },
  content: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  label: { fontSize: 17, fontWeight: '600' },
});
