import React from 'react';
import { Text, TextInput } from 'react-native';
import { useUI } from '../ui';
import { Guide } from './Guide';
import type { StepProps } from './types';
import { useCopy } from '../../i18n';

export function NameStep({ data, onChange }: StepProps) {
  const { s, palette } = useUI();
  const copy = useCopy().onboarding;
  return (
    <>
      <Guide mood="neutral" say={copy.nameSay} title={copy.nameTitle} />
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
        style={s.input}
      />
      <Text style={[s.subtitle, { fontSize: 13, marginTop: 12 }]}>
        {copy.nameHint}
      </Text>
    </>
  );
}
