import React, { useEffect, useState } from 'react';
import * as SplashScreen from 'expo-splash-screen';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import type { Tab } from './src/components/AppChrome';
import { FeedbackProvider } from './src/components/Feedback';
import { AnalyticsChoice } from './src/components/AnalyticsChoice';
import { useAutosave } from './src/hooks/useAutosave';
import { useLocalData, type UpdateData } from './src/hooks/useLocalData';
import { useRecommendations } from './src/hooks/useRecommendations';
import { HomeShell } from './src/screens/HomeShell';
import { LoadingScreen, OnboardingScreen } from './src/screens/StartScreens';
import { sweepSessionPhotos } from './src/storage/sessionPhotos';
import { ThemeProvider } from './src/theme/ThemeProvider';
import { I18nProvider, useI18n } from './src/i18n';
import { useWeather } from './src/weather/useWeather';
import { useLocalDay } from './src/hooks/useLocalDay';
import { useChristmasIcon } from './src/hooks/useChristmasIcon';
import { christmasActive } from './src/theme/christmas';

// The native splash shows the ghost until the saved closet is read, so the app opens on its
// content instead of passing through the loading screen.
void SplashScreen.preventAutoHideAsync().catch(() => {});
/** A read that never settles must not keep the splash up: the loading screen takes over. */
const SPLASH_LIMIT_MS = 4000;

export default function App() {
  const local = useLocalData();
  const { data } = local;
  const today = useLocalDay();
  const christmas =
    !!data && christmasActive(today, data.appearance.christmasEnabled);
  const iconFailed = useChristmasIcon(
    data?.appearance.christmasIcon && christmas,
  );
  return (
    <SafeAreaProvider>
      <I18nProvider language={data?.appearance.language}>
        <ThemeProvider
          themeId={data?.appearance.themeId ?? 'mist'}
          christmas={christmas}
          iconFailed={iconFailed}
        >
          <FeedbackProvider enabled={data?.appearance.hapticsEnabled !== false}>
            <Main local={local} today={today} />
            {local.hydrated && local.data ? <AnalyticsChoice /> : null}
          </FeedbackProvider>
        </ThemeProvider>
      </I18nProvider>
    </SafeAreaProvider>
  );
}

/** Chooses between loading, onboarding and the tabs; the data hooks live here so they survive that switch. */
function Main({
  local,
  today,
}: {
  local: ReturnType<typeof useLocalData>;
  today: string;
}) {
  const { data, setData, hydrated, loadError, retry } = local;
  const autosave = useAutosave(data, hydrated, setData);
  const { language } = useI18n();
  const [personalizing, setPersonalizing] = useState(false);
  const [tab, setTab] = useState<Tab>('today');
  const weather = useWeather(
    data,
    setData,
    tab === 'today' && !personalizing,
    language,
  );
  const recs = useRecommendations(data, weather, today);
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
