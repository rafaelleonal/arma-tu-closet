import React from 'react';
import { TextInput } from 'react-native';
import { useUI } from '../ui';
import { Question } from './OnboardingChrome';
import type { StepProps } from './types';
import { useCopy } from '../../i18n';

export function NameStep({
  data,
  onChange,
  onNext,
}: StepProps & { onNext: () => void }) {
  const { s, palette } = useUI();
  const copy = useCopy().onboarding;
  return (
    <>
      <Question title={copy.nameTitle} hint={copy.nameHint} />
      <TextInput
        accessibilityLabel={copy.nameLabel}
        placeholder={copy.namePlaceholder}
        placeholderTextColor={palette.muted}
        value={data.profile.name}
        onChangeText={(name) =>
          onChange({ profile: { ...data.profile, name } })
        }
        maxLength={40}
        autoComplete="given-name"
        returnKeyType="next"
        onSubmitEditing={onNext}
        style={[
          s.input,
          {
            fontSize: 19,
            textAlign: 'center',
            borderRadius: 20,
            minHeight: 62,
          },
        ]}
      />
    </>
  );
}
