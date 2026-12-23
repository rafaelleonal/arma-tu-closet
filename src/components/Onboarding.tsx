import React, { useRef, useState } from 'react';
import {
  Animated,
  StyleSheet,
  View,
  useWindowDimensions,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  type ScrollViewInstance,
} from 'react-native';
import { hasInk } from '../../modules/theme-ink/index';
import { SafeAreaView } from 'react-native-safe-area-context';
import type { LocalData, OnboardingStep } from '../storage/schema';
import { MotionIn, useFeedback } from './Feedback';
import { useUI } from './ui';
import { ColorsStep, type ColorMode } from './onboarding/ColorsStep';
import {
  LAST_STEP,
  StepFooter,
  StepHeader,
} from './onboarding/OnboardingChrome';
import { ActivityStep } from './onboarding/ActivityStep';
import { NameStep } from './onboarding/NameStep';
import { StartStep } from './onboarding/StartStep';
import { ThemeStep } from './onboarding/ThemeStep';
import type { OnboardingEntry, PersonalizationPatch } from './onboarding/types';
import { toggleActivity, type ActivityId } from '../domain';
import { useThemePalette, type ThemeId } from '../theme/ThemeProvider';
import { StoryStage } from './onboarding/StoryStage';
import { useArrival } from './onboarding/motion';
import { Welcome } from './onboarding/Welcome';

export type { OnboardingEntry, PersonalizationPatch };

export interface OnboardingProps {
  data: LocalData;
  mode: 'initial' | 'edit';
  onChange: (patch: PersonalizationPatch) => void;
  onFinish: (entry: OnboardingEntry) => void;
  onClose?: () => void;
  /** Offered on the welcome when this build has the fitting room. */
  onTryOn?: () => void;
}

function useOnboardingPosition(data: LocalData, edit: boolean) {
  const savedStep = data.onboarding?.step ?? 0;
  const [step, setStep] = useState(edit ? 0 : savedStep);
  const [welcome, setWelcome] = useState(!edit && savedStep === 0);
  return { step, setStep, welcome, setWelcome };
}

function useRoutinePreview(
  data: LocalData,
  onChange: OnboardingProps['onChange'],
) {
  const activities = data.lifestyle?.activities ?? [];
  // The document keeps catalog order. The most recent tap is only for this preview.
  const [recent, setRecent] = useState<ActivityId[]>(activities);
  function toggle(id: ActivityId) {
    const next = toggleActivity(activities, id);
    setRecent((current) =>
      next.includes(id)
        ? [...current, id]
        : current.filter((value) => value !== id),
    );
    onChange({ lifestyle: { activities: next } });
  }

  return { activities, activity: recent[recent.length - 1], toggle };
}

/**
 * Tenue guides five optional steps: the person and the app first, the closet last. The current
 * step is saved so a first run can resume where it stopped.
 */
