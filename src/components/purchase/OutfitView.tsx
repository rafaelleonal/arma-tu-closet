import React from 'react';
import { Image, Pressable, View, useWindowDimensions } from 'react-native';
import { seedWardrobe, type WardrobeItem } from '../../domain';
import type { PurchaseCandidate } from '../../domain/purchase';
import { colorName, useCopy } from '../../i18n';
import { DrawingSticker, Sticker, STICKER_PAPER } from '../Sticker';
import { useGarmentImages } from '../Garment';
import { StickerIn } from '../StickerIn';
import { stickerArt } from '../StickerAlbum';
import { categoryDrawing } from '../garmentDrawings';
import { useSwipe } from '../try-on/useSwipe';

export const sampleJacket = seedWardrobe.find(
  (item) => item.id === 'demo2-jacket-denim',
)!;

type Art = { candidate: PurchaseCandidate; uri?: string; listing: boolean };
type Props = Art & {
  owned: WardrobeItem[];
  replacement: boolean;
  alternative?: WardrobeItem;
  full: boolean;
  move: (step: number) => void;
  toggle?: () => void;
  toggleLabel: string;
};

// The centers are independent of whether the jacket is on or off.
type Slot = [
  centerX: number,
  centerY: number,
  width: number,
  height: number,
  angle: number,
];
const dress: Slot[] = [
  [0.674, 0.345, 0.538, 0.53, 9],
  [0.358, 0.496, 0.43, 0.92, -5],
  [0.687, 0.749, 0.288, 0.265, 12],
];
const separates: Slot[] = [
  [0.703, 0.35, 0.494, 0.52, 9],
  [0.289, 0.238, 0.45, 0.395, -8],
  [0.347, 0.68, 0.45, 0.566, -6],
  [0.707, 0.765, 0.282, 0.26, 12],
];
const layouts: Record<number, Slot[]> = {
  0: [[0.5, 0.5, 0.72, 0.94, 0]],
  1: [
    [0.32, 0.41, 0.55, 0.64, -7],
    [0.674, 0.574, 0.475, 0.72, 7],
  ],
  2: [
    [0.334, 0.351, 0.57, 0.57, -8],
    [0.668, 0.426, 0.49, 0.74, 7],
    [0.345, 0.77, 0.29, 0.275, -8],
  ],
  3: separates,
  4: [
    [0.676, 0.272, 0.5, 0.51, 7],
    [0.29, 0.235, 0.455, 0.38, -9],
    [0.331, 0.669, 0.44, 0.57, -6],
    [0.65, 0.806, 0.27, 0.263, 10],
    [0.77, 0.575, 0.27, 0.2, 8],
  ],
};
function placement(
  owned: WardrobeItem[],
  category: PurchaseCandidate['category'],
) {
  if (category !== 'layer') return layouts[owned.length];
  const core = owned.find((i) => i.category === 'one-piece');
  const shoes = owned.find((i) => i.category === 'shoes');
  if (core && (owned.length === 1 || (owned.length === 2 && shoes)))
    return dress;
  if (owned.length === 2 && !shoes) return separates;
  return layouts[owned.length];
}

export function OutfitView(props: Props) {
  const { owned, replacement, alternative, full, move, toggle, toggleLabel } =
    props;
  const t = useCopy();
  const { width, height } = useWindowDimensions();
  const h = Math.floor(
    Math.max(
      200,
      Math.min(
        height - (full ? (height < 680 ? 252 : 296) : 504),
        (width - 48) * 1.47,
        full ? 632 : 332,
      ),
    ),
  );
  const w = Math.floor(Math.min(width - 48, h * 0.815, full ? 472 : 405));
  const { pan, tap } = useSwipe(move);
  const slots = placement(owned, props.candidate.category);
  const slot = (i: number) => {
    const [cx, cy, dx, dy, rotate] = slots[i];
    const maxWidth = Math.round(dx * w),
      maxHeight = Math.round(dy * h);
    return {
      frame: {
        position: 'absolute' as const,
        left: Math.round(cx * w - maxWidth / 2),
        top: Math.round(cy * h - maxHeight / 2),
        alignItems: 'center' as const,
        justifyContent: 'center' as const,
        width: maxWidth,
        height: maxHeight,
      },
      size: { maxWidth, maxHeight, rotate },
    };
  };
  const focus = slot(0);
  const art = replacement ? (
    alternative && <Sticker item={alternative} {...focus.size} />
  ) : (
    <CandidateArt {...props} {...focus.size} />
  );
  return (
    <View
      testID="outfit"
      {...pan.panHandlers}
      style={{
        width: '100%',
        height: h,
        borderRadius: 24,
        backgroundColor: props.uri ? STICKER_PAPER : undefined,
        alignItems: 'center',
      }}
    >
      <View style={{ width: w, height: h }}>
        {owned.map((item, i) => {
          const cell = slot(i + 1);
          return (
            <View
              key={item.id}
              testID={'base-' + i}
              style={cell.frame}
              accessible
              accessibilityLabel={[
                item.name,
                stickerArt(t, item),
                t.list(item.colors.map((color) => colorName(t, color))),
              ].join('. ')}
            >
              <StickerIn>
                <ClosetArt item={item} {...cell.size} />
              </StickerIn>
            </View>
          );
        })}
        {art && (
          <View style={focus.frame} testID="candidate">
            <StickerIn key={replacement ? 'closet' : 'store'}>
              {toggle ? (
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={toggleLabel}
                  onPress={tap(toggle)}
                  style={({ pressed }) => ({ opacity: pressed ? 0.72 : 1 })}
                >
                  {art}
                </Pressable>
              ) : (
                art
              )}
            </StickerIn>
          </View>
        )}
      </View>
    </View>
  );
}

export function CandidateArt({
  listing,
  uri,
  candidate,
  maxWidth,
  maxHeight,
  rotate,
}: Art & { maxWidth: number; maxHeight: number; rotate: number }) {
  const t = useCopy();
  if (listing)
    return (
      <Sticker
        item={sampleJacket}
        maxWidth={maxWidth}
        maxHeight={maxHeight}
        rotate={rotate}
      />
    );
  if (uri)
    return (
      <Image
        source={{ uri }}
        accessibilityLabel={t.purchase.edit}
        resizeMode="contain"
        style={{ width: maxWidth, height: maxHeight }}
      />
    );
  return (
    <DrawingSticker
      kind={categoryDrawing[candidate.category]}
      maxWidth={maxWidth}
      maxHeight={maxHeight}
    />
  );
}

// Preserve the proportions of transparent closet photos in each slot. A full
// photo still uses the regular framed sticker and its normal fallback chain.
function ClosetArt({
  item,
  maxWidth,
  maxHeight,
  rotate,
}: {
  item: WardrobeItem;
  maxWidth: number;
  maxHeight: number;
  rotate: number;
}) {
  const { cutoutUri, fail } = useGarmentImages(item);
  if (!cutoutUri)
    return (
      <Sticker
        item={item}
        maxWidth={maxWidth}
        maxHeight={maxHeight}
        rotate={rotate}
      />
    );
  return (
    <Image
      accessible={false}
      source={{ uri: cutoutUri }}
      onError={fail(cutoutUri)}
      resizeMode="contain"
      style={{
        width: maxWidth,
        height: maxHeight,
        transform: [{ rotate: rotate + 'deg' }],
      }}
    />
  );
}
