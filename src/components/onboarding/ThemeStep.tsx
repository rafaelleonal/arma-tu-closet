import React from 'react';
import { ThemeRow } from '../AppearanceSettings';
import { Question } from './OnboardingChrome';
import type { StepProps } from './types';
import { useCopy } from '../../i18n';

export function ThemeStep({ data, onChange }: StepProps) {
  const copy = useCopy().onboarding;
  return (
    <>
      <Question
        title={copy.themeTitle}
        hint={copy.themeSay(data.profile.name.trim())}
      />
      <ThemeRow
        bleed={24}
        value={data.appearance}
        onChange={(appearance) => onChange({ appearance })}
      />
    </>
  );
}
