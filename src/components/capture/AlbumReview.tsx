import { s } from './albumStyles';
import React, { useState, useRef } from 'react';
import {
  Image,
  Pressable,
  ScrollView,
  type ScrollViewInstance,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import type { EdgeInsets } from 'react-native-safe-area-context';
import { useCopy, type Copy } from '../../i18n';
import { useUI, Button } from '../ui';
import { LogoGhost } from '../LogoGhost';
import { ColorChoices } from '../item-editor/Choices';
import { AnalysisControl } from './AnalysisControl';
import { CategoryGrid } from './CategoryGrid';
import { draftComplete, type CaptureDraft } from './batch';
import { shotPreviewUri } from './shot';
import type { useCaptureBatch } from './useCaptureBatch';

type Batch = ReturnType<typeof useCaptureBatch>;
function colorsOf(t: Copy, d: CaptureDraft) {
  return d.colors
    .map((key) => t.colors[key as keyof typeof t.colors] ?? key)
    .join(', ');
}
function Fields({ batch }: { batch: Batch }) {
  const { palette: p, s: ui } = useUI();
  const t = useCopy();
  const d = batch.current;
  const [field, change] = useState<'category' | 'color' | 'name' | undefined>(
    !d.category ? 'category' : !d.colors.length ? 'color' : undefined,
  );
  const fields = [
    [
      'category',
      t.tryOn.albumType,
      d.category ? t.categories[d.category] : '＋',
    ],
    ['color', t.tryOn.albumColor, colorsOf(t, d) || '＋'],
  ] as const;
  return (
    <View style={{ paddingVertical: 10, gap: 10 }}>
      <View style={s.row}>
        {fields.map(([key, label, value]) => (
          <Pressable
            key={key}
            accessibilityRole="button"
            accessibilityState={{ expanded: field === key }}
            style={{ flex: 1 }}
            onPress={() => change(field === key ? undefined : key)}
          >
            <Text style={{ color: p.muted, fontSize: 12, marginBottom: 4 }}>
              {label}
            </Text>
            <View
              style={[
                s.input,
                {
                  backgroundColor: p.white,
                  borderColor: field === key ? p.ink : p.line,
                },
              ]}
            >
              <Text
                numberOfLines={1}
                style={{
                  flex: 1,
                  color: p.ink,
                  fontWeight: '600',
                  fontSize: 14,
                }}
              >
                {value}
              </Text>
              <Text style={{ color: p.ink }}>⌄</Text>
            </View>
          </Pressable>
        ))}
      </View>
      {field === 'category' && (
        <CategoryGrid
          value={d.category}
          onChange={(category) => {
            batch.edit({ category });
            change(d.colors.length ? undefined : 'color');
          }}
        />
      )}
      {field === 'color' && (
        <ColorChoices
          label={t.capture.myColor}
          value={d.colors}
          onChange={(colors) => batch.edit({ colors })}
        />
      )}
      {field === 'name' && (
        <TextInput
          autoFocus
          style={ui.input}
          accessibilityLabel={t.capture.name}
          value={d.name}
          maxLength={60}
          onChangeText={(name) => batch.edit({ name })}
        />
      )}
      <View style={[s.row, { justifyContent: 'space-between' }]}>
        <Pressable
          accessibilityRole="button"
          onPress={() => change(field === 'name' ? undefined : 'name')}
          style={s.action}
        >
          <Text style={{ color: p.ink }}>{t.capture.name}</Text>
        </Pressable>
        <Pressable
          accessibilityRole="button"
          disabled={batch.analyzing}
          onPress={batch.remove}
          style={s.action}
        >
          <Text style={{ color: p.rust }}>{t.capture.removeFromBatch}</Text>
        </Pressable>
      </View>
    </View>
  );
}
export function AlbumReview({
  batch,
  insets,
  onClose,
}: {
  batch: Batch;
  insets: EdgeInsets;
  onClose: () => void;
}) {
  const { palette: p } = useUI();
  const t = useCopy();
  const c = t.tryOn;
  const list = useRef<ScrollViewInstance>(null);
  const [expanded, expand] = useState<string>();
  const incomplete = batch.drafts.filter((d) => !draftComplete(d));
  const candidates = batch.drafts.filter(
    (d) => !d.suggestion && !d.reviewed && !draftComplete(d),
  );
  return (
    <View
      style={{
        flex: 1,
        backgroundColor: p.paper,
        paddingTop: insets.top + 4,
        paddingBottom: insets.bottom + 14,
        paddingHorizontal: 20,
      }}
    >
      <View style={[s.row, { justifyContent: 'space-between' }]}>
        <Pressable
          accessibilityRole="button"
          style={s.action}
          onPress={onClose}
        >
          <Text style={{ color: p.ink, fontSize: 15 }}>‹ {c.closet}</Text>
        </Pressable>
        <View style={s.row}>
          <LogoGhost size={23} />
          <Text style={[s.brand, { color: p.ink }]}>{t.common.appName}</Text>
        </View>
      </View>
      <ScrollView
        ref={list}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 18 }}
      >
        <Text style={[s.title, { color: p.ink }]}>{c.albumTitle}</Text>
        <Text style={{ color: p.muted, fontSize: 14, marginBottom: 18 }}>
          {c.albumHint}
        </Text>
        {batch.drafts.map((d, i) => {
          const active = d.id === expanded && d === batch.current;
          const category = d.category && t.categories[d.category];
          const secondary = draftComplete(d)
            ? category + ' · ' + colorsOf(t, d)
            : c.albumMissing;
          const label = t.capture.batchPosition(i + 1, batch.drafts.length);
          return (
            <View
              key={d.id}
              onLayout={(event) => {
                if (active)
                  list.current?.scrollTo({
                    y: event.nativeEvent.layout.y,
                    animated: false,
                  });
              }}
              style={{
                borderBottomWidth: StyleSheet.hairlineWidth,
                borderBottomColor: p.line,
              }}
            >
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={[label, d.name, secondary]
                  .filter(Boolean)
                  .join(', ')}
                accessibilityState={{ expanded: active }}
                onPress={() => {
                  batch.setIndex(i);
                  expand(active ? undefined : d.id);
                }}
                style={[
                  s.row,
                  s.item,
                  { backgroundColor: active ? p.art : p.paper },
                ]}
              >
                <Image
                  resizeMode="contain"
                  source={{ uri: shotPreviewUri(d.shot) }}
                  style={[s.photo, { backgroundColor: p.white }]}
                />
                <View style={{ flex: 1, gap: 4 }}>
                  <Text
                    numberOfLines={1}
                    style={{ color: p.ink, fontSize: 16, fontWeight: '500' }}
                  >
                    {d.name || category || label}
                  </Text>
                  <Text style={{ color: p.muted, fontSize: 13 }}>
                    {d.id === batch.analyzingId
                      ? '…'
                      : d.name
                        ? secondary
                        : colorsOf(t, d) || c.albumMissing}
                  </Text>
                </View>
                <Text style={{ color: p.ink, fontSize: 22 }}>
                  {active ? '⌄' : '›'}
                </Text>
              </Pressable>
              {d.error && (
                <Text accessibilityRole="alert" style={{ color: p.rust }}>
                  {d.error}
                </Text>
              )}
              {active && <Fields batch={batch} />}
            </View>
          );
        })}
        <View style={{ marginTop: 14 }}>
          <AnalysisControl
            available={batch.analysisAvailable}
            cloud={batch.analysisCloud}
            count={
              batch.analyzing
                ? Math.max(1, candidates.length)
                : candidates.length
            }
            analyzing={batch.analyzing}
            disabled={false}
            onAnalyze={() => void batch.analyze()}
            onCancel={batch.cancelAnalysis}
          />
        </View>
      </ScrollView>
      {!!batch.error && (
        <Text
          accessibilityRole="alert"
          style={{ color: p.rust, marginBottom: 8 }}
        >
          {batch.error}
        </Text>
      )}
      <Button
        label={
          incomplete.length
            ? c.nextPhoto(
                batch.drafts.indexOf(incomplete[0]) + 1,
                batch.drafts.length,
              )
            : t.capture.saveBatch(batch.drafts.length)
        }
        disabled={batch.analyzing}
        style={{ borderRadius: 30 }}
        onPress={() => {
          const next = incomplete[0];
          if (next) {
            batch.setIndex(batch.drafts.indexOf(next));
            expand(next.id);
            return;
          }
          void batch.save();
        }}
      />
    </View>
  );
}
