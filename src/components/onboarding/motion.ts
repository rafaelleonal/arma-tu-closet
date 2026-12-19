import { useEffect, useLayoutEffect, useState } from 'react';
import { Animated, Easing, Platform } from 'react-native';
import { useFeedback } from '../Feedback';

const native = Platform.OS !== 'web';

/** A fresh cue replaces the old animation, even when the person goes back mid-step. */
export function useArrival(cue: string | number, duration = 320, delay = 0) {
  const { reduceMotion } = useFeedback();
  const [progress] = useState(() => new Animated.Value(reduceMotion ? 1 : 0));
  useLayoutEffect(() => {
    progress.setValue(reduceMotion ? 1 : 0);
    if (reduceMotion) return;
    const animation = Animated.timing(progress, {
      toValue: 1,
      duration,
      delay,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: native,
      isInteraction: false,
    });
    animation.start();
    return () => animation.stop();
  }, [cue, delay, duration, progress, reduceMotion]);
  return progress;
}

export function useFloat() {
  const { reduceMotion } = useFeedback();
  const [lift] = useState(() => new Animated.Value(0));
  useEffect(() => {
    lift.setValue(0);
    if (reduceMotion) return;
    const drift = (toValue: number) =>
      Animated.timing(lift, {
        toValue,
        duration: 1650,
        easing: Easing.inOut(Easing.sin),
        useNativeDriver: native,
        isInteraction: false,
      });
    const cycle = Animated.loop(Animated.sequence([drift(1), drift(0)]));
    cycle.start();
    return () => cycle.stop();
  }, [lift, reduceMotion]);
  return lift;
}
