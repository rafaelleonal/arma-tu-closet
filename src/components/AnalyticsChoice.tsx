import React, { useEffect, useSyncExternalStore } from 'react';
import { AppState, Text, View } from 'react-native';
import { capture, consent } from '../analytics';
import { useCopy } from '../i18n';
import { Sheet } from './Sheet';
import { Button, useUI } from './ui';

export const useConsent = () =>
  useSyncExternalStore(consent.subscribe, consent.get, consent.get);

export function AnalyticsChoice({ settings = false }: { settings?: boolean }) {
  const { choice, busy, error } = useConsent();
  const { palette, s } = useUI();
  const t = useCopy().analytics;
  useEffect(() => {
    if (!settings) void consent.load();
  }, [settings]);
  useEffect(() => {
    if (settings || choice !== 'on') return;
    capture({ event: 'app_opened' });
    let background = AppState.currentState === 'background';
    const sub = AppState.addEventListener('change', (state) => {
      if (state === 'background') background = true;
      if (state === 'active' && background) {
        background = false;
        capture({ event: 'app_opened' });
      }
    });
    return () => sub.remove();
  }, [choice, settings]);
  if (choice === 'unavailable' || choice === 'loading') return null;
  const body = <Text style={s.subtitle}>{t.body}</Text>;
  const decline = () => void consent.choose(false);
  if (settings)
    return (
      <View style={[s.panel, { marginTop: 24, gap: 10 }]}>
        <Text style={[s.label, { color: palette.ink }]}>{t.title}</Text>
        {body}
        {error ? (
          <Text accessibilityRole="alert" style={s.subtitle}>
            {t.error}
          </Text>
        ) : null}
        <Button
          small
          secondary
          disabled={busy}
          label={error ? t.retry : choice === 'on' ? t.disable : t.enable}
          onPress={() => void consent.choose(!error && choice !== 'on')}
        />
      </View>
    );
  if (choice !== 'ask') return null;
  return (
    <Sheet title={t.title} onClose={decline}>
      <View style={{ gap: 14 }}>
        {body}
        <Text style={s.subtitle}>{t.change}</Text>
        <Button
          secondary
          label={t.enable}
          onPress={() => void consent.choose(true)}
        />
        <Button secondary label={t.decline} onPress={decline} />
      </View>
    </Sheet>
  );
}
