import React, { useMemo } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import type { StylistMissingPiece, WardrobeItem } from '../../domain';
import { useCopy } from '../../i18n';
import type { Palette } from '../../theme/ThemeProvider';
import { Sticker } from '../Sticker';
import { SectionLabel, useUI } from '../ui';

const KEY_SIZE = 64;

/** What the model wrote, marked as the AI's, and the person's garments it builds on. */
export function StylistSummary({
  summary,
  keyItems,
}: {
  summary: string;
  keyItems: WardrobeItem[];
}) {
  const { palette } = useUI();
  const styles = useMemo(() => createStyles(palette), [palette]);
  const t = useCopy();
  const copy = t.stylist;
  return (
    <View style={styles.block}>
      <SectionLabel>{copy.fromAi}</SectionLabel>
      {summary ? <Text style={styles.summary}>{summary}</Text> : null}
      {keyItems.length ? (
        <>
          <Text style={styles.heading}>{copy.haveIt}</Text>
          <View
            accessible
            accessibilityLabel={`${copy.haveIt}: ${t.list(keyItems.map((item) => item.name))}`}
            style={styles.keys}
          >
            {keyItems.map((item) => (
              <View key={item.id} style={styles.key}>
                <View style={styles.picture}>
                  <Sticker
                    item={item}
                    maxWidth={KEY_SIZE}
                    maxHeight={KEY_SIZE}
                  />
                </View>
                <Text numberOfLines={2} style={styles.name}>
                  {item.name}
                </Text>
              </View>
            ))}
          </View>
        </>
      ) : null}
    </View>
  );
}

/** Pieces the closet does not have: words only, apart from the garments, with no shop. */
export function StylistMissing({
  missing,
}: {
  missing: StylistMissingPiece[];
}) {
  const { palette } = useUI();
  const styles = useMemo(() => createStyles(palette), [palette]);
  const t = useCopy();
  const copy = t.stylist;
  if (!missing.length) return null;
  return (
    <View style={styles.missing}>
      <Text accessibilityRole="header" style={styles.heading}>
        {copy.missing}
      </Text>
      <Text style={styles.hint}>{copy.missingHint}</Text>
      {missing.map((piece, index) => (
        <View
          key={`${piece.category}-${index}`}
          accessible
          accessibilityLabel={copy.missingItem(
            t.categories[piece.category],
            piece.description,
          )}
          style={styles.piece}
        >
          <Text style={styles.category}>{t.categories[piece.category]}</Text>
          <Text style={styles.description}>{piece.description}</Text>
        </View>
      ))}
    </View>
  );
}

const createStyles = (palette: Palette) =>
  StyleSheet.create({
    block: { marginTop: 26 },
    summary: { fontSize: 16, lineHeight: 23, color: palette.ink },
    heading: {
      fontSize: 13,
      fontWeight: '600',
      color: palette.ink,
      marginTop: 18,
      marginBottom: 10,
    },
    keys: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
    key: { width: 76, alignItems: 'center', gap: 6 },
    picture: {
      width: KEY_SIZE,
      height: KEY_SIZE,
      alignItems: 'center',
      justifyContent: 'center',
    },
    name: {
      fontSize: 11,
      lineHeight: 14,
      color: palette.muted,
      textAlign: 'center',
    },
    missing: {
      marginTop: 26,
      padding: 16,
      paddingTop: 0,
      borderRadius: 16,
      borderWidth: 1,
      borderStyle: 'dashed',
      borderColor: palette.muted,
    },
    hint: {
      fontSize: 12,
      lineHeight: 18,
      color: palette.muted,
      marginBottom: 4,
    },
    piece: {
      paddingVertical: 10,
      borderTopWidth: 1,
      borderTopColor: palette.line,
      gap: 2,
    },
    category: { fontSize: 12, fontWeight: '600', color: palette.green },
    description: { fontSize: 14, lineHeight: 20, color: palette.ink },
  });
