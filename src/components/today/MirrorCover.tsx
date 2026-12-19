import React from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import type { Outfit, WardrobeItem } from '../../domain';
import { colorName, useCopy } from '../../i18n';
import { Sticker } from '../Sticker';
import { stickerArt } from '../StickerAlbum';
import { StickerIn } from '../StickerIn';
import { Tenue } from '../Tenue';
import { useUI } from '../ui';
import { mirrorLayout } from './mirrorLayout';

const TILT = [-2, 1, -1, 2];
/** The frame is a layer of its own: iOS clips a picture to the outside of a border, over it. */
const FRAME = 4;
const FOOT = 22;

/** «These clothes, on you»: the outfit beside the mirror that a fitting fills. */
export function MirrorCover({
  outfit,
  width,
  height,
  picture,
  tried,
  label,
  mirrorRef,
  onMirror,
  onPictureError,
  onItem,
}: {
  outfit: Outfit;
  width: number;
  height: number;
  /** The person's own photo or, once tried, the result. */
  picture?: string;
  tried: boolean;
  /** What touching the mirror does. Without it the mirror is only a picture. */
  label?: string;
  mirrorRef: React.RefObject<React.ComponentRef<typeof View> | null>;
  onMirror: () => void;
  onPictureError: () => void;
  onItem: (item: WardrobeItem) => void;
}) {
  const t = useCopy();
  const { palette: p } = useUI();
  const { items } = outfit;
  const { mirror, pieces } = mirrorLayout(
    items.map((item) => item.category),
    width,
    height,
  );
  return (
    <View style={{ width, height }}>
      {items.map((item, index) => {
        const box = pieces[index];
        const colors = item.colors.map((color) => colorName(t, color));
        return (
          <Pressable
            key={item.id}
            accessibilityRole="button"
            accessibilityLabel={`${t.art.change(item.name)}. ${stickerArt(t, item)}${colors.length ? t.art.colorsSuffix(colors.join(', ')) : ''}`}
            onPress={() => onItem(item)}
            style={({ pressed }) => [
              styles.piece,
              box,
              pressed && { opacity: 0.8 },
            ]}
          >
            <StickerIn order={index}>
              <Sticker
                item={item}
                maxWidth={box.width}
                maxHeight={box.height}
                rotate={TILT[index % TILT.length]}
              />
            </StickerIn>
          </Pressable>
        );
      })}
      <View
        ref={mirrorRef}
        collapsable={false}
        style={[
          styles.mirror,
          mirror,
          {
            borderTopLeftRadius: mirror.width / 2,
            borderTopRightRadius: mirror.width / 2,
            backgroundColor: p.white,
          },
        ]}
      >
        <Pressable
          accessible={!!label}
          accessibilityRole={label ? 'button' : undefined}
          accessibilityLabel={label}
          disabled={!label}
          onPress={onMirror}
          style={[
            styles.inside,
            {
              borderTopLeftRadius: mirror.width / 2 - FRAME,
              borderTopRightRadius: mirror.width / 2 - FRAME,
              backgroundColor: p.paper,
            },
          ]}
        >
          {picture ? (
            <Image
              accessible={false}
              source={{ uri: picture }}
              resizeMode="cover"
              fadeDuration={0}
              onError={onPictureError}
              // Faded until it is tried, so nobody takes their own photo for the result.
              style={[StyleSheet.absoluteFill, { opacity: tried ? 1 : 0.78 }]}
            />
          ) : (
            <Empty width={mirror.width} />
          )}
          {picture && !tried ? (
            <View style={styles.glass} pointerEvents="none" />
          ) : null}
        </Pressable>
      </View>
    </View>
  );
}

function Empty({ width }: { width: number }) {
  const t = useCopy();
  const { palette: p } = useUI();
  return (
    <View style={[styles.empty, { gap: width * 0.08 }]}>
      <View style={styles.glass} />
      <Tenue size={Math.min(92, width * 0.52)} mood="look" />
      <Text
        style={{
          color: p.ink,
          fontSize: 15,
          fontWeight: '500',
          textAlign: 'center',
        }}
      >
        {t.tryOn.emptyMirror}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  piece: {
    position: 'absolute',
    alignItems: 'center',
    justifyContent: 'center',
  },
  mirror: {
    position: 'absolute',
    padding: FRAME,
    borderBottomLeftRadius: FOOT,
    borderBottomRightRadius: FOOT,
  },
  inside: {
    flex: 1,
    overflow: 'hidden',
    borderBottomLeftRadius: FOOT - FRAME,
    borderBottomRightRadius: FOOT - FRAME,
  },
  glass: {
    position: 'absolute',
    left: '58%',
    top: '-12%',
    width: '26%',
    height: '130%',
    backgroundColor: '#FFFFFF24',
    transform: [{ rotate: '18deg' }],
  },
  empty: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 8,
  },
});
