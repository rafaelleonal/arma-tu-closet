import React from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import type { EdgeInsets } from 'react-native-safe-area-context';
import type { WardrobeItem } from '../../domain';
import { useCopy } from '../../i18n';
import { ColorChoices } from '../item-editor/Choices';
import { Button, FieldLabel, useUI } from '../ui';
import { AnalysisControl } from './AnalysisControl';
import { BatchRail } from './BatchRail';
import { CaptureFooter } from './CaptureFooter';
import { draftComplete } from './batch';
import { CategoryGrid } from './CategoryGrid';
import { PhotoPreview } from './PhotoPreview';
import { RoundClose } from './RoundClose';
import { shotPreviewUri, type Shot } from './shot';
import { useCaptureBatch } from './useCaptureBatch';

/** Every photo has its own editable draft; only a reviewed batch reaches the closet. */
export function ConfirmStage({
  shots,
  insets,
  onRetake,
  onClose,
  onSave,
}: {
  shots: Shot[];
  insets: EdgeInsets;
  onRetake: () => void;
  onClose: () => void;
  onSave: (items: WardrobeItem[]) => Promise<void>;
}) {
  const { palette, s } = useUI();
  const t = useCopy();
  const batch = useCaptureBatch(shots, onSave);
  const draft = batch.current;
  const multiple = batch.drafts.length > 1;
  return (
    <View
      style={{
        flex: 1,
        backgroundColor: palette.paper,
        paddingTop: insets.top + 12,
      }}
    >
      <View style={styles.header}>
        <RoundClose onPress={batch.saving ? () => {} : onClose} />
        <Text style={{ color: palette.ink }}>
          {t.capture.batchPosition(batch.index + 1, batch.drafts.length)}
        </Text>
        <Pressable
          accessibilityRole="button"
          disabled={batch.saving || batch.analyzing}
          onPress={multiple ? batch.remove : onRetake}
          style={styles.link}
        >
          <Text style={{ color: palette.muted }}>
            {multiple ? t.capture.removeFromBatch : t.capture.retake}
          </Text>
        </Pressable>
      </View>
      {multiple ? (
        <View style={{ maxHeight: 98 }}>
          <BatchRail
            drafts={batch.drafts}
            index={batch.index}
            disabled={batch.saving}
            onSelect={batch.setIndex}
          />
        </View>
      ) : null}
      <ScrollView
        contentContainerStyle={{ padding: 20, paddingBottom: 28 }}
        keyboardShouldPersistTaps="handled"
      >
        <View style={{ height: 200, marginBottom: 16 }}>
          <PhotoPreview key={draft.id} uri={shotPreviewUri(draft.shot)} />
        </View>
        <AnalysisControl
          available={batch.analysisAvailable}
          cloud={batch.analysisCloud}
          count={batch.drafts.filter((item) => !item.reviewed).length}
          analyzing={batch.analyzing}
          disabled={batch.saving}
          onAnalyze={() => void batch.analyze()}
          onCancel={batch.cancelAnalysis}
        />
        {draft.suggestion ? (
          <Text style={{ color: palette.muted, fontSize: 13 }}>
            {t.capture.suggested}
          </Text>
        ) : null}
        {draft.error ? (
          <Text
            accessibilityRole="alert"
            style={{ color: palette.rust, marginBottom: 8 }}
          >
            {draft.error}
          </Text>
        ) : null}
        <View pointerEvents={batch.saving ? 'none' : 'auto'}>
          <FieldLabel>{t.capture.iAm}</FieldLabel>
          <CategoryGrid
            value={draft.category}
            onChange={(category) => batch.edit({ category })}
          />
          <ColorChoices
            label={t.capture.myColor}
            value={draft.colors}
            onChange={(colors) => batch.edit({ colors })}
          />
          <FieldLabel>{t.capture.name}</FieldLabel>
          <TextInput
            accessibilityLabel={t.capture.name}
            style={s.input}
            value={draft.name}
            maxLength={60}
            editable={!batch.saving}
            onChangeText={(name) => batch.edit({ name })}
          />
        </View>
        {multiple ? (
          <Button
            secondary
            label={draft.reviewed ? t.capture.reviewed : t.capture.reviewPhoto}
            disabled={batch.saving || batch.analyzing || !draftComplete(draft)}
            onPress={batch.review}
            style={{ marginTop: 16 }}
          />
        ) : null}
      </ScrollView>
      <CaptureFooter batch={batch} bottom={insets.bottom} />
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
  link: { minHeight: 44, justifyContent: 'center', paddingHorizontal: 8 },
  footer: { gap: 8, borderTopWidth: 1, paddingHorizontal: 20, paddingTop: 14 },
});
