import React, { useLayoutEffect, useState, useRef } from 'react';
import { Animated, Easing, StyleSheet, View } from 'react-native';
import { useFeedback } from '../Feedback';
import { Tenue } from '../Tenue';
import { useFloat, useArrival } from '../onboarding/motion';
import type { TryOnGarment } from './session';
import type { EntryFrame } from './intent';

const curve = Easing.bezier(0.2, 0.78, 0.18, 1);
// Keep the portrait at its own aspect ratio as its window changes shape.
export function useFrame(target: EntryFrame, start?: EntryFrame) {
  const { reduceMotion } = useFeedback();
  const { x, y, width, height } = target;
  const [values] = useState(() => {
    const r = start ?? target;
    return [r.x, r.y, r.width, r.height].map((n) => new Animated.Value(n));
  });
  useLayoutEffect(() => {
    const to = [x, y, width, height];
    if (reduceMotion) {
      values.forEach((v, i) => v.setValue(to[i]));
      return;
    }
    const transition = Animated.parallel(
      values.map((v, i) =>
        Animated.timing(v, {
          toValue: to[i],
          duration: 480,
          easing: curve,
          isInteraction: false,
          useNativeDriver: false,
        }),
      ),
    );
    transition.start();
    return () => transition.stop();
  }, [values, x, y, width, height, reduceMotion]);
  const [left, top, w, h] = values;
  return { left, top, width: w, height: h };
}
export function GlassSweep({ running }: { running: boolean }) {
  const { reduceMotion } = useFeedback();
  const [value] = useState(() => new Animated.Value(0));
  useLayoutEffect(() => {
    value.setValue(0);
    if (!running || reduceMotion) return;
    const sweep = Animated.loop(
      Animated.timing(value, {
        toValue: 1,
        duration: 1530,
        easing: Easing.inOut(Easing.sin),
        useNativeDriver: false,
        isInteraction: false,
      }),
    );
    sweep.start();
    return () => sweep.stop();
  }, [value, running, reduceMotion]);
  if (!running) return null;
  return (
    <View
      pointerEvents="none"
      style={[StyleSheet.absoluteFill, { backgroundColor: '#cbd1de66' }]}
    >
      {!reduceMotion && (
        <Animated.View
          style={{
            position: 'absolute',
            height: '155%',
            top: '-26%',
            width: '32%',
            backgroundColor: '#ffffff28',
            transform: [{ rotate: '23deg' }],
            left: value.interpolate({
              inputRange: [0, 1],
              outputRange: ['-80%', '158%'],
            }),
          }}
        >
          <View
            style={{
              width: '48%',
              flex: 1,
              backgroundColor: '#ffffff38',
              borderRightWidth: 3,
              borderColor: '#ffffff66',
            }}
          />
        </Animated.View>
      )}
    </View>
  );
}

export function Guide({
  width,
  height,
  compact,
  fromToday,
  parts,
  success,
  comparing,
}: {
  width: number;
  height: number;
  compact: boolean;
  fromToday: boolean;
  parts?: TryOnGarment[];
  success: boolean;
  comparing: boolean;
}) {
  const [entered] = useState(fromToday);
  const size = Math.min(118, width * 0.31, height * 0.58);
  const dest = compact
    ? {
        x: width * 0.8 - size / 2,
        y: height * 0.47 - size / 2,
        width: size,
        height: size,
      }
    : { x: width * 0.5 - (comparing ? 85 : 68), y: -47, width: 34, height: 34 };
  const box = useFrame(
    dest,
    entered ? { x: 2, y: -47, width: 38, height: 38 } : undefined,
  );
  const drift = useFloat();
  return (
    <Animated.View
      pointerEvents="none"
      style={[
        {
          position: 'absolute',
          alignItems: 'center',
          justifyContent: 'center',
        },
        box,
        {
          transform: [
            { scale: Animated.divide(box.width, compact ? size : 34) },
          ],
        },
      ]}
    >
      <Animated.View
        style={{
          transform: [
            {
              translateY: drift.interpolate({
                inputRange: [0, 1],
                outputRange: [-2, 2],
              }),
            },
          ],
        }}
      >
        <ChangingGhost
          size={compact ? size : 34}
          parts={compact ? parts : undefined}
          success={success}
        />
      </Animated.View>
    </Animated.View>
  );
}
function ChangingGhost({
  size,
  parts,
  success,
}: {
  size: number;
  parts?: TryOnGarment[];
  success: boolean;
}) {
  const body =
    parts?.find((p) => p.category === 'layer') ??
    parts?.find((p) => p.category === 'top' || p.category === 'one-piece') ??
    parts?.find((p) => p.category === 'bottom');
  const shoes = parts?.find((p) => p.category === 'shoes');
  const pulse = useArrival(
    parts?.map((p) => p.key).join('/') ?? String(success),
    420,
  );
  return (
    <Animated.View
      style={{
        width: size,
        height: size,
        transform: [
          {
            scale: pulse.interpolate({
              inputRange: [0, 0.53, 1],
              outputRange: [0.89, 1.04, 1],
            }),
          },
        ],
      }}
    >
      <Tenue
        size={size}
        mood={success ? 'happy' : parts ? 'look' : 'neutral'}
      />
      {body && <Cloth part={body} />}
      {shoes && <Cloth part={shoes} feet />}
    </Animated.View>
  );
}
function Cloth({ part, feet }: { part: TryOnGarment; feet?: boolean }) {
  return (
    <Animated.Image
      source={{ uri: part.cutoutUri || part.photoUri }}
      resizeMode="contain"
      accessible={false}
      style={{
        position: 'absolute',
        top: feet ? '103%' : '61%',
        height: feet ? '31%' : '48%',
        left: '13%',
        width: '74%',
        borderRadius: 8,
      }}
    />
  );
}

export function useReturn(onClose: () => void, enabled: boolean) {
  const { reduceMotion } = useFeedback();
  const [closing, set] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  useLayoutEffect(() => () => clearTimeout(timer.current), []);
  function leave(done = onClose) {
    if (timer.current) return;
    if (!enabled || reduceMotion) return done();
    set(true);
    timer.current = setTimeout(done, 460);
  }
  return { closing, leave };
}
