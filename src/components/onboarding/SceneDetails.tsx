import React, { useId } from 'react';
import { Animated, StyleSheet, View } from 'react-native';
import Svg, {
  Defs,
  Ellipse,
  Path,
  RadialGradient,
  Stop,
} from 'react-native-svg';
import { colorHex, useUI } from '../ui';
import { useArrival } from './motion';

export function Shadow({ lift, size }: { lift: Animated.Value; size: number }) {
  const { palette } = useUI();
  const id = 'floor' + useId().replace(/[^a-z0-9]/gi, '');
  return (
    <Animated.View
      style={{
        position: 'absolute',
        bottom: 0,
        transform: [
          {
            scaleX: lift.interpolate({
              inputRange: [0, 1],
              outputRange: [1, 0.78],
            }),
          },
        ],
      }}
    >
      <Svg width={size * 0.88} height={size * 0.105} viewBox="0 0 180 22">
        <Defs>
          <RadialGradient id={id} cx="50%" cy="50%" rx="50%" ry="50%">
            <Stop offset={0} stopColor={palette.rust} stopOpacity={0.2} />
            <Stop offset={1} stopColor={palette.rust} stopOpacity={0} />
          </RadialGradient>
        </Defs>
        <Ellipse cx={90} cy={11} rx={90} ry={11} fill={`url(#${id})`} />
      </Svg>
    </Animated.View>
  );
}

export function Glints({ size }: { size: number }) {
  const { palette } = useUI();
  return (
    <Svg
      style={StyleSheet.absoluteFill}
      width="100%"
      height={size}
      viewBox="0 0 400 200"
      preserveAspectRatio="xMidYMid slice"
    >
      <Path
        d="M110 33 Q110 49 125 49 Q110 49 110 65 Q110 49 95 49 Q110 49 110 33Z M278 85 Q278 97 290 97 Q278 97 278 109 Q278 97 266 97 Q278 97 278 85Z"
        fill={palette.rust}
      />
      <Path
        d="M90 26v10m-5-5h10m210 39v14m-7-7h14"
        stroke={palette.rust}
        strokeWidth={2}
        strokeLinecap="round"
        opacity={0.55}
      />
    </Svg>
  );
}

/** Paired positions keep the first two choices visible on either side of Tenue. */
export function Swatches({
  colors,
  avoid,
  size,
}: {
  colors: string[];
  avoid: boolean;
  size: number;
}) {
  return (
    <>
      {colors
        .filter((color) => colorHex[color])
        .slice(0, 12)
        .map((color, index) => (
          <Sample
            key={color}
            color={color}
            index={index}
            avoid={avoid}
            size={size}
          />
        ))}
    </>
  );
}

function Sample({
  color,
  index,
  avoid,
  size,
}: {
  color: string;
  index: number;
  avoid: boolean;
  size: number;
}) {
  const { palette } = useUI();
  const enter = useArrival(color, 340);
  const pair = Math.floor(index / 2);
  const x = [0.59, 0.51, 0.55, 0.74, 0.76, 0.37][pair] * (index % 2 ? 1 : -1);
  const y = [-0.05, -0.31, 0.25, -0.22, 0.12, 0.405][pair];
  const diameter = size * (pair < 3 ? 0.15 : 0.112);
  return (
    <Animated.View
      style={{
        position: 'absolute',
        width: diameter,
        height: diameter,
        borderRadius: diameter / 2,
        borderWidth: 1,
        borderColor: palette.swatchBorder,
        backgroundColor: colorHex[color],
        alignItems: 'center',
        justifyContent: 'center',
        opacity: enter,
        transform: [
          { translateX: x * size },
          {
            translateY: enter.interpolate({
              inputRange: [0, 1],
              outputRange: [y * size + 15, y * size],
            }),
          },
          {
            scale: enter.interpolate({
              inputRange: [0, 0.75, 1],
              outputRange: [0.55, 1.1, 1],
            }),
          },
        ],
      }}
    >
      {avoid && (
        <View
          style={{
            backgroundColor: palette.ink,
            width: '58%',
            height: 4,
            borderRadius: 2,
            borderColor: palette.paper,
            borderWidth: 1,
          }}
        />
      )}
    </Animated.View>
  );
}
