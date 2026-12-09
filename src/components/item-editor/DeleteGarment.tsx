import React from 'react';
import { Pressable, Text, View } from 'react-native';
import { Button, useUI } from '../ui';
import { useCopy } from '../../i18n';

/** A quiet way out at the end of the form: removing a garment is rare and cannot be undone. */
export function DeleteLink({ onPress }: { onPress: () => void }) {
  const { palette } = useUI();
  const t = useCopy();
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={{ minHeight: 44, justifyContent: 'center', marginTop: 18 }}
    >
      <Text style={{ color: palette.rust, fontSize: 14, fontWeight: '600' }}>
        {t.itemEditor.delete}
      </Text>
    </Pressable>
  );
}

/** Says what goes with the garment before removing it. */
export function DeletePrompt({
  name,
  savedCount,
  onKeep,
  onDelete,
}: {
  name: string;
  savedCount: number;
  onKeep: () => void;
  onDelete: () => void;
}) {
  const { palette, s } = useUI();
  const t = useCopy();
  return (
    <View>
      <Text
        accessibilityRole="alert"
        style={{ color: palette.ink, fontSize: 16, marginBottom: 4 }}
      >
        {t.itemEditor.deleteQuestion(name)}
      </Text>
      <Text style={[s.subtitle, { fontSize: 13, marginBottom: 12 }]}>
        {t.itemEditor.deleteNote(savedCount)}
      </Text>
      <Button label={t.itemEditor.keepItem} onPress={onKeep} />
      <Button
        secondary
        label={t.itemEditor.delete}
        onPress={onDelete}
        style={{ marginTop: 8 }}
      />
    </View>
  );
}
