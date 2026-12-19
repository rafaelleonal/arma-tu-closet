import React, { useEffect, useState } from 'react';
import { Animated, Pressable, Text, View } from 'react-native';
import { useCopy } from '../../i18n';
import { firstGreeting } from '../../storage/christmasGreeting';
import { useTheme } from '../../theme/ThemeProvider';
import { Tenue } from '../Tenue';
import { ChristmasLights, useChristmasMotion } from './ChristmasLights';

export function Greeting({ day, date }: { day?: string; date?: string }) {
  const { palette } = useTheme();
  const t = useCopy().christmas;
  const [replay, setReplay] = useState(0);
  const [auto, setAuto] = useState(false);
  useEffect(() => {
    if (!day) return;
    let visible = true;
    void firstGreeting(day).then((first) => {
      if (visible) setAuto(first);
    });
    return () => {
      visible = false;
    };
  }, [day]);
  const play = auto || replay > 0;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={[date, t.hello, t.replay].filter(Boolean).join('. ')}
      onPress={() => setReplay((n) => n + 1)}
      style={{
        backgroundColor: palette.art,
        borderRadius: 20,
        overflow: 'hidden',
        marginBottom: 12,
      }}
    >
      <View
        key={replay}
        style={{
          minHeight: 105,
          alignItems: 'center',
          paddingTop: 30,
          paddingBottom: 6,
          flexDirection: 'row',
          paddingHorizontal: 16,
          gap: 12,
        }}
      >
        <ChristmasLights height={106} play={play} />
        <BouncingGhost play={play} />
        <View style={{ flex: 1 }}>
          <Text
            style={{
              color: palette.ink,
              fontSize: 19,
              fontWeight: '600',
              letterSpacing: -0.6,
            }}
          >
            {t.hello}
          </Text>
          <Text style={{ color: palette.muted, fontSize: 12, marginTop: 3 }}>
            {date || t.replay}
          </Text>
        </View>
        <Text aria-hidden style={{ fontSize: 21, color: palette.ink }}>
          ↻
        </Text>
      </View>
    </Pressable>
  );
}

function BouncingGhost({ play }: { play: boolean }) {
  const p = useChristmasMotion(play);
  const inputRange = [0, 0.04, 0.1, 0.16, 0.23, 1];
  return (
    <Animated.View
      style={{
        transform: [
          {
            translateY: p.interpolate({
              inputRange,
              outputRange: [0, 3, -10, 2, 0, 0],
            }),
          },
          {
            rotate: p.interpolate({
              inputRange,
              outputRange: ['0deg', '5deg', '-8deg', '4deg', '0deg', '0deg'],
            }),
          },
        ],
      }}
    >
      <Tenue size={70} mood="happy" />
    </Animated.View>
  );
}
