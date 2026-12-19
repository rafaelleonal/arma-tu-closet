import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Svg, {
  Defs,
  Ellipse,
  RadialGradient,
  Rect,
  Stop,
} from 'react-native-svg';
import type { WardrobeItem } from '../../domain';
import { useCopy } from '../../i18n';
import { Sticker } from '../Sticker';
import { stickerArt, tiltFor } from '../StickerAlbum';
import { StickerIn } from '../StickerIn';
import { useUI } from '../ui';

const GAP = 10;
/** Height of the lit stage each garment stands on. */
const STAGE = 110;
/** Stickers that land one by one when the showcase opens: about what fits on a screen. */
const LANDING = 8;

/**
 * Mi clóset as a showcase: three columns, each garment standing on its own soft light, in the
 * colors of the theme in use. The light is the theme's card color fading out; the floor is a
 * faint shadow of its ink.
 */
export function ShowcaseGrid({
  items,
  labelFor,
  onPress,
}: {
  items: WardrobeItem[];
  labelFor: (item: WardrobeItem) => string;
  onPress: (item: WardrobeItem) => void;
}) {
  const [width, setWidth] = useState(0);
  const columns = width < 288 ? 2 : 3;
  const cell = width ? Math.floor((width - GAP * (columns - 1)) / columns) : 0;
  return (
    <View
      onLayout={(event) => setWidth(event.nativeEvent.layout.width)}
      style={styles.grid}
    >
      {cell
        ? items.map((item, index) => (
            <ShowcaseItem
              key={item.id}
              item={item}
              width={cell}
              tilt={tiltFor(index)}
              order={index < LANDING ? index : undefined}
              label={labelFor(item)}
              onPress={() => onPress(item)}
            />
          ))
        : null}
    </View>
  );
}

function ShowcaseItem({
  item,
  width,
  tilt,
  order,
  label,
  onPress,
}: {
  item: WardrobeItem;
  width: number;
  tilt: number;
  order?: number;
  label: string;
  onPress: () => void;
}) {
  const { palette } = useUI();
  const t = useCopy();
  const sticker = (
    <Sticker
      item={item}
      maxWidth={Math.round(width * 0.85)}
      maxHeight={STAGE - 18}
      rotate={tilt}
    />
  );
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${label}${item.available ? '' : t.art.inLaundrySuffix}. ${stickerArt(t, item)}`}
      onPress={onPress}
      style={({ pressed }) => ({ width, opacity: pressed ? 0.75 : 1 })}
    >
      <View style={[styles.stage, { width }]}>
        <Spotlight id={item.id} width={width} />
        <View style={{ opacity: item.available ? 1 : 0.45 }}>
          {order === undefined ? (
            sticker
          ) : (
            <StickerIn order={order}>{sticker}</StickerIn>
          )}
        </View>
        {!item.available ? (
          <Text
            style={[
              styles.laundry,
              { color: palette.ink, backgroundColor: palette.floating },
            ]}
          >
            {t.art.laundry}
          </Text>
        ) : null}
      </View>
      {/* Two lines: similar names often differ only at the end. */}
      <Text numberOfLines={2} style={[styles.name, { color: palette.ink }]}>
        {item.name}
      </Text>
    </Pressable>
  );
}

/** Soft light from above and a shadow on the floor, drawn once per garment. */
function Spotlight({ id, width }: { id: string; width: number }) {
  const { palette } = useUI();
  const light = `light-${id}`;
  const floor = `floor-${id}`;
  return (
    <Svg
      width={width}
      height={STAGE}
      style={StyleSheet.absoluteFill}
      aria-hidden
      pointerEvents="none"
    >
      <Defs>
        <RadialGradient id={light} cx="50%" cy="0%" rx="46%" ry="90%">
          <Stop offset="0" stopColor={palette.white} stopOpacity={0.9} />
          <Stop offset="0.5" stopColor={palette.white} stopOpacity={0.35} />
          <Stop offset="0.92" stopColor={palette.white} stopOpacity={0} />
        </RadialGradient>
        <RadialGradient id={floor} cx="50%" cy="50%" rx="50%" ry="50%">
          <Stop offset="0" stopColor={palette.ink} stopOpacity={0.16} />
          <Stop offset="1" stopColor={palette.ink} stopOpacity={0} />
        </RadialGradient>
      </Defs>
      <Rect width={width} height={STAGE} fill={`url(#${light})`} />
      <Ellipse
        cx={width / 2}
        cy={STAGE - 10}
        rx={width * 0.3}
        ry={9}
        fill={`url(#${floor})`}
      />
    </Svg>
  );
}

const styles = StyleSheet.create({
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    columnGap: GAP,
    rowGap: 16,
    paddingTop: 10,
  },
  stage: {
    height: STAGE,
    alignItems: 'center',
    justifyContent: 'flex-end',
    paddingBottom: 14,
  },
  laundry: {
    position: 'absolute',
    bottom: 4,
    fontSize: 10,
    borderRadius: 8,
    paddingHorizontal: 6,
    paddingVertical: 2,
    overflow: 'hidden',
  },
  name: { fontSize: 13, lineHeight: 17, textAlign: 'center', marginTop: 6 },
});
