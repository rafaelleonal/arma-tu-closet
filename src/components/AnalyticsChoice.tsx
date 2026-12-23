import React, { useEffect, useSyncExternalStore } from 'react';
import { AppState, Text, View } from 'react-native';
import { capture, consent } from '../analytics';
import { useCopy } from '../i18n';
import { ExpandRow, Note } from './settings/rows';
import { Sheet } from './Sheet';
import { Button, useUI } from './ui';

export const useConsent = () =>
  useSyncExternalStore(consent.subscribe, consent.get, consent.get);

export function AnalyticsChoice() {
  const { choice } = useConsent();
  const { s } = useUI();
  const t = useCopy().analytics;
  useEffect(() => {
    void consent.load();
  }, []);
  useEffect(() => {
    if (choice !== 'on') return;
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
  }, [choice]);
  const body = <Text style={s.subtitle}>{t.body}</Text>;
  const decline = () => void consent.choose(false);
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

/** The same choice in Ajustes, with what is sent in view before turning it on. */
export function AnalyticsSetting() {
  const { choice, busy, error } = useConsent();
  const t = useCopy().analytics;
  if (choice === 'unavailable' || choice === 'loading') return null;
  const on = choice === 'on';
  return (
    <ExpandRow title={t.title} value={on ? t.on : t.off}>
      {() => (
        <>
          <Note>{t.body}</Note>
          {!!error && <Note>{t.error}</Note>}
          <View style={{ alignItems: 'flex-start' }}>
            <Button
              small
              secondary
              disabled={busy}
              label={error ? t.retry : on ? t.disable : t.enable}
              onPress={() => void consent.choose(!error && !on)}
            />
          </View>
        </>
      )}
    </ExpandRow>
  );
}
