import React, { useState } from 'react';
import { WardrobeIcon } from '../WardrobeIcon';
import {
  AccessibilityInfo,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { STYLE_IDS, type StyleId } from '../../domain';
import { useCopy } from '../../i18n';
import { useFeedback } from '../Feedback';
import { Sheet } from '../Sheet';
import { Button, useUI } from '../ui';
import { WordChoice, wordTilt } from '../WordSticker';

const MAX_STYLES = 3;

/** Up to three styles, chosen as word stickers. A fourth is refused and says why. */
export function StylePicker({
  value,
  onChange,
  mark,
  prefix,
  grid,
}: {
  value: StyleId[];
  onChange: (next: StyleId[]) => void;
  /** Goes before a chosen word, such as «✦» for a style the person wants to try. */
  mark?: string;
  /** Read before each word by assistive technology: «Estilo», «Quiero probar». */
  prefix: string;
  grid?: boolean;
}) {
  const { palette } = useUI();
  const t = useCopy();
  const feedback = useFeedback();
  const [full, setFull] = useState(false);
  return (
    <>
      <View style={styles.words}>
        {STYLE_IDS.map((id, index) => {
          const selected = value.includes(id);
          const word = t.styles[id].label;
          return (
            <StyleOption
              key={id}
              prefix={prefix}
              grid={grid}
              selected={selected}
              word={word}
              index={index}
              mark={mark}
              onPress={() => {
                if (!selected && value.length >= MAX_STYLES) {
                  setFull(true);
                  // iOS has no live regions: VoiceOver has to be told.
                  AccessibilityInfo.announceForAccessibility(
                    grid ? t.styleBoard.removeOne : t.styleBoard.full,
                  );
                  return;
                }
                feedback.selection();
                setFull(false);
                onChange(
                  selected
                    ? value.filter((style) => style !== id)
                    : [...value, id],
                );
              }}
            />
          );
        })}
      </View>
      {(!grid || full) && (
        <Text
          accessibilityLiveRegion="polite"
          style={{
            color: full ? palette.rust : palette.muted,
            fontSize: grid ? 14 : 11,
            marginTop: 14,
          }}
        >
          {grid
            ? t.styleBoard.removeOne
            : full
              ? t.styleBoard.full
              : t.itemEditor.upToThree}
        </Text>
      )}
    </>
  );
}

function StyleOption({
  word,
  selected,
  index,
  mark,
  onPress,
  grid,
  prefix,
}: {
  word: string;
  selected: boolean;
  index: number;
  mark?: string;
  onPress: () => void;
  grid?: boolean;
  prefix: string;
}) {
  const { palette: p } = useUI();
  const label = prefix + ' ' + word;
  if (!grid)
    return (
      <WordChoice
        word={word}
        selected={selected}
        tilt={wordTilt(index)}
        label={label}
        mark={mark}
        onPress={onPress}
      />
    );
  return (
    <Pressable
      accessibilityRole="button"
      aria-pressed={selected}
      accessibilityState={{ selected }}
      accessibilityLabel={label}
      onPress={onPress}
      style={{
        flexBasis: '45%',
        flexGrow: 1,
        paddingVertical: 12,
        paddingHorizontal: 13,
        borderRadius: 16,
        minHeight: 58,
        backgroundColor: p.white,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: 4,
        borderWidth: 2,
        borderColor: selected ? p.rust : p.white,
      }}
    >
      <Text
        style={{
          flexShrink: 1,
          fontSize: 16,
          fontWeight: selected ? '600' : '500',
          color: selected ? p.rust : p.ink,
        }}
      >
        {word}
      </Text>
      {selected && (
        <View style={{ padding: 3, backgroundColor: p.rust, borderRadius: 12 }}>
          <WardrobeIcon name="check" size={14} color={p.paper} />
        </View>
      )}
    </Pressable>
  );
}

/** How the person dresses now, on its own: opened from «Así me visto» in Mi estilo. */
export function StylesSheet({
  styleIds,
  onClose,
  onSave,
}: {
  styleIds: StyleId[];
  onClose: () => void;
  onSave: (styleIds: StyleId[]) => void;
}) {
  const [draft, setDraft] = useState(styleIds);
  const t = useCopy();
  return (
    <Sheet
      title={t.styleBoard.current}
      onClose={onClose}
      counter={t.styleBoard.counter(draft.length, MAX_STYLES)}
      softFooter
      footer={
        <Button
          style={{ minHeight: 54, borderRadius: 28 }}
          label={t.styleBoard.save}
          onPress={() => onSave(draft)}
        />
      }
    >
      <View style={{ marginTop: 14 }}>
        <StylePicker
          grid
          value={draft}
          onChange={setDraft}
          prefix={t.styleBoard.stylePrefix}
        />
      </View>
    </Sheet>
  );
}

const styles = StyleSheet.create({
  words: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
});
