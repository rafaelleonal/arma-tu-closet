import React, { useState, useEffect } from 'react';
import {
  AppState,
  Animated,
  Platform,
  View,
  StyleSheet,
  Easing,
} from 'react-native';
import Svg, { Path, Circle, Ellipse } from 'react-native-svg';
import { useTheme } from '../../theme/ThemeProvider';
import { useFeedback } from '../Feedback';

type Props = { height: number; snowOnly?: boolean; play?: boolean };
export function ChristmasLights(props: Props) {
  const { christmas } = useTheme();
  return christmas ? <Scene {...props} /> : null;
}

/** A single finite native timeline drives two snow sheets and alternating strings of lights. */
export function useChristmasMotion(play: boolean) {
  const { reduceMotion } = useFeedback();
  const [progress] = useState(() => new Animated.Value(0));
  useEffect(() => {
    progress.setValue(0);
    if (!play || reduceMotion || AppState.currentState === 'background') return;
    const animation = Animated.timing(progress, {
      toValue: 1,
      duration: 5400,
      easing: Easing.linear,
      isInteraction: false,
      useNativeDriver: Platform.OS !== 'web',
    });
    animation.start();
    const sub = AppState.addEventListener('change', (state) => {
      if (state !== 'active') {
        animation.stop();
        progress.setValue(1);
      }
    });
    return () => {
      animation.stop();
      sub.remove();
    };
  }, [progress, play, reduceMotion]);
  return progress;
}

function Scene({ height, snowOnly, play = true }: Props) {
  const { isDark } = useTheme();
  const phase = useChristmasMotion(play);
  return (
    <View
      pointerEvents="none"
      aria-hidden
      style={[StyleSheet.absoluteFill, { overflow: 'hidden' }]}
    >
      {[0, 1].map((i) => (
        <Animated.View
          key={i}
          style={[
            StyleSheet.absoluteFill,
            {
              transform: [
                {
                  translateY: phase.interpolate({
                    inputRange: [0, 1],
                    outputRange: [0, height * (i + 1)],
                  }),
                },
                {
                  translateX: phase.interpolate({
                    inputRange: [0, 0.25, 0.55, 0.85, 1],
                    outputRange: [0, 8, -5, 6, 0],
                  }),
                },
              ],
            },
          ]}
        >
          <Svg
            width="100%"
            height={height * 3}
            style={{ position: 'absolute', top: -2 * height }}
            viewBox="0 0 360 300"
            preserveAspectRatio="none"
          >
            {Array.from({ length: 3 }, (_, stripe) =>
              Array.from({ length: 9 }, (_, j) => (
                <Ellipse
                  key={j}
                  cx={(j * 83 + 13 + i * 49) % 360}
                  cy={stripe * 100 + ((j * 37 + 11 + i * 51) % 100)}
                  rx={i ? 1.5 : 2.3}
                  ry={((i ? 1.5 : 2.3) * 100) / height}
                  fill={isDark || snowOnly ? '#fff' : '#acc3cf'}
                  opacity={i ? 0.5 : 0.82}
                />
              )),
            )}
          </Svg>
        </Animated.View>
      ))}
      {!snowOnly && (
        <View style={StyleSheet.absoluteFill}>
          <Svg
            width="100%"
            height={39}
            viewBox="0 0 360 39"
            preserveAspectRatio="none"
          >
            <Path
              d="M-4 0Q75 39 180 -6Q285 39 364 0"
              fill="none"
              stroke={isDark ? '#D7BD87' : '#536953'}
              strokeWidth={1.25}
            />
          </Svg>
          {[0, 1].map((i) => (
            <Animated.View
              key={i}
              style={[
                StyleSheet.absoluteFill,
                {
                  opacity: phase.interpolate({
                    inputRange: [0, 0.15, 0.3, 0.45, 0.6, 0.75, 0.9, 1],
                    outputRange: i
                      ? [1, 0.42, 1, 0.42, 1, 0.42, 1, 1]
                      : [1, 1, 0.45, 1, 0.45, 1, 0.45, 1],
                  }),
                },
              ]}
            >
              <Svg
                width="100%"
                height={39}
                viewBox="0 0 360 39"
                preserveAspectRatio="none"
              >
                {Array.from({ length: 5 }, (_, j) => {
                  const k = i + 2 * j,
                    x = 18 + k * 36,
                    t = (Math.min(x, 360 - x) + 4) / 184,
                    y = 78 * t - 84 * t * t;
                  const color = ['#db4341', '#e6a031', '#2d956c'][k % 3];
                  return (
                    <React.Fragment key={j}>
                      <Path
                        d={`M${x} ${y}v5`}
                        stroke={isDark ? '#f7d99c' : '#445b43'}
                        strokeWidth={3}
                      />
                      <Circle
                        cx={x}
                        cy={y + 9}
                        r={9}
                        fill={color}
                        opacity={0.18}
                      />
                      <Ellipse
                        cx={x}
                        cy={y + 9}
                        rx={3.4}
                        ry={5.4}
                        fill={color}
                      />
                      <Circle cx={x - 1} cy={y + 8} r={1.25} fill="#fff3ce" />
                    </React.Fragment>
                  );
                })}
              </Svg>
            </Animated.View>
          ))}
        </View>
      )}
    </View>
  );
}
