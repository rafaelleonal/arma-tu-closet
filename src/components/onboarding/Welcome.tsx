import React from 'react';
import { Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MotionIn } from '../Feedback';
import { Dots } from '../Dots';
import { Tenue } from '../Tenue';
import { Button, useUI } from '../ui';
import { useCopy } from '../../i18n';
import { useTryOnRoute } from '../../hooks/useAccount';

/** Tenue says hello before anything is asked. */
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
        <View
          style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}
        >
          <MotionIn trigger="welcome">
            <View style={{ alignItems: 'center' }}>
              <Tenue mood="happy" size={180} />
              <Text
                accessibilityRole="header"
                style={{
                  fontSize: 40,
                  lineHeight: 44,
                  fontWeight: '600',
                  letterSpacing: -1.5,
                  color: palette.ink,
                  marginTop: 28,
                  textAlign: 'center',
                }}
              >
                {t.onboarding.welcomeTitle}
              </Text>
              <Text
                style={[
                  s.subtitle,
                  {
                    fontSize: 17,
                    lineHeight: 25,
                    marginTop: 14,
                    textAlign: 'center',
                  },
                ]}
              >
                {t.onboarding.welcome}
              </Text>
              <Text
                style={{
                  color: palette.rust,
                  fontSize: 15,
                  fontWeight: '600',
                  marginTop: 10,
                  textAlign: 'center',
                }}
              >
                {t.onboarding.welcomeSoon}
              </Text>
            </View>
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
            { fontSize: 12, textAlign: 'center', marginTop: 14 },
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
