import React from 'react';
import { Animated, StyleSheet, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { DrawingSticker } from '../Sticker';
import { useUI } from '../ui';
import { useArrival } from './motion';

const pieces = [
  { kind: 'tee', x: -0.61, y: -0.2, angle: -16 },
  { kind: 'trousers', x: 0.62, y: -0.13, angle: 14 },
  { kind: 'sneakers', x: -0.65, y: 0.17, angle: 8 },
] as const;

/** Decorative only. The first-run choice below is what creates a closet. */
export function ClosetBox({ size }: { size: number }) {
  const { palette: p } = useUI();
  const open = useArrival('open', 490);
  const w = size * 0.46;
  const h = w * 0.53;
  return (
    <View style={[StyleSheet.absoluteFill, styles.center]}>
      <View style={{ position: 'absolute', bottom: 0 }}>
        <Svg width={w} height={h} viewBox="0 0 100 53">
          <Path
            d="M2 11 11 2H89L98 11V50H2Z"
            fill={p.muted}
            stroke={p.ink}
            strokeWidth={1.4}
            strokeLinejoin="round"
          />
        </Svg>
      </View>
      {pieces.map((piece, i) => (
        <Piece key={piece.kind} index={i} size={size} />
      ))}
      <View style={{ position: 'absolute', bottom: 0 }}>
        <Svg width={w} height={h} viewBox="0 0 100 53">
          <Path
            d="M2 11H98V50Q98 52 96 52H4Q2 52 2 50Z"
            fill={p.sand}
            stroke={p.ink}
            strokeWidth={1.4}
          />
          <Path
            d="M46 24a4 4 0 1 1 6 3l-2 2v2l13 7H37l13-7"
            stroke={p.rust}
            strokeWidth={2.2}
            strokeLinecap="round"
            strokeLinejoin="round"
            fill="none"
          />
        </Svg>
        {([-1, 1] as const).map((side) => (
          <Animated.View
            key={side}
            style={{
              position: 'absolute',
              width: w * 0.48,
              height: h * 0.19,
              top: h * 0.05,
              left: side === -1 ? w * 0.02 : w * 0.5,
              backgroundColor: p.white,
              borderColor: p.ink,
              borderWidth: 1,
              borderRadius: 2,
              transformOrigin: side === -1 ? 'left center' : 'right center',
              transform: [
                {
                  rotate: open.interpolate({
                    inputRange: [0, 0.85, 1],
                    outputRange: [
                      '0deg',
                      side * 164 + 'deg',
                      side * 151 + 'deg',
                    ],
                  }),
                },
              ],
            }}
          />
        ))}
      </View>
    </View>
  );
}

function Piece({ index, size }: { index: number; size: number }) {
  const { kind, x, y, angle } = pieces[index];
  const t = useArrival(kind, 620, 200 + index * 105);
  const offset = (from: number, to: number) =>
    t.interpolate({
      inputRange: [0, 0.8, 1],
      outputRange: [from, to - 0.05, to].map((n) => n * size),
    });
  return (
    <Animated.View
      style={{
        position: 'absolute',
        opacity: t.interpolate({
          inputRange: [0, 0.22, 1],
          outputRange: [0, 1, 1],
        }),
        transform: [
          {
            translateX: t.interpolate({
              inputRange: [0, 1],
              outputRange: [0, x * size],
            }),
          },
          { translateY: offset(0.38, y) },
          {
            rotate: t.interpolate({
              inputRange: [0, 1],
              outputRange: ['0deg', angle + 'deg'],
            }),
          },
          {
            scale: t.interpolate({
              inputRange: [0, 0.82, 1],
              outputRange: [0.4, 1.06, 1],
            }),
          },
        ],
      }}
    >
      <DrawingSticker
        kind={kind}
        maxWidth={size * 0.31}
        maxHeight={size * 0.32}
      />
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  center: { alignItems: 'center', justifyContent: 'center' },
});
