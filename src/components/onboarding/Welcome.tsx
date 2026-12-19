import React from 'react';
import { StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { Button, useUI } from '../ui';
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
  const { width } = useWindowDimensions();
  const route = useTryOnRoute();
  return (
    <View style={{ flexGrow: 1 }}>
      <Text
        accessibilityRole="header"
        style={[
          styles.title,
          width < 360 && { fontSize: 32, lineHeight: 36 },
          { color: palette.ink },
        ]}
      >
        {t.onboarding.welcomeTitle}
      </Text>
      <Text style={[s.subtitle, styles.intro]}>{t.onboarding.welcome}</Text>
      <View style={styles.actions}>
        <Button
          label={t.onboarding.welcomeStart}
          onPress={onStart}
          style={styles.button}
        />
        {onTryOn && (
          <Button
            secondary
            label={t.tryOn.welcomeAction}
            onPress={onTryOn}
            style={styles.button}
          />
        )}
        <Text style={[s.subtitle, styles.privacy]}>
          {route?.sends
            ? t.onboarding.welcomePrivacyTryOn
            : t.onboarding.welcomePrivacy}
        </Text>
      </View>
    </View>
  );
}
const styles = StyleSheet.create({
  title: {
    fontSize: 38,
    lineHeight: 42,
    fontWeight: '600',
    letterSpacing: -1.5,
    textAlign: 'center',
  },
  intro: {
    alignSelf: 'center',
    maxWidth: 340,
    fontSize: 17,
    lineHeight: 25,
    marginTop: 14,
    textAlign: 'center',
  },
  actions: { marginTop: 'auto', paddingTop: 18, gap: 10 },
  button: { minHeight: 54, borderRadius: 28 },
  privacy: { fontSize: 12, lineHeight: 18, textAlign: 'center', marginTop: 4 },
});
