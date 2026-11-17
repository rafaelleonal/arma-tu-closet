import React, { useState } from 'react';
import {
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import type { EdgeInsets } from 'react-native-safe-area-context';
import { CATEGORIES, type Category, type WardrobeItem } from '../../domain';
import { useCopy } from '../../i18n';
import { Dots } from '../Dots';
import { ColorChoices } from '../item-editor/Choices';
import { capturedItem } from '../itemForm';
import { Button, Chip, FieldLabel, useUI } from '../ui';
import { RoundClose } from './FrameStage';
import { persistShot, shotPreviewUri, type Shot } from './shot';

/**
 * The photo as taken, and the two things only the person knows for sure: what the garment is
 * and its colors. Nothing is saved, and the photo is not copied, until Guardar.
 */
export function ConfirmStage({
  shot,
  insets,
  onRetake,
  onClose,
  onSave,
}: {
  shot: Shot;
  insets: EdgeInsets;
  onRetake: () => void;
  onClose: () => void;
  onSave: (item: WardrobeItem) => void;
}) {
  const { palette } = useUI();
  const t = useCopy();
  const [category, setCategory] = useState<Category>('top');
  // No color starts chosen, so a default is never saved by accident.
  const [colors, setColors] = useState<string[]>([]);
  const [submitted, setSubmitted] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  async function save() {
    setSubmitted(true);
    if (!colors.length || saving) return;
    setSaving(true);
    setError('');
    try {
      const photoUri = await persistShot(shot);
      onSave(
        capturedItem(t, {
          id: `item-${Date.now()}`,
          category,
          colors,
          photoUri,
        }),
      );
    } catch {
      setError(t.photo.saveFailed);
      setSaving(false);
    }
  }
  return (
    <View style={{ flex: 1, backgroundColor: palette.paper }}>
      <Dots />
      <View style={[styles.header, { paddingTop: insets.top + 12 }]}>
        <RoundClose onPress={onClose} />
        <Pressable
          accessibilityRole="button"
          onPress={onRetake}
          style={styles.retake}
        >
          <Text style={{ color: palette.muted, fontSize: 14 }}>
            {t.capture.retake}
          </Text>
        </Pressable>
      </View>
      <View style={styles.stage}>
        <Image
          accessibilityLabel={t.capture.photoLabel}
          source={{ uri: shotPreviewUri(shot) }}
          resizeMode="cover"
          style={[styles.photo, { borderColor: palette.line }]}
        />
      </View>
      <View
        style={[
          styles.panel,
          {
            backgroundColor: palette.white,
            borderColor: palette.line,
            paddingBottom: insets.bottom + 16,
          },
        ]}
      >
        <ScrollView
          style={{ flexShrink: 1 }}
          contentContainerStyle={{ paddingBottom: 16 }}
        >
          <View style={{ marginTop: -22 }}>
            <FieldLabel>{t.capture.iAm}</FieldLabel>
          </View>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            accessibilityRole="radiogroup"
            // Bleeds to the panel's edges so a cut chip shows there are more.
            style={{ marginHorizontal: -20 }}
            contentContainerStyle={{ gap: 8, paddingHorizontal: 20 }}
          >
            {CATEGORIES.map((value) => (
              <Chip
                key={value}
                label={t.categories[value]}
                selected={value === category}
                onPress={() => setCategory(value)}
              />
            ))}
          </ScrollView>
          <ColorChoices
            label={t.capture.myColor}
            value={colors}
            onChange={setColors}
            error={
              submitted && !colors.length
                ? t.itemForm.colorsRequired
                : undefined
            }
          />
          {error ? (
            <Text
              accessibilityRole="alert"
              style={{ color: palette.rust, fontSize: 12, marginTop: 10 }}
            >
              {error}
            </Text>
          ) : null}
        </ScrollView>
        <Button
          label={saving ? t.photo.saving : t.capture.save}
          disabled={saving}
          onPress={() => void save()}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
  },
  retake: { minHeight: 44, justifyContent: 'center', paddingHorizontal: 8 },
  stage: {
    flex: 1,
    minHeight: 120,
    paddingHorizontal: 32,
    paddingVertical: 16,
    alignItems: 'center',
  },
  photo: {
    flex: 1,
    width: '100%',
    maxWidth: 420,
    borderRadius: 24,
    borderWidth: 1,
  },
  panel: {
    maxHeight: '62%',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    borderWidth: 1,
    borderBottomWidth: 0,
    paddingHorizontal: 20,
    paddingTop: 20,
  },
});
