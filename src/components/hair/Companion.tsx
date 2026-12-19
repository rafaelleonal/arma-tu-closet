import React from 'react';
import { Animated, Text, View } from 'react-native';
import { Tenue } from '../Tenue';
import { useUI } from '../ui';
import { useFloat } from '../onboarding/motion';

export function Companion({
  text,
  mood = 'look',
}: {
  text: string;
  mood?: 'look' | 'reading' | 'happy';
}) {
  const { palette: p } = useUI();
  const float = useFloat();
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
      <Animated.View
        style={{
          transform: [
            {
              translateY: float.interpolate({
                inputRange: [0, 1],
                outputRange: [3, -3],
              }),
            },
          ],
        }}
      >
        <Tenue size={54} mood={mood} festive={false} />
      </Animated.View>
      <View
        style={{
          flex: 1,
          backgroundColor: p.wash,
          borderColor: p.line,
          borderWidth: 1,
          borderRadius: 20,
          borderBottomLeftRadius: 4,
          padding: 14,
        }}
      >
        <Text style={{ color: p.ink, fontSize: 15, lineHeight: 21 }}>
          {text}
        </Text>
      </View>
    </View>
  );
}
