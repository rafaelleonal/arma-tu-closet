import React from 'react';
import { ColorPicker, type ColorMode } from '../ColorPicker';
import { Question } from './OnboardingChrome';
import type { StepProps } from './types';
import { useCopy } from '../../i18n';

export type { ColorMode };

export function ColorsStep({
  data,
  onChange,
  mode,
  onMode,
}: StepProps & { mode: ColorMode; onMode: (mode: ColorMode) => void }) {
  const t = useCopy();
  return (
    <>
      <Question title={t.onboarding.colorsTitle} />
      <ColorPicker
        compact
        value={data.preferences}
        mode={mode}
        onMode={onMode}
        onChange={(colors) =>
          onChange({ preferences: { ...data.preferences, ...colors } })
        }
      />
    </>
  );
}
