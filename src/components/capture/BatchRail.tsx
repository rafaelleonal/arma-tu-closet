import React from 'react';
import { Image, Pressable, ScrollView, Text, View } from 'react-native';
import { useCopy } from '../../i18n';
import { useUI } from '../ui';
import type { CaptureDraft } from './batch';
import { shotPreviewUri } from './shot';

export function BatchRail({
  drafts,
  index,
  disabled,
  onSelect,
}: {
  drafts: CaptureDraft[];
  index: number;
  disabled: boolean;
  onSelect: (index: number) => void;
}) {
  const t = useCopy();
  const { palette } = useUI();
  return (
    <ScrollView
      horizontal
      contentContainerStyle={{
        gap: 10,
        paddingHorizontal: 20,
        paddingVertical: 8,
      }}
    >
      {drafts.map((draft, i) => (
        <Pressable
          key={draft.id}
          accessibilityRole="button"
          accessibilityLabel={`${t.capture.batchPosition(i + 1, drafts.length)}. ${draft.reviewed ? t.capture.reviewed : t.capture.pending}`}
          accessibilityState={{ selected: i === index, disabled }}
          disabled={disabled}
          onPress={() => onSelect(i)}
        >
          <View
            style={{
              padding: 3,
              borderRadius: 14,
              borderWidth: 2,
              borderColor: i === index ? palette.ink : palette.line,
            }}
          >
            <Image
              source={{ uri: shotPreviewUri(draft.shot) }}
              style={{ width: 52, height: 60, borderRadius: 9 }}
            />
          </View>
          <Text
            style={{ color: palette.ink, textAlign: 'center', fontSize: 12 }}
          >
            {draft.reviewed ? '✓ ' : ''}
            {i + 1}
          </Text>
        </Pressable>
      ))}
    </ScrollView>
  );
}
