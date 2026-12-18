import React, { useEffect, useState } from 'react';
import { Animated, Easing, StyleSheet, View } from 'react-native';
import Svg, {
  Circle,
  Defs,
  Ellipse,
  LinearGradient,
  Path,
  RadialGradient,
  Stop,
} from 'react-native-svg';
import { useFeedback } from '../../Feedback';
import { useUI } from '../../ui';
import type { TryOnGarment } from '../session';
import { GarmentArt } from '../Tile';

const SIZE = 280;
const ITEM = 62;
/** Positions around the ghost: top, right, bottom, left. */
const SPOTS = [
  { left: (SIZE - ITEM) / 2, top: 0 },
  { left: SIZE - ITEM, top: (SIZE - ITEM) / 2 },
  { left: (SIZE - ITEM) / 2, top: SIZE - ITEM },
  { left: 0, top: (SIZE - ITEM) / 2 },
];

/** The app icon's ghost, in the theme's accent, fading out towards the bottom. */
function LogoGhost({ size }: { size: number }) {
  const { palette } = useUI();
  return (
    <Svg
      width={size}
      height={size * 1.18}
      viewBox="282 250 460 650"
      aria-hidden
    >
      <Defs>
        <LinearGradient
          id="ghost-fade"
          gradientUnits="userSpaceOnUse"
          x1="0"
          y1="250"
          x2="0"
          y2="900"
        >
          <Stop offset="0" stopColor={palette.rust} />
          <Stop offset="0.5" stopColor={palette.rust} />
          <Stop offset="1" stopColor={palette.rust} stopOpacity={0} />
        </LinearGradient>
      </Defs>
      <Path
        d="M282 900 L282 520 C282 370 380 250 512 250 C644 250 742 370 742 520 L742 900 Z"
        fill="url(#ghost-fade)"
      />
      <Ellipse cx={456} cy={500} rx={30} ry={50} fill={palette.paper} />
      <Ellipse cx={568} cy={500} rx={30} ry={50} fill={palette.paper} />
    </Svg>
  );
}

function Orb({ size, opacity }: { size: number; opacity: number }) {
  const { palette } = useUI();
  return (
    <Svg width={size} height={size} aria-hidden>
      <Defs>
        <RadialGradient id={`orb-${size}`} cx="50%" cy="50%" r="50%">
          <Stop offset="0" stopColor={palette.rust} stopOpacity={opacity} />
          <Stop offset="1" stopColor={palette.rust} stopOpacity={0} />
        </RadialGradient>
      </Defs>
      <Circle
        cx={size / 2}
        cy={size / 2}
        r={size / 2}
        fill={`url(#orb-${size})`}
      />
    </Svg>
  );
}

function loop(value: Animated.Value, duration: number, from = 0, to = 1) {
  return Animated.loop(
    Animated.sequence([
      Animated.timing(value, {
        toValue: to,
        duration,
        easing: Easing.inOut(Easing.sin),
        useNativeDriver: true,
      }),
      Animated.timing(value, {
        toValue: from,
        duration,
        easing: Easing.inOut(Easing.sin),
        useNativeDriver: true,
      }),
    ]),
  );
}

/**
 * Tenue floats while the clothes on their way circle around it, over soft lights that breathe.
 * With Reducir movimiento everything holds still.
 */
export function TenueOrbit({ garments }: { garments: TryOnGarment[] }) {
  const { reduceMotion } = useFeedback();
  const [spin] = useState(() => new Animated.Value(0));
  const [float] = useState(() => new Animated.Value(0));
  const [breath] = useState(() => new Animated.Value(0));
  useEffect(() => {
    if (reduceMotion) return;
    const loops = [
      Animated.loop(
        Animated.timing(spin, {
          toValue: 1,
          duration: 14000,
          easing: Easing.linear,
          useNativeDriver: true,
        }),
      ),
      loop(float, 1500),
      loop(breath, 1600),
    ];
    loops.forEach((animation) => animation.start());
    return () => loops.forEach((animation) => animation.stop());
  }, [reduceMotion, spin, float, breath]);
  const turn = spin.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg'],
  });
  const counter = spin.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '-360deg'],
  });
  const scale = breath.interpolate({
    inputRange: [0, 1],
    outputRange: [0.9, 1.08],
  });
  return (
    <View style={styles.stage} aria-hidden>
      <Animated.View style={[styles.orbs, { transform: [{ scale }] }]}>
        <View style={styles.orbMain}>
          <Orb size={180} opacity={0.28} />
        </View>
        <View style={styles.orbLeft}>
          <Orb size={130} opacity={0.16} />
        </View>
        <View style={styles.orbRight}>
          <Orb size={130} opacity={0.16} />
        </View>
      </Animated.View>
      <Animated.View
        style={[StyleSheet.absoluteFill, { transform: [{ rotate: turn }] }]}
      >
        {garments.slice(0, SPOTS.length).map((garment, index) => (
          <Animated.View
            key={garment.key}
            style={[
              styles.item,
              SPOTS[index],
              { transform: [{ rotate: counter }] },
            ]}
          >
            <GarmentArt garment={garment} style={styles.art} />
          </Animated.View>
        ))}
      </Animated.View>
      <Animated.View
        style={[
          styles.ghost,
          {
            transform: [
              {
                translateY: float.interpolate({
                  inputRange: [0, 1],
                  outputRange: [0, -8],
                }),
              },
            ],
          },
        ]}
      >
        <LogoGhost size={104} />
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  stage: { width: SIZE, height: SIZE, alignSelf: 'center' },
  orbs: { position: 'absolute', left: 0, right: 0, top: 0, bottom: 0 },
  orbMain: { position: 'absolute', left: 50, top: 50 },
  orbLeft: { position: 'absolute', left: 14, top: 100 },
  orbRight: { position: 'absolute', left: 136, top: 92 },
  item: { position: 'absolute', width: ITEM, height: ITEM },
  art: { borderRadius: 16, overflow: 'hidden' },
  ghost: { position: 'absolute', left: (SIZE - 104) / 2, top: 74 },
});
