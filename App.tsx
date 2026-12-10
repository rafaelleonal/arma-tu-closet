import React, { useEffect, useState } from 'react';
import * as SplashScreen from 'expo-splash-screen';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import type { Tab } from './src/components/AppChrome';
import { FeedbackProvider } from './src/components/Feedback';
import { useAutosave } from './src/hooks/useAutosave';
import { useLocalData, type UpdateData } from './src/hooks/useLocalData';
import { useRecommendations } from './src/hooks/useRecommendations';
import { HomeShell } from './src/screens/HomeShell';
import { LoadingScreen, OnboardingScreen } from './src/screens/StartScreens';
import { sweepSessionPhotos } from './src/storage/sessionPhotos';
import { ThemeProvider } from './src/theme/ThemeProvider';
import { I18nProvider } from './src/i18n';
import { useWeather } from './src/weather/useWeather';

// The native splash shows the ghost until the saved closet is read, so the app opens on its
// content instead of passing through the loading screen.
void SplashScreen.preventAutoHideAsync().catch(() => {});
/** A read that never settles must not keep the splash up: the loading screen takes over. */
const SPLASH_LIMIT_MS = 4000;

export default function App() {
  const local = useLocalData();
  const { data } = local;
  return (
    <SafeAreaProvider>
      <I18nProvider language={data?.appearance.language}>
        <ThemeProvider themeId={data?.appearance.themeId ?? 'linen'}>
          <FeedbackProvider enabled={data?.appearance.hapticsEnabled !== false}>
            <Main local={local} />
          </FeedbackProvider>
        </ThemeProvider>
      </I18nProvider>
    </SafeAreaProvider>
  );
}

/** Chooses between loading, onboarding and the tabs; the data hooks live here so they survive that switch. */
function Main({ local }: { local: ReturnType<typeof useLocalData> }) {
  const { data, setData, hydrated, loadError, retry } = local;
  const autosave = useAutosave(data, hydrated, setData);
  const weather = useWeather(data, setData);
  const recs = useRecommendations(data, weather);
  const [personalizing, setPersonalizing] = useState(false);
  const [tab, setTab] = useState<Tab>('today');
  // A fitting-room session closed by force leaves its photos behind; no session is open yet.
  useEffect(() => void sweepSessionPhotos(), []);
  const ready = (hydrated && !!data) || loadError;
  useEffect(() => {
    if (ready) void SplashScreen.hideAsync().catch(() => {});
  }, [ready]);
  useEffect(() => {
    const timer = setTimeout(
      () => void SplashScreen.hideAsync().catch(() => {}),
      SPLASH_LIMIT_MS,
    );
    return () => clearTimeout(timer);
  }, []);
  if (!hydrated || !data)
    return <LoadingScreen error={loadError} onRetry={retry} />;
  const update: UpdateData = (fn) =>
    setData((current) => (current ? fn(current) : current));
  if (!data.onboarded || personalizing)
    return (
      <OnboardingScreen
        data={data}
        update={update}
        autosave={autosave}
        context={recs.context}
        onClose={() => setPersonalizing(false)}
        onFinish={(entry) => {
          setPersonalizing(false);
          setTab(
            entry === 'own' ? 'closet' : entry === 'keep' ? 'style' : 'today',
          );
        }}
      />
    );
  return (
    <HomeShell
      data={data}
      update={update}
      autosave={autosave}
      weather={weather}
      recs={recs}
      tab={tab}
      onTab={setTab}
      onPersonalize={() => {
        update((current) => ({ ...current, onboarding: { step: 0 } }));
        setPersonalizing(true);
      }}
    />
  );
}
