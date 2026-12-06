import React from 'react';
import { Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MotionIn } from '../Feedback';
import { Dots } from '../Dots';
import { Button, useUI } from '../ui';
import { Crew } from './Crew';
import { OnboardingLogo } from './OnboardingChrome';
import { useCopy } from '../../i18n';
import { useTryOnRoute } from '../../hooks/useAccount';

export function Welcome({
  onStart,
  onTryOn,
}: {
  onStart: () => void;
  onTryOn?: () => void;
}) {
  const { s, palette } = useUI();
  const t = useCopy();
  const route = useTryOnRoute();
  return (
    <SafeAreaView
      edges={['top', 'bottom']}
      style={{ flex: 1, backgroundColor: palette.paper }}
    >
      <Dots />
      <View
        style={{
          flex: 1,
          width: '100%',
          maxWidth: 560,
          alignSelf: 'center',
          paddingHorizontal: 24,
          paddingTop: 10,
          paddingBottom: 18,
        }}
      >
        <OnboardingLogo />
        <View style={{ flex: 1, justifyContent: 'center' }}>
          <MotionIn trigger="welcome">
            <Crew />
            <Text
              accessibilityRole="header"
              style={{
                fontSize: 44,
                lineHeight: 48,
                fontWeight: '600',
                letterSpacing: -2,
                color: palette.ink,
                marginTop: 40,
              }}
            >
              {t.common.appName}
            </Text>
            <Text
              style={[
                s.subtitle,
                { fontSize: 16, lineHeight: 24, marginTop: 14 },
              ]}
            >
              {t.onboarding.welcome}
            </Text>
          </MotionIn>
        </View>
        <Button
          label={t.onboarding.welcomeStart}
          onPress={onStart}
          style={{ minHeight: 56, borderRadius: 28 }}
        />
        {onTryOn ? (
          <Button
            secondary
            label={t.tryOn.welcomeAction}
            onPress={onTryOn}
            style={{ minHeight: 56, borderRadius: 28, marginTop: 10 }}
          />
        ) : null}
        <Text
          style={[
            s.subtitle,
            { fontSize: 11, textAlign: 'center', marginTop: 14 },
          ]}
        >
          {/* With a route that sends photos, «your data stays on your phone» stops being true. */}
          {route?.sends
            ? t.onboarding.welcomePrivacyTryOn
            : t.onboarding.welcomePrivacy}
        </Text>
      </View>
    </SafeAreaView>
  );
}
