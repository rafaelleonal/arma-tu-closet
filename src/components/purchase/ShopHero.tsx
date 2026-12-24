import React, { useState } from 'react';
import {
  Image,
  Pressable,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';
import { localDateKey } from '../../domain';
import { formatPrice } from '../../domain/purchasePrice';
import { useLocalDay } from '../../hooks/useLocalDay';
import { useCopy } from '../../i18n';
import type { Idea } from '../../storage/purchaseIdeas';
import { STICKER_INK, STICKER_PAPER } from '../../theme/palettes';
import { FloatingCompanion } from '../Companion';
import { Portrait } from '../try-on/Portrait';
import { useUI } from '../ui';
import { FootLabel } from './Scene';
import { ideaName } from './IdeaStrip';
import { CandidateArt } from './OutfitView';
import { useViewsCopy } from './useViewsCopy';

/** What is left once the title, the two buttons and the tab bar have their place. */
function useHeroHeight(taken: number) {
  const { height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  return Math.max(
    230,
    Math.min(560, height - insets.top - insets.bottom - taken),
  );
}

/** Before the first idea: what this screen does, in one picture. */
export function WelcomeHero() {
  const height = useHeroHeight(386);
  const t = useCopy();
  const c = useViewsCopy().cover;
  const { palette: p } = useUI();
  return (
    <View
      style={{
        height,
        width: '100%',
        maxWidth: 420,
        alignSelf: 'center',
        borderTopLeftRadius: 210,
        borderTopRightRadius: 210,
        borderBottomLeftRadius: 30,
        borderBottomRightRadius: 30,
        overflow: 'hidden',
        backgroundColor: p.art,
      }}
    >
      <Image
        source={require('../../../assets/demo/mirror-denim.jpg')}
        accessibilityLabel={c.example}
        resizeMode="cover"
        style={{
          position: 'absolute',
          top: '-6%',
          width: '100%',
          height: undefined,
          aspectRatio: 0.5,
        }}
      />
      <FootLabel text={t.tryOn.example} />
    </View>
  );
}

const DAY = 24 * 60 * 60 * 1000;
/** Calendar days, so an idea from last night was saved yesterday. */
export function daysSince(savedAt: string, today: string) {
  const day = Date.parse(localDateKey(new Date(savedAt)));
  return Math.max(0, Math.round((Date.parse(today) - day) / DAY));
}

/** The last thing the person was thinking about, on them when there is a picture. */
export function IdeaHero({
  idea,
  crowded,
  onOpen,
}: {
  idea: Idea;
  /** More ideas follow under it. */
  crowded: boolean;
  onOpen: () => void;
}) {
  const height = useHeroHeight(crowded ? 490 : 306);
  const today = useLocalDay();
  const t = useCopy();
  const c = useViewsCopy().cover;
  const name = ideaName(t, idea);
  return (
    <Pressable
      testID="idea-hero"
      accessibilityRole="button"
      accessibilityLabel={c.open(name)}
      onPress={onOpen}
      style={({ pressed }) => ({
        height,
        borderRadius: 30,
        overflow: 'hidden',
        backgroundColor: STICKER_PAPER,
        opacity: pressed ? 0.85 : 1,
      })}
    >
      <IdeaPicture idea={idea} height={height} />
      <Svg
        pointerEvents="none"
        width="100%"
        height={170}
        style={{ position: 'absolute', bottom: 0 }}
      >
        <Defs>
          <LinearGradient id="idea-shade" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor={STICKER_INK} stopOpacity={0} />
            <Stop offset="1" stopColor={STICKER_INK} stopOpacity={0.86} />
          </LinearGradient>
        </Defs>
        <Rect width="100%" height="170" fill="url(#idea-shade)" />
      </Svg>
      <View
        style={{
          position: 'absolute',
          left: 20,
          right: 10,
          bottom: 12,
          flexDirection: 'row',
          alignItems: 'flex-end',
          gap: 8,
        }}
      >
        <View style={{ flex: 1, paddingBottom: 6 }}>
          <Text numberOfLines={2} style={styles.name}>
            {name}
          </Text>
          <Text style={styles.when}>
            {[
              idea.price && formatPrice(idea.price),
              c.saved(daysSince(idea.savedAt, today)),
            ]
              .filter(Boolean)
              .join(' · ')}
          </Text>
        </View>
        <FloatingCompanion
          size={84}
          mood="happy"
          colors={{ rust: STICKER_PAPER, paper: STICKER_INK }}
        />
      </View>
    </Pressable>
  );
}

/** Its picture on the person, the piece alone or the drawing, in that order. */
export function IdeaPicture({
  idea,
  uri,
  height,
}: {
  idea: Idea;
  uri?: string;
  height: number;
}) {
  const [broken, setBroken] = useState<string>();
  const view = uri ?? idea.views?.[0]?.uri;
  if (view && broken !== view)
    return <Portrait uri={view} onError={() => setBroken(view)} />;
  if (idea.art && broken !== idea.art)
    return (
      <Image
        accessible={false}
        source={{ uri: idea.art }}
        onError={() => setBroken(idea.art)}
        resizeMode="contain"
        style={[StyleSheet.absoluteFill, { margin: 34, marginBottom: 90 }]}
      />
    );
  return (
    <View
      style={[
        StyleSheet.absoluteFill,
        { alignItems: 'center', justifyContent: 'center', paddingBottom: 60 },
      ]}
    >
      <CandidateArt
        candidate={idea.candidate}
        listing={idea.listing}
        maxWidth={220}
        maxHeight={Math.max(120, height - 150)}
        rotate={0}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  name: {
    color: STICKER_PAPER,
    fontSize: 23,
    lineHeight: 28,
    fontWeight: '600',
    letterSpacing: -0.5,
  },
  when: { color: STICKER_PAPER, fontSize: 16, lineHeight: 22 },
});
