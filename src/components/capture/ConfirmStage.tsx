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
import { FieldLabel, useUI } from '../ui';
import { AnalysisControl } from './AnalysisControl';
import { AlbumReview } from './AlbumReview';
import { CaptureFooter } from './CaptureFooter';

import { CategoryGrid } from './CategoryGrid';
import { PhotoPreview } from './PhotoPreview';
import { RoundClose } from './RoundClose';
import { shotPreviewUri, type Shot } from './shot';
import { SavingRack } from './SavingRack';
import { useCaptureBatch, type SaveProgress } from './useCaptureBatch';

/** Every photo has its own editable draft; only a reviewed batch reaches the closet. */
export function ConfirmStage({
  shots,
  progress,
  onProgress,
  insets,
  onRetake,
  onClose,
  onSave,
}: {
  shots: Shot[];
  progress: SaveProgress;
  onProgress: (progress: SaveProgress) => void;
  insets: EdgeInsets;
  onRetake: () => void;
  onClose: () => void;
  onSave: (items: WardrobeItem[]) => Promise<void>;
}) {
  const { palette, s } = useUI();
  const t = useCopy();
  const batch = useCaptureBatch(shots, onSave, onProgress);
  const saving = progress !== null;
  const draft = batch.current;
  const multiple = batch.drafts.length > 1;
  if (multiple && progress) {
    return (
      <SavingRack
        progress={progress}
        count={batch.drafts.length}
        insets={insets}
        onClose={onClose}
      />
    );
  }
  if (multiple)
    return <AlbumReview batch={batch} insets={insets} onClose={onClose} />;
  return (
    <View
      style={{
        flex: 1,
        backgroundColor: palette.paper,
        paddingTop: insets.top + 12,
      }}
    >
      <View style={styles.header}>
        <RoundClose onPress={saving ? () => {} : onClose} />
        <Text style={{ color: palette.ink }}>
          {t.capture.batchPosition(batch.index + 1, batch.drafts.length)}
        </Text>
        <Pressable
          accessibilityRole="button"
          disabled={saving || batch.analyzing}
          onPress={onRetake}
          style={styles.link}
        >
          <Text style={{ color: palette.muted }}>{t.capture.retake}</Text>
        </Pressable>
      </View>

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
          disabled={saving}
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
        <View pointerEvents={saving ? 'none' : 'auto'}>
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
            editable={!saving}
            onChangeText={(name) => batch.edit({ name })}
          />
        </View>
      </ScrollView>
      <CaptureFooter batch={batch} saving={saving} bottom={insets.bottom} />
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
