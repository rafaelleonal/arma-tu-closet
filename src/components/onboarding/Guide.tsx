import React, { useEffect, useState } from 'react';
import { Animated, Platform, StyleSheet, Text, View } from 'react-native';
import { Bubble } from '../Bubble';
import { useFeedback } from '../Feedback';
import { Dots } from '../Dots';
import { useUI } from '../ui';
import { Tenue, type TenueMood } from '../Tenue';

/** Same as the horizontal padding of the step, so the dotted band reaches both edges. */
const BLEED = 24;

/** Tenue says something in a bubble, its bubble settling in as the step appears. */
export function TenueSays({
  mood = 'neutral',
  say,
  size = 84,
  scene,
  kind,
}: {
  kind?: React.ComponentProps<typeof Tenue>['kind'];
  mood?: TenueMood;
  say: string;
  size?: number;
  scene?: React.ComponentProps<typeof Tenue>['scene'];
}) {
  const { reduceMotion } = useFeedback();
  const [progress] = useState(() => new Animated.Value(1));
  useEffect(() => {
    if (reduceMotion) {
      progress.setValue(1);
      return;
    }
    progress.setValue(0);
    const animation = Animated.spring(progress, {
      toValue: 1,
      friction: 6,
      tension: 90,
      useNativeDriver: Platform.OS !== 'web',
    });
    animation.start();
    return () => animation.stop();
  }, [reduceMotion, progress]);
  return (
    <View style={styles.band}>
      <Dots />
      {/* Its own layer, so the dotted band stays behind it on web too. */}
      <View>
        <Tenue scene={scene} kind={kind} mood={mood} size={size} />
      </View>
      <Animated.View
        style={{
          flex: 1,
          alignItems: 'flex-start',
          opacity: progress.interpolate({
            inputRange: [0, 1],
            outputRange: [0, 1],
            extrapolate: 'clamp',
          }),
          transform: [
            {
              scale: progress.interpolate({
                inputRange: [0, 1],
                outputRange: [0.92, 1],
              }),
            },
          ],
        }}
      >
        <Bubble tail="left">{say}</Bubble>
      </Animated.View>
    </View>
  );
}

/** Tenue comments in a bubble; the question stands alone as the step's heading. */
export function Guide({
  kind,
  mood,
  say,
  title,
}: {
  kind?: React.ComponentProps<typeof Tenue>['kind'];
  mood?: TenueMood;
  say: string;
  title: string;
}) {
  const { palette } = useUI();
  return (
    <View style={{ marginBottom: 22 }}>
      <TenueSays kind={kind} mood={mood} say={say} />
      <Text
        accessibilityRole="header"
        style={[styles.title, { color: palette.ink }]}
      >
        {title}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  band: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    marginHorizontal: -BLEED,
    paddingHorizontal: BLEED,
    paddingVertical: 18,
    minHeight: 120,
  },
  title: {
    fontSize: 30,
    lineHeight: 35,
    fontWeight: '600',
    letterSpacing: -1,
    marginTop: 14,
  },
});
