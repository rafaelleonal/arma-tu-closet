import React, { useEffect, useState } from 'react';
import {
  Animated,
  Easing,
  Platform,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useFeedback } from './Feedback';
import { Tenue } from './Tenue';
import { useUI } from './ui';

type Props = Pick<React.ComponentProps<typeof Tenue>, 'kind' | 'scene'> & {
  label: string;
};

export function TenuePending({ label, scene, kind }: Props) {
  const { s } = useUI();
  const { reduceMotion } = useFeedback();
  const [lift] = useState(() => new Animated.Value(0));
  useEffect(() => {
    lift.setValue(0);
    if (reduceMotion) return;
    const move = (toValue: number) =>
      Animated.timing(lift, {
        toValue,
        duration: 850,
        easing: Easing.inOut(Easing.sin),
        isInteraction: false,
        useNativeDriver: Platform.OS !== 'web',
      });
    const float = Animated.loop(Animated.sequence([move(-3), move(0)]));
    float.start();
    return () => float.stop();
  }, [lift, reduceMotion]);
  return (
    <View
      accessible
      accessibilityRole="progressbar"
      accessibilityLabel={label}
      accessibilityLiveRegion="polite"
      style={styles.row}
    >
      <Animated.View style={{ transform: [{ translateY: lift }] }}>
        <Tenue kind={kind} scene={scene} mood="look" size={52} />
      </Animated.View>
      <Text style={[s.subtitle, styles.label]}>{label}</Text>
    </View>
  );
}
const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 10, minHeight: 56 },
  label: { flexShrink: 1 },
});
