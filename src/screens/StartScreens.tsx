import React, { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import type { Context } from '../domain';
import type { LocalData } from '../storage/local';
import type { Autosave } from '../hooks/useAutosave';
import type { UpdateData } from '../hooks/useLocalData';
import { SaveErrorBanner } from '../components/AppChrome';
import { TenuePending } from '../components/TenuePending';
import { AppLogo } from '../components/AppLogo';
import { Onboarding, type OnboardingEntry } from '../components/Onboarding';
import { Button, useUI } from '../components/ui';
import { useTryOnAvailable } from '../hooks/useTryOn';
import { useCopy } from '../i18n';
import { withDemo } from './actions';
import { TryOnFlow } from './TryOnFlow';

export function LoadingScreen({
  error,
  onRetry,
}: {
  error: boolean;
  onRetry: () => void;
}) {
  const { palette, s } = useUI();
  const t = useCopy();
  return (
    <SafeAreaView style={[styles.loading, { backgroundColor: palette.paper }]}>
      {error ? (
        <>
          <AppLogo />
          <Text
            accessibilityRole="alert"
            style={[s.subtitle, { textAlign: 'center', marginVertical: 24 }]}
          >
            {t.storage.loadFailed}
          </Text>
          <Button label={t.common.retry} onPress={onRetry} />
        </>
      ) : (
        <TenuePending scene="boxes" label={t.storage.opening} />
      )}
    </SafeAreaView>
  );
}

/** First run and later edits. Choosing the example closet only applies on the first run. */
export function OnboardingScreen({
  data,
  update,
  autosave,
  context,
  onClose,
  onFinish,
}: {
  data: LocalData;
  update: UpdateData;
  autosave: Autosave;
  context: Context;
  onClose: () => void;
  onFinish: (entry: OnboardingEntry) => void;
}) {
  const { palette } = useUI();
  const t = useCopy();
  const tryOnAvailable = useTryOnAvailable();
  const [tryOn, setTryOn] = useState(false);
  return (
    <View style={{ flex: 1, backgroundColor: palette.paper }}>
      <SaveErrorBanner
        message={autosave.saveError}
        onRetry={autosave.retrySave}
      />
      <Onboarding
        data={data}
        mode={data.onboarded ? 'edit' : 'initial'}
        onChange={(patch) => update((current) => ({ ...current, ...patch }))}
        onClose={data.onboarded ? onClose : undefined}
        onTryOn={tryOnAvailable ? () => setTryOn(true) : undefined}
        onFinish={(entry) => {
          update((current) => {
            const next: LocalData = {
              ...current,
              onboarded: true,
              onboarding: { step: 0 },
            };
            return current.onboarded || entry !== 'demo'
              ? next
              : withDemo(next, t.demoNames);
          });
          const name = data.profile.name.trim();
          autosave.noticeAfterSave(t.notices.allSet(name));
          onFinish(entry);
        }}
      />
      {/* Closing comes back to the welcome; the closet is read as it is, even when empty. */}
      {tryOn ? (
        <TryOnFlow
          items={data.items}
          context={context}
          onClose={() => setTryOn(false)}
        />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  loading: {
    flex: 1,
    justifyContent: 'center',
    padding: 36,
    alignItems: 'center',
  },
});
