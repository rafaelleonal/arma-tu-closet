import React from 'react';
import {
  Animated,
  Image,
  Pressable,
  Text,
  View,
  useWindowDimensions,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { seedWardrobe } from '../../domain';
import { Tenue } from '../Tenue';
import { WardrobeIcon } from '../WardrobeIcon';
import { useFloat } from './motion';
import { Button, useUI } from '../ui';
import { useCopy } from '../../i18n';
import { Question } from './OnboardingChrome';
import type { OnboardingEntry } from './types';

export function StartStep({
  name,
  edit,
  onFinish,
}: {
  name: string;
  edit: boolean;
  onFinish: (entry: OnboardingEntry) => void;
}) {
  const copy = useCopy().onboarding;
  if (edit)
    return (
      <>
        <Question title={copy.done} hint={copy.editSay} />
        <Button
          label={copy.done}
          onPress={() => onFinish('keep')}
          style={{ borderRadius: 28, minHeight: 56 }}
        />
      </>
    );
  return <ClosetChoice title={copy.startWith(name)} onFinish={onFinish} />;
}

function ClosetChoice({
  title,
  onFinish,
}: {
  title: string;
  onFinish: (entry: OnboardingEntry) => void;
}) {
  const c = useCopy().onboarding;
  const { palette: p } = useUI();
  const lift = useFloat();
  const { height, width } = useWindowDimensions();
  const safe = useSafeAreaInsets();
  const room = Math.max(310, height - safe.top - safe.bottom - 82);
  const size = Math.min(114, width * 0.29, room * 0.18);
  return (
    <View
      style={{ minHeight: room, paddingBottom: Math.min(70, room * 0.095) }}
    >
      <View
        style={{
          flex: 1,
          alignItems: 'center',
          justifyContent: 'center',
          gap: 24,
          paddingVertical: 20,
        }}
      >
        <Animated.View
          style={{ transform: [{ translateY: Animated.multiply(lift, -5) }] }}
        >
          <Tenue kind="sweater" mood="happy" size={size} />
        </Animated.View>
        <Text
          accessibilityRole="header"
          style={{
            textAlign: 'center',
            fontSize: width < 360 ? 26 : 32,
            fontWeight: '600',
            letterSpacing: -1.1,
            color: p.ink,
            maxWidth: 300,
          }}
        >
          {title}
        </Text>
      </View>
      <View style={{ gap: 12 }}>
        <Choice
          title={c.ownClothes}
          hint={c.ownClothesHint}
          onPress={() => onFinish('own')}
        />
        <Choice
          demo
          title={c.demoClothes}
          hint={c.demoClothesHint(seedWardrobe.length)}
          onPress={() => onFinish('demo')}
        />
      </View>
    </View>
  );
}

function Choice({
  title,
  hint,
  demo,
  onPress,
}: {
  title: string;
  hint: string;
  demo?: boolean;
  onPress: () => void;
}) {
  const { palette: p } = useUI();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={title}
      accessibilityHint={hint}
      onPress={onPress}
      style={({ pressed }) => ({
        flexDirection: 'row',
        gap: 12,
        alignItems: 'center',
        minHeight: 100,
        padding: 14,
        borderRadius: 21,
        backgroundColor: p.white,
        opacity: pressed ? 0.76 : 1,
      })}
    >
      <Image
        accessible={false}
        source={
          demo
            ? require('../../../assets/demo/camisa-mezclilla.png')
            : require('../../../assets/tenue-scenes/box.png')
        }
        resizeMode="contain"
        style={{ width: 54, height: 58 }}
      />
      <View style={{ flex: 1, gap: 4 }}>
        <Text
          style={{
            color: p.ink,
            fontSize: 18,
            letterSpacing: -0.45,
            fontWeight: '600',
          }}
        >
          {title}
        </Text>
        <Text style={{ color: p.muted, fontSize: 14, lineHeight: 19 }}>
          {hint}
        </Text>
      </View>
      <WardrobeIcon name="next" color={p.muted} size={16} />
    </Pressable>
  );
}
