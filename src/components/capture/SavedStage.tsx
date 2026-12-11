import React from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import type { EdgeInsets } from 'react-native-safe-area-context';
import type { WardrobeItem } from '../../domain';
import { useCopy } from '../../i18n';
import { Dots } from '../Dots';
import { Tenue } from '../Tenue';
import { NameTag } from '../NameTag';
import { Button, useUI } from '../ui';
import { RoundClose } from './RoundClose';

/**
 * The garment says it is in the closet and offers what comes next. A failed write replaces the
 * greeting, so it is never shown as saved.
 */
export function SavedStage({
  item,
  insets,
  canCombine,
  saveError,
  onCombine,
  onAnother,
  onEdit,
  onClose,
}: {
  item: WardrobeItem;
  insets: EdgeInsets;
  /** False while the closet cannot make an outfit around this garment yet. */
  canCombine: boolean;
  saveError: string;
  onCombine: () => void;
  onAnother: () => void;
  onEdit: () => void;
  onClose: () => void;
}) {
  const { palette, s } = useUI();
  const t = useCopy();
  return (
    <View
      style={[
        styles.root,
        {
          backgroundColor: palette.paper,
          paddingTop: insets.top + 12,
          paddingBottom: insets.bottom + 16,
        },
      ]}
    >
      <Dots />
      <RoundClose onPress={onClose} />
      <View style={styles.body}>
        {item.photoUri ? (
          <Image
            accessibilityLabel={t.capture.photoLabel}
            source={{ uri: item.photoUri }}
            resizeMode="cover"
            style={[styles.photo, { borderColor: palette.line }]}
          />
        ) : null}
        <NameTag item={item} style={{ maxWidth: 280 }} />
        {saveError ? (
          <Text
            accessibilityRole="alert"
            style={{ color: palette.rust, fontSize: 14, textAlign: 'center' }}
          >
            {saveError}
          </Text>
        ) : (
          <>
            <View
              style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}
            >
              <Tenue scene="hanger" kind="shirt" mood="happy" size={54} />
              <Text
                accessibilityRole="header"
                accessibilityLiveRegion="polite"
                style={[s.sectionTitle, styles.title]}
              >
                {t.capture.saved}
              </Text>
            </View>
            {canCombine ? (
              <Text style={[s.subtitle, { textAlign: 'center' }]}>
                {t.capture.combineHint}
              </Text>
            ) : null}
          </>
        )}
      </View>
      <View style={{ gap: 10 }}>
        {canCombine ? (
          <Button label={t.combine.title} onPress={onCombine} />
        ) : null}
        <Button
          secondary={canCombine}
          label={t.capture.another}
          onPress={onAnother}
        />
        <Pressable
          accessibilityRole="button"
          onPress={onEdit}
          style={styles.edit}
        >
          <Text style={{ color: palette.muted, fontSize: 14 }}>
            {t.capture.editDetails}
          </Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, paddingHorizontal: 24 },
  body: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 14 },
  photo: { width: 160, height: 200, borderRadius: 22, borderWidth: 1 },
  title: {
    flexShrink: 1,
    fontSize: 24,
    textAlign: 'center',
    marginBottom: 0,
    marginTop: 6,
  },
  edit: { minHeight: 44, alignItems: 'center', justifyContent: 'center' },
});
