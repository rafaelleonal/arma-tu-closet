import React, { useState } from 'react';
import { Pressable, Text, TextInput, View } from 'react-native';
import type { GarmentLabel } from '../../domain/garmentLabel';
import { FIT_NOTE_LIMITS } from '../../storage/fitNotes';
import { useUI } from '../ui';
import { useFitCopy } from './useFitCopy';
import { Action } from './FitPieces';

export function complete(label: GarmentLabel) {
  return !!(label.model.trim() && label.size.trim());
}

export function LabelEditor({
  value,
  change,
  compact = false,
  options = [],
}: {
  value: GarmentLabel;
  change: (next: GarmentLabel) => void;
  compact?: boolean;
  options?: string[];
}) {
  const { palette: p, s } = useUI();
  const c = useFitCopy();
  // Keep the initial presentation while typing, including after the size becomes valid.
  const [sizeOnly, setSizeOnly] = useState(
    () => compact && !!value.model.trim() && !value.size.trim(),
  );
  const [writingSize, setWritingSize] = useState(false);
  const showOptions = sizeOnly && options.length >= 2 && !writingSize;
  const fields: (keyof GarmentLabel)[] = sizeOnly
    ? showOptions
      ? []
      : ['size']
    : ['brand', 'model', 'size', 'composition'];
  return (
    <View style={{ gap: 14 }}>
      {sizeOnly ? (
        <View style={{ gap: 6 }}>
          {!!value.brand && (
            <Text style={{ color: p.muted, fontSize: 14 }}>{value.brand}</Text>
          )}
          <Text
            style={{
              color: p.ink,
              fontSize: 19,
              fontWeight: '600',
              lineHeight: 25,
            }}
          >
            {value.model}
          </Text>
          <Text
            accessibilityRole="header"
            style={{
              color: p.ink,
              fontSize: 21,
              fontWeight: '600',
              lineHeight: 27,
            }}
          >
            {c.missingSize}
          </Text>
        </View>
      ) : (
        !complete(value) && (
          <Text accessibilityLiveRegion="polite" style={s.subtitle}>
            {value.model.trim() ? c.missingSize : c.required}
          </Text>
        )
      )}
      {showOptions && (
        <View>
          <View
            accessibilityRole="radiogroup"
            accessibilityLabel={c.missingSize}
            style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}
          >
            {options.map((option) => (
              <Pressable
                key={option}
                accessibilityRole="radio"
                accessibilityState={{ checked: value.size === option }}
                aria-checked={value.size === option}
                onPress={() => change({ ...value, size: option })}
                style={({ pressed }) => ({
                  minWidth: 52,
                  minHeight: 48,
                  paddingHorizontal: 16,
                  paddingVertical: 12,
                  alignItems: 'center',
                  justifyContent: 'center',
                  borderRadius: 14,
                  borderWidth: 1.5,
                  borderColor: value.size === option ? p.ink : p.line,
                  backgroundColor: value.size === option ? p.wash : p.paper,
                  opacity: pressed ? 0.6 : 1,
                })}
              >
                <Text style={{ color: p.ink, fontSize: 17 }}>{option}</Text>
              </Pressable>
            ))}
          </View>
          <Action
            label={c.otherSize}
            onPress={() => {
              setWritingSize(true);
            }}
          />
        </View>
      )}
      {fields.map((key) => (
        <View key={key} style={{ gap: 6 }}>
          {!sizeOnly && (
            <Text style={{ color: p.muted, fontSize: 14, lineHeight: 18 }}>
              {c.fields[key]}
            </Text>
          )}
          <TextInput
            accessibilityLabel={c.fields[key]}
            value={value[key]}
            maxLength={FIT_NOTE_LIMITS[key]}
            autoCapitalize={key === 'size' ? 'characters' : 'sentences'}
            autoCorrect={false}
            onChangeText={(v) => change({ ...value, [key]: v })}
            style={{
              color: p.ink,
              minHeight: 48,
              paddingHorizontal: 14,
              paddingVertical: 12,
              backgroundColor: p.wash,
              borderRadius: 14,
              fontSize: 17,
            }}
          />
        </View>
      ))}
      {sizeOnly && <Action label={c.edit} onPress={() => setSizeOnly(false)} />}
    </View>
  );
}