export function Onboarding({
  data,
  mode,
  onChange,
  onFinish,
  onClose,
  onTryOn,
}: OnboardingProps) {
  const getTheme = useThemePalette();
  const { palette } = useUI();
  const feedback = useFeedback();
  const edit = mode === 'edit';
  const { step, setStep, welcome, setWelcome } = useOnboardingPosition(
    data,
    edit,
  );
  const [colorMode, setColorMode] = useState<ColorMode>('favorite');
  const scroll = useRef<ScrollViewInstance>(null);
  const window = useWindowDimensions();
  // Leave space for the text field and controls as the keyboard opens.
  const [room, setRoom] = useState(window.height);
  const size = Math.max(
    0,
    Math.min(
      222,
      window.width * 0.54,
      room * 0.26,
      Math.max(105, room - 460),
      (room - 280) * 0.65,
    ),
  );
  const offset = Math.min(120, Math.max(0, (room - 560) * 0.38));
  const { activities, activity, toggle } = useRoutinePreview(data, onChange);
  const [previousTheme, setPreviousTheme] = useState<ThemeId>();
  const themeFade = useArrival(data.appearance.themeId, 340);
  const wash = themeFade.interpolate({
    inputRange: [0, 1],
    outputRange: [1, 0],
  });
  function go(next: number) {
    const safe = Math.max(0, Math.min(LAST_STEP, next)) as OnboardingStep;
    if (safe !== step) feedback.selection();
    setStep(safe);
    onChange({ onboarding: { step: safe } });
    scroll.current?.scrollTo({ y: 0, animated: false });
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: palette.paper }}>
      {previousTheme && step === 1 && (
        <Animated.View
          pointerEvents="none"
          style={[
            StyleSheet.absoluteFill,
            { backgroundColor: getTheme(previousTheme).paper, opacity: wash },
          ]}
        />
      )}
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={{ flex: 1 }}
      >
        <View
          style={styles.container}
          onLayout={(e) => setRoom(e.nativeEvent.layout.height)}
        >
          {welcome ? (
            <View style={{ height: 56 }} />
          ) : (
            <StepHeader step={step} onGo={go} onClose={onClose} />
          )}
          {size > 0 && (welcome || step !== LAST_STEP || edit) && (
            <StoryStage
              size={size}
              welcome={welcome}
              step={step}
              edit={edit}
              offset={offset}
              name={data.profile.name}
              activity={activity}
              previousTheme={previousTheme}
              wash={wash}
              colors={
                colorMode === 'favorite'
                  ? data.preferences.preferredColors
                  : data.preferences.excludedColors
              }
              avoid={colorMode === 'avoid'}
            />
          )}
          <ScrollView
            ref={scroll}
            keyboardShouldPersistTaps="handled"
            keyboardDismissMode="on-drag"
            contentContainerStyle={[
              styles.content,
              { paddingTop: welcome ? offset + 20 : 8 },
            ]}
          >
            {welcome ? (
              <Welcome
                onStart={() => {
                  feedback.selection();
                  scroll.current?.scrollTo({ y: 0, animated: false });
                  setWelcome(false);
                }}
                onTryOn={onTryOn}
              />
            ) : (
              <MotionIn trigger={step}>
                <CurrentStep
                  step={step}
                  data={data}
                  edit={edit}
                  onFinish={onFinish}
                  onChange={(patch) => {
                    if (!hasInk && patch.appearance)
                      setPreviousTheme(data.appearance.themeId);
                    onChange(patch);
                  }}
                  onNext={() => go(1)}
                  activities={activities}
                  onToggle={toggle}
                  colorMode={colorMode}
                  onMode={setColorMode}
                />
              </MotionIn>
            )}
          </ScrollView>
          {!welcome && step < LAST_STEP && (
            <StepFooter
              step={step}
              onGo={go}
              hasActivities={activities.length > 0}
            />
          )}
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

function CurrentStep({
  step,
  data,
  edit,
  onChange,
  onFinish,
  onNext,
  activities,
  onToggle,
  colorMode,
  onMode,
}: Pick<OnboardingProps, 'data' | 'onChange' | 'onFinish'> & {
  step: OnboardingStep;
  edit: boolean;
  onNext: () => void;
  activities: ActivityId[];
  onToggle: (activity: ActivityId) => void;
  colorMode: ColorMode;
  onMode: (mode: ColorMode) => void;
}) {
  switch (step) {
    case 0:
      return <NameStep data={data} onChange={onChange} onNext={onNext} />;
    case 1:
      return <ThemeStep data={data} onChange={onChange} />;
    case 2:
      return <ActivityStep selected={activities} onToggle={onToggle} />;
    case 3:
      return (
        <ColorsStep
          data={data}
          onChange={onChange}
          mode={colorMode}
          onMode={onMode}
        />
      );
    case 4:
      return (
        <StartStep
          name={data.profile.name.trim()}
          edit={edit}
          onFinish={onFinish}
        />
      );
  }
}

const styles = StyleSheet.create({
  container: { width: '100%', maxWidth: 540, alignSelf: 'center', flex: 1 },
  content: { flexGrow: 1, paddingHorizontal: 24, paddingBottom: 18 },
});
