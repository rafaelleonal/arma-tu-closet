import React, { useEffect, useState } from 'react';
import { Animated, StyleSheet, View, useWindowDimensions } from 'react-native';
import Svg from 'react-native-svg';
import { ACTIVITY_LOOK, type ActivityId } from '../../domain';
import { useThemePalette, type ThemeId } from '../../theme/ThemeProvider';
import { activityScenes } from '../activities/ActivityGrid';
import { Tenue, type TenueMood } from '../Tenue';
import { TenueWardrobe } from '../TenueWardrobe';
import { SceneLayers } from '../TenueScene';
import { ClosetBox } from './ClosetBox';
import { Shadow, Glints, Swatches } from './SceneDetails';
import { useArrival, useFloat } from './motion';
import { ChristmasLights } from '../christmas/ChristmasLights';

type Props = {
  size: number;
  step: number;
  welcome: boolean;
  offset: number;
  name: string;
  activity?: ActivityId;
  colors: string[];
  avoid: boolean;
  edit: boolean;
  previousTheme?: ThemeId;
  wash: Animated.AnimatedInterpolation<number>;
};

function useExpression(
  step: number,
  name: string,
  welcome: boolean,
): TenueMood {
  const [settled, setSettled] = useState(name);
  useEffect(() => {
    if (step !== 0 || settled === name) return;
    const timer = setTimeout(() => setSettled(name), 480);
    return () => clearTimeout(timer);
  }, [step, name, settled]);
  if (welcome) return 'happy';
  if (step === 0) {
    if (!name.trim()) return 'neutral';
    return settled === name ? 'happy' : 'reading';
  }
  return step === 1 ? 'wink' : 'happy';
}

/** A single body stays in place while just the outfit and surrounding objects change. */
export function StoryStage({
  size,
  step,
  welcome,
  offset,
  name,
  activity,
  colors,
  avoid,
  edit,
  previousTheme,
  wash,
}: Props) {
  const getTheme = useThemePalette();
  const window = useWindowDimensions();
  const lift = useFloat();
  const [fromWelcome] = useState(welcome);
  const enter = useArrival(welcome ? 'welcome' : 'steps', 460);
  const mood = useExpression(step, name, welcome);
  const outfit = step >= 2 ? activity : undefined;
  const dressed = step >= 1;
  const ghost = size * 0.88;
  const scale = 1.16;
  return (
    <View
      pointerEvents="none"
      aria-hidden
      style={[styles.center, { height: size + 22 }]}
    >
      <Animated.View
        style={[
          styles.center,
          {
            // Scaled up on the welcome: wider than the screen, mobile browsers zoom the page out.
            width: Math.min(size * 2, window.width / scale),
            height: size,
            transform: [
              {
                translateY: welcome
                  ? offset
                  : enter.interpolate({
                      inputRange: [0, 1],
                      outputRange: [fromWelcome ? offset : 0, 0],
                    }),
              },
              {
                scale: welcome
                  ? scale
                  : enter.interpolate({
                      inputRange: [0, 1],
                      outputRange: [fromWelcome ? scale : 1, 1],
                    }),
              },
            ],
          },
        ]}
      >
        <Shadow size={size} lift={lift} />
        {welcome && <Glints size={size} />}
        {welcome && <ChristmasLights height={size} />}
        <Animated.View
          style={{ transform: [{ translateY: Animated.multiply(lift, -7) }] }}
        >
          <Tenue size={ghost} wardrobe mood={mood} festive={welcome} />
          {step === 1 && previousTheme && (
            <Animated.View style={[StyleSheet.absoluteFill, { opacity: wash }]}>
              <Tenue
                size={ghost}
                wardrobe
                mood={mood}
                colors={getTheme(previousTheme)}
              />
            </Animated.View>
          )}
          {dressed && <Costume size={ghost} activity={outfit} />}
        </Animated.View>
        {step === 3 && <Swatches colors={colors} avoid={avoid} size={size} />}
        {step === 4 && !edit && <ClosetBox size={size} />}
      </Animated.View>
    </View>
  );
}

function Costume({ activity, size }: { activity?: ActivityId; size: number }) {
  const kind = activity ? ACTIVITY_LOOK[activity] : 'shirt';
  const scene = activity ? activityScenes[activity] : undefined;
  const appear = useArrival(activity ?? 'shirt', 290);
  return (
    <Animated.View
      style={[
        StyleSheet.absoluteFill,
        {
          opacity: appear,
          transform: [
            {
              translateY: appear.interpolate({
                inputRange: [0, 0.8, 1],
                outputRange: [14, -1, 0],
              }),
            },
          ],
        },
      ]}
    >
      <Svg width={size} height={size} viewBox="112 250 800 800">
        <SceneLayers scene={scene}>
          {kind && <TenueWardrobe kind={kind} />}
        </SceneLayers>
      </Svg>
    </Animated.View>
  );
}
const styles = StyleSheet.create({
  center: { alignItems: 'center', justifyContent: 'center' },
});
