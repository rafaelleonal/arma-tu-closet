import React from 'react';
import { Text } from 'react-native';
import { ThemeRow } from '../AppearanceSettings';
import { useUI } from '../ui';
import { Guide } from './Guide';
import type { StepProps } from './types';
import { useCopy } from '../../i18n';

/** The same theme cards as Ajustes. Choosing one repaints the onboarding at once. */
export function ThemeStep({ data, onChange }: StepProps) {
  const { s } = useUI();
  const copy = useCopy().onboarding;
  return (
    <>
      <Guide
        kind="shirt"
        mood="wink"
        say={copy.themeSay(data.profile.name.trim())}
        title={copy.themeTitle}
      />
      <ThemeRow
        bleed={24}
        value={data.appearance}
        onChange={(appearance) => onChange({ appearance })}
      />
      <Text style={[s.subtitle, { fontSize: 13, marginTop: 14 }]}>
        {copy.themeHint}
      </Text>
    </>
  );
}
