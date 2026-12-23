import React, { useState } from 'react';
import {
  View,
  Text,
  Pressable,
  Animated,
  useWindowDimensions,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { Category } from '../../domain';
import { useCopy } from '../../i18n';
import { useUI } from '../ui';
import { Sticker } from '../Sticker';
import { WardrobeIcon } from '../WardrobeIcon';
import { useArrival } from '../onboarding/motion';
import type { shelfGroups } from './shelfGroups';

type Groups = ReturnType<typeof shelfGroups>;

export function ShelfGrid({
  groups,
  open,
}: {
  groups: Groups;
  open: (c: Category) => void;
}) {
  const [width, measure] = useState(0);
  const { height } = useWindowDimensions();
  const safe = useSafeAreaInsets();
  const w = Math.floor((width - 10) / 2);
  const h = Math.max(
    86,
    Math.min(206, w * 1.13, (height - safe.top - safe.bottom - 400) / 2),
  );
  return (
    <View
      onLayout={(e) => measure(e.nativeEvent.layout.width)}
      style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}
    >
      {w > 0 &&
        groups.map((group, index) => (
          <Shelf
            key={group.category}
            group={group}
            width={w}
            height={h}
            index={index}
            open={() => open(group.category)}
          />
        ))}
    </View>
  );
}

function Shelf({
  group,
  width,
  height,
  index,
  open,
}: {
  group: Groups[number];
  width: number;
  height: number;
  index: number;
  open: () => void;
}) {
  const { category, items, available } = group;
  const t = useCopy();
  const { palette: p } = useUI();
  const cue = useArrival(category, 375, index * 48);
  const compact = category === 'accessory' || category === 'one-piece';
  const short = height < 132;
  const art = height - (short ? 54 : 70);
  const pair = items.slice(0, 2);
  const stock = t.closet.stock(available, items.length);
  const name =
    category === 'one-piece'
      ? t.categories[category]
      : t.closet.shelves[category];
  return (
    <Animated.View
      style={{
        width,
        opacity: cue,
        transform: [
          {
            translateY: cue.interpolate({
              inputRange: [0, 1],
              outputRange: [10, 0],
            }),
          },
        ],
      }}
    >
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={t.categories[category] + ', ' + stock}
        onPress={open}
        style={({ pressed }) => ({
          backgroundColor: p.white,
          opacity: pressed ? 0.78 : 1,
          borderRadius: compact ? 17 : 21,
          minHeight: compact ? (short ? 44 : 58) : height,
          paddingHorizontal: short ? 9 : 12,
          paddingVertical: short ? 6 : 10,
          flexDirection: compact ? 'row' : 'column',
          alignItems: compact ? 'center' : 'stretch',
          justifyContent: 'space-between',
          gap: short ? 2 : 4,
        })}
      >
        {!compact && (
          <View
            pointerEvents="none"
            style={{
              height: art,
              justifyContent: 'center',
              alignItems: 'center',
            }}
          >
            {!pair.length && (
              <WardrobeIcon name="hanger" size={36} color={p.muted} />
            )}
            {pair
              .map((item, k) => (
                <View
                  key={item.id}
                  style={{
                    position: 'absolute',
                    transform: [
                      {
                        translateX:
                          pair.length === 1
                            ? 0
                            : (k === 0 ? 1 : -1) * width * 0.14,
                      },
                      {
                        translateY:
                          pair.length === 1 ? 0 : (k === 0 ? 1 : -1) * 4,
                      },
                    ],
                  }}
                >
                  <Sticker
                    item={item}
                    maxWidth={width * (pair.length > 1 ? 0.5 : 0.76)}
                    maxHeight={art - 4}
                    rotate={pair.length === 1 ? 0 : k === 0 ? 7 : -8}
                  />
                </View>
              ))
              .reverse()}
          </View>
        )}
        <Text
          style={{
            fontSize: short ? 14 : compact ? 15 : 18,
            letterSpacing: -0.45,
            color: p.ink,
            fontWeight: '600',
            flexShrink: 1,
          }}
        >
          {name}
        </Text>
        <Text style={{ color: p.muted, fontSize: short ? 12 : 14 }}>
          {compact && available !== items.length
            ? `${available}/${items.length}`
            : compact
              ? available
              : stock}
        </Text>
      </Pressable>
    </Animated.View>
  );
}
