import React from 'react';
import { Animated, Image, StyleSheet, View } from 'react-native';
import { cuts, type Cut } from '../../storage/hairIdeas';
import Svg, { Defs, LinearGradient, Stop, Rect } from 'react-native-svg';
import { Tenue } from '../Tenue';
import { useArrival, useFloat } from '../onboarding/motion';
import { useUI } from '../ui';

export function Hair({ cut, size }: { cut: Cut; size: number }) {
  return (
    <View
      pointerEvents="none"
      style={{
        width: size,
        height: size,
        overflow: 'hidden',
        borderRadius: cut === 'pixie' ? size * 0.16 : 0,
      }}
    >
      <Image
        accessible={false}
        source={require('../../../assets/hair/cuts.png')}
        style={{
          width: size * 3,
          height: size,
          left: -cuts.indexOf(cut) * size - (cut === 'pixie' ? size * 0.03 : 0),
        }}
        resizeMode="stretch"
      />
    </View>
  );
}

export function HairGhost({
  cut,
  size,
  tilt = false,
}: {
  cut: Cut;
  size: number;
  tilt?: boolean;
}) {
  const factor = cut === 'layers' ? 1.35 : 1.16;
  return (
    <View
      pointerEvents="none"
      style={{
        width: size,
        height: size,
        alignItems: 'center',
        justifyContent: 'flex-end',
        transform: [{ rotate: tilt ? '-9deg' : '0deg' }],
      }}
    >
      <Tenue
        size={size * 0.91}
        festive={false}
        mood={tilt ? 'look' : 'neutral'}
      />
      <View
        style={{
          position: 'absolute',
          top: -size * (cut === 'bob' ? 0.23 : 0.15),
        }}
      >
        <Hair cut={cut} size={size * factor} />
      </View>
    </View>
  );
}

export function GhostScene({ cut, width }: { cut: Cut; width: number }) {
  const { palette: p } = useUI();
  const lift = useFloat();
  const arrival = useArrival(cut, 380);
  const size = width * 0.65;
  return (
    <View
      style={{
        width,
        height: width * 1.18,
        alignSelf: 'center',
        justifyContent: 'center',
        alignItems: 'center',
      }}
    >
      <View
        style={[
          arch(width),
          StyleSheet.absoluteFill,
          { borderColor: p.rust, backgroundColor: p.wash, borderWidth: 1.5 },
        ]}
      >
        <Svg
          width="100%"
          height="100%"
          aria-hidden
          style={StyleSheet.absoluteFill}
        >
          <Defs>
            <LinearGradient id="glass" x1="0%" y1="0%" x2="80%" y2="100%">
              <Stop offset="0" stopColor={p.rust} stopOpacity={0.2} />
              <Stop offset="0.54" stopColor={p.rust} stopOpacity={0.06} />
              <Stop offset="1" stopColor={p.paper} stopOpacity={0.95} />
            </LinearGradient>
          </Defs>
          <Rect width="100%" height="100%" fill="url(#glass)" />
        </Svg>
      </View>
      <Animated.View
        style={{
          transform: [
            {
              translateY: lift.interpolate({
                inputRange: [0, 1],
                outputRange: [10, -3],
              }),
            },
            {
              scale: arrival.interpolate({
                inputRange: [0, 0.55, 1],
                outputRange: [0.85, 1.05, 1],
              }),
            },
          ],
        }}
      >
        <HairGhost cut={cut} size={size} tilt />
      </Animated.View>
      <View
        style={{
          position: 'absolute',
          bottom: '9%',
          width: '40%',
          height: 10,
          borderRadius: 50,
          backgroundColor: p.rust,
          opacity: 0.13,
        }}
      />
    </View>
  );
}

export function arch(width: number) {
  return {
    overflow: 'hidden',
    borderTopLeftRadius: width / 2,
    borderTopRightRadius: width / 2,
    borderBottomLeftRadius: 18,
    borderBottomRightRadius: 18,
  } as const;
}

// The contact sheet contains two rows of outfits and an original plus three cuts.
export function Example({
  cut,
  tee,
  width,
  height,
  label,
}: {
  cut?: Cut;
  tee: boolean;
  width: number;
  height: number;
  label: string;
}) {
  const column = cut ? cuts.indexOf(cut) + 1 : 0;
  const side = Math.max(width * (cut ? 1.58 : 1.25), height) * 1.015;
  return (
    <View
      accessible
      accessibilityRole="image"
      accessibilityLabel={label}
      style={{ width, height, overflow: 'hidden' }}
    >
      <Image
        accessible={false}
        source={require('../../../assets/hair/examples.jpg')}
        resizeMode="stretch"
        style={{
          width: side * 4,
          height: side * 2,
          left: (width - side) / 2 - side * column,
          top: -(tee ? 0 : side) - 1,
        }}
      />
    </View>
  );
}
