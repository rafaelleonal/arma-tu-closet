import React from 'react';
import { TextInput, View } from 'react-native';
import { MAX_LOOK_LENGTH } from '../../domain';
import { useCopy } from '../../i18n';
import { Chip, FieldLabel, useUI } from '../ui';

/** The look in the person's words, with a few examples that fill the field. */
export function LookField({
  value,
  onChange,
  onSubmit,
  editable,
}: {
  value: string;
  onChange: (value: string) => void;
  onSubmit: () => void;
  editable: boolean;
}) {
  const { palette, s } = useUI();
  const t = useCopy();
  const copy = t.stylist;
  return (
    <>
      <FieldLabel>{copy.lookLabel}</FieldLabel>
      <TextInput
        accessibilityLabel={copy.lookLabel}
        value={value}
        onChangeText={onChange}
        onSubmitEditing={onSubmit}
        editable={editable}
        maxLength={MAX_LOOK_LENGTH}
        placeholder={copy.lookPlaceholder}
        placeholderTextColor={palette.muted}
        returnKeyType="send"
        autoCapitalize="none"
        autoCorrect={false}
        style={s.input}
      />
      <View style={[s.wrap, { marginTop: 12 }]}>
        {copy.examples.map((example) => (
          <Chip
            key={example}
            label={example}
            selected={value.trim() === example}
            onPress={() => {
              if (editable) onChange(example);
            }}
          />
        ))}
      </View>
    </>
  );
}
