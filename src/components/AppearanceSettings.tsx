import React, { useEffect, useRef } from 'react';
import {
  Pressable,
  ScrollView,
  Text,
  View,
  type ScrollViewInstance,
} from 'react-native';
import { revealTheme, stopInk } from '../../modules/theme-ink/index';
import type { LocalData } from '../storage/schema';
import { useThemePalette, THEME_OPTIONS } from '../theme/ThemeProvider';
import { LogoGhost } from './LogoGhost';
import { useUI } from './ui';
import { useFeedback } from './Feedback';
import { ThemePreview } from './ThemePreview';
import { useCopy } from '../i18n';

type Appearance = LocalData['appearance'];

const CARD_WIDTH = 136;
const TILE_WIDTH = 76;
const CARD_GAP = 12;
/** How much of the previous theme stays in view when the row opens on the one in use. */
const CARD_PEEK = 44;

export interface AppearanceSettingsProps {
  value: Appearance;
  onChange: (next: Appearance) => void;
  /** Horizontal padding of the screen, so the themes scroll from edge to edge. */
  bleed?: number;
  /** Tenue on each theme's paper instead of a drawn screen: enough to change one already known. */
  small?: boolean;
}

/** The themes in a row that scrolls. */
export function ThemeRow({
  value,
  onChange,
  bleed = 0,
  small = false,
}: AppearanceSettingsProps) {
  const getTheme = useThemePalette();
  const themes = useRef<ScrollViewInstance>(null);
  const placed = useRef(false);
  const { reduceMotion } = useFeedback();
  const generation = useRef(0);
  useEffect(
    () => () => {
      generation.current++;
      stopInk();
    },
    [],
  );
  function choose(themeId: Appearance['themeId']) {
    const id = ++generation.current;
    const apply = () => {
      if (id === generation.current) onChange({ ...value, themeId });
    };
    if (reduceMotion) apply();
    else revealTheme(getTheme(themeId).rust, apply);
  }
  return (
    <ScrollView
      ref={themes}
      horizontal
      // Opens on the theme in use, with a little of the one before it in view.
      onLayout={() => {
        if (placed.current) return;
        placed.current = true;
        const index = THEME_OPTIONS.findIndex(
          (option) => option.id === value.themeId,
        );
        if (index > 0)
          themes.current?.scrollTo({
            x:
              index * ((small ? TILE_WIDTH : CARD_WIDTH) + CARD_GAP) -
              CARD_PEEK,
            animated: false,
          });
      }}
      showsHorizontalScrollIndicator={false}
      style={{ marginHorizontal: -bleed }}
      contentContainerStyle={{ gap: CARD_GAP, paddingHorizontal: bleed }}
    >
      {THEME_OPTIONS.map((option) => (
        <ThemeCard
          key={option.id}
          option={option}
          selected={value.themeId === option.id}
          value={value}
          small={small}
          onSelect={() => choose(option.id)}
        />
      ))}
    </ScrollView>
  );
}

/** A theme to choose, shown in its own palette. */
function ThemeCard({
  option,
  selected,
  value,
  small,
  onSelect,
}: {
  option: (typeof THEME_OPTIONS)[number];
  selected: boolean;
  value: Appearance;
  small: boolean;
  onSelect: () => void;
}) {
  const { palette } = useUI();
  const t = useCopy();
  const feedback = useFeedback();
  const getTheme = useThemePalette();
  const name = t.themes[option.id];
  const press = {
    accessibilityRole: 'button',
    accessibilityLabel: t.appearance.themeLabel(name),
    accessibilityState: { selected },
    'aria-pressed': selected,
    onPress: () => {
      if (selected) return;
      feedback.selection();
      onSelect();
    },
  } as const;
  if (small) {
    const theme = getTheme(option.id);
    return (
      <Pressable {...press} style={{ width: TILE_WIDTH, gap: 7 }}>
        <View
          style={{
            height: 88,
            borderRadius: 22,
            borderWidth: selected ? 2 : 1,
            borderColor: selected ? palette.ink : palette.line,
            backgroundColor: theme.paper,
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <LogoGhost size={38} theme={theme} />
        </View>
        <Text
          numberOfLines={1}
          adjustsFontSizeToFit
          minimumFontScale={0.8}
          style={{
            textAlign: 'center',
            color: selected ? palette.ink : palette.muted,
            fontSize: 13,
            fontWeight: selected ? '600' : '400',
          }}
        >
          {name}
        </Text>
      </Pressable>
    );
  }
  return (
    <Pressable
      {...press}
      style={{
        width: CARD_WIDTH,
        borderWidth: selected ? 2 : 1,
        borderColor: selected ? palette.ink : palette.line,
        backgroundColor: palette.white,
        borderRadius: 17,
        padding: selected ? 8 : 9,
      }}
    >
      <ThemePreview
        preview={getTheme(option.id)}
        compact={value.outfitLayout === 'compact'}
        showReasons={value.showReasons}
      />
      <View
        style={{
          flexDirection: 'row',
          justifyContent: 'space-between',
          gap: 5,
          alignItems: 'center',
          marginTop: 10,
        }}
      >
        <Text
          style={{
            color: palette.ink,
            fontSize: 13,
            fontWeight: '600',
          }}
        >
          {name}
        </Text>
        <Text
          style={{
            color: selected ? palette.green : palette.muted,
            fontSize: 13,
          }}
        >
          {selected ? '✓' : '○'}
        </Text>
      </View>
    </Pressable>
  );
}
