import React, { useRef, useState } from 'react';
import { Animated, View, Pressable, useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { type Outfit, type WardrobeItem, fingerprint } from '../../domain';
import { useCopy, type Copy } from '../../i18n';
import type { DailyChoice } from '../../screens/useDailyChoice';
import type { TodayIntent } from '../try-on/intent';
import { Portrait } from '../try-on/Portrait';
import { useArrival } from '../onboarding/motion';
import { useUI } from '../ui';
import { useSwipe } from '../try-on/useSwipe';
import { Heart, GlassLabel, Reveal } from '../try-on/SceneControls';
import { coverState, type CoverState } from './coverState';
import { DayActions, mirrorLabel } from './DayActions';
import { MirrorCover } from './MirrorCover';
import { OutfitStage } from './OutfitStage';
import { OutfitSummary } from './OutfitSummary';

/** The table without a fitting room keeps its pieces clear of the bottom edge. */
const TABLE_FOOT = 24;
const COMPACT_HEIGHT = 360;

type Props = {
  outfits: Outfit[];
  preview?: Outfit;
  choice: DailyChoice;
  /** Pictures already made, by outfit. Undefined while they are being read. */
  photos?: Map<string, string>;
  /** The person's saved photo, if there is one. */
  person?: string;
  name: string;
  /** Absent where there is no fitting room. */
  onOpen?: (intent: TodayIntent) => void;
  onItem: (o: Outfit, i: WardrobeItem) => void;
  isSaved: (o: Outfit) => boolean;
  onFavorite: (o: Outfit) => void;
  onDismiss: (o: Outfit) => void;
  compact: boolean;
  canDismiss: (o: Outfit) => boolean;
  showReasons: boolean;
  reserved: number;
};

export function DayCover(props: Props) {
  const { palette: p } = useUI();
  const { outfits, choice, photos, onOpen } = props;
  const c = useCopy().tryOn;
  const card = useRef<React.ComponentRef<typeof View>>(null);
  const mirror = useRef<React.ComponentRef<typeof View>>(null);
  const [width, resize] = useState(0);
  const [position, set] = useState(0);
  const [flat, flip] = useState(choice.flat);
  const [broken, setBroken] = useState<string[]>([]);
  const index = Math.min(position, outfits.length - 1);
  const outfit = props.preview ?? outfits[index];
  const usable = (uri?: string) =>
    uri && !broken.includes(uri) ? uri : undefined;
  const result = usable(photos?.get(fingerprint(outfit.items)));
  const person = usable(props.person);
  const state = coverState(outfit.items, {
    mirror: !!onOpen,
    tried: !!result,
    person: !!person,
  });
  const photo = !!result && !flat && !props.preview;
  const height = useHeight(props.reserved);
  const move = (n: number) => {
    flip(false);
    set((index + n + outfits.length) % outfits.length);
  };
  const { pan, tap } = useSwipe(move);
  const cue = outfits[index].id + String(photo);
  const entry = useArrival(cue, 355);
  function open() {
    const { items } = outfit;
    // Everything is here: the next thing to see is what leaves the phone and who receives it.
    const send = state === 'ready' || state === 'faceless';
    const from = photo ? card : state === 'ready' ? mirror : undefined;
    if (!from?.current) return onOpen?.({ items, send });
    from.current.measureInWindow((x, y, w, h) =>
      onOpen?.({ items, send, frame: { x, y, width: w, height: h } }),
    );
  }
  const fail = (uri: string) => setBroken((list) => [...list, uri]);
  const stageHeight = props.compact ? Math.min(height, COMPACT_HEIGHT) : height;
  const picture = result ?? person;
  return (
    <>
      <View
        collapsable={false}
        ref={card}
        {...pan.panHandlers}
        onLayout={(e) => resize(e.nativeEvent.layout.width)}
        style={{
          height,
          borderRadius: 27,
          overflow: 'hidden',
          backgroundColor: p.art,
        }}
      >
        <Animated.View
          style={{
            flex: 1,
            justifyContent: 'center',
            opacity: entry,
            transform: [
              {
                scale: entry.interpolate({
                  inputRange: [0, 1],
                  outputRange: [0.975, 1],
                }),
              },
            ],
          }}
        >
          {photo ? (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`${c.cardLabel}. ${c.previewAI}`}
              style={{ flex: 1 }}
              onPress={() => tap(open)()}
            >
              <Portrait uri={result!} onError={() => fail(result!)} />
              <GlassLabel text={c.previewAI} />
            </Pressable>
          ) : !width ? null : state === 'table' ? (
            <OutfitStage
              outfit={outfit}
              width={width}
              height={stageHeight - TABLE_FOOT}
              onItem={(i) => tap(() => props.onItem(outfit, i))()}
            />
          ) : (
            <MirrorCover
              outfit={outfit}
              width={width}
              height={stageHeight}
              picture={picture}
              tried={state === 'tried'}
              label={result ? c.seePhoto : mirrorLabel(c, state)}
              mirrorRef={mirror}
              onMirror={() => tap(result ? () => flip(false) : open)()}
              onPictureError={() => picture && fail(picture)}
              onItem={(i) => tap(() => props.onItem(outfit, i))()}
            />
          )}
        </Animated.View>
        <Heart
          saved={props.isSaved(outfit)}
          onPress={() => props.onFavorite(outfit)}
        />
      </View>
      {/* Reserve the same space behind the open tray so its top edge never bisects a caption. */}
      <View
        style={props.preview && { opacity: 0 }}
        aria-hidden={!!props.preview}
      >
        <Reveal cue={cue + String(choice.isWorn(outfit))}>
          <OutfitSummary
            key={outfit.id}
            outfit={outfit}
            note={coverNote(c, state, !!photos || !onOpen)}
            index={index}
            count={outfits.length}
            move={move}
            showReasons={props.showReasons}
            onDismiss={
              props.canDismiss(outfit)
                ? () => {
                    choice.focus();
                    props.onDismiss(outfit);
                  }
                : undefined
            }
          />
          <DayActions
            state={state}
            outfit={outfit}
            choice={choice}
            name={props.name}
            photo={photo}
            onMirror={open}
            onFlip={() => flip(!flat)}
          />
        </Reveal>
      </View>
    </>
  );
}

/** Says where the outfit stands. While earlier pictures are read it does not guess. */
function coverNote(c: Copy['tryOn'], state: CoverState, settled: boolean) {
  switch (state) {
    case 'table':
      return c.tapPiece;
    case 'tried':
      return c.triedOn;
    case 'partial':
      return c.partialMirror;
    case 'clothless':
      return c.needsClothesPhotos;
    default:
      return settled ? c.untried : '';
  }
}

function useHeight(reserved: number) {
  const win = useWindowDimensions(),
    safe = useSafeAreaInsets();
  return Math.min(
    760,
    Math.max(230, win.height - safe.top - safe.bottom - 301 - reserved),
  );
}
