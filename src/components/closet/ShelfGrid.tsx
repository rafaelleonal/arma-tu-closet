import React, { useState } from 'react';
import {
  View,
  Text,
  Pressable,
  Animated,
  useWindowDimensions,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { Category, WardrobeItem } from '../../domain';
import { useCopy } from '../../i18n';
import { useUI } from '../ui';
import { Sticker } from '../Sticker';
import { WardrobeIcon } from '../WardrobeIcon';
import { useArrival } from '../onboarding/motion';
import { shelfGroups } from './shelfGroups';

export function ShelfGrid({
  groups,
  open,
}: {
  groups: ReturnType<typeof shelfGroups>;
  open: (c: Category) => void;
}) {
  const [width, measure] = useState(0);
  const { height } = useWindowDimensions();
  const safe = useSafeAreaInsets();
  const w = Math.max(0, Math.floor((width - 12) / 2));
  const h = Math.max(
    144,
    Math.min(286, (height - safe.top - safe.bottom - 307) / 2),
  );
  return (
    <View
      onLayout={(e) => measure(e.nativeEvent.layout.width)}
      style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 12 }}
    >
      {w > 0 &&
        groups.map(({ category, items }, i) => (
          <Shelf
            key={category}
            items={items}
            category={category}
            width={w}
            height={h}
            index={i}
            open={() => open(category)}
          />
        ))}
    </View>
  );
}
function Shelf({
  items,
  category,
  width,
  height,
  index,
  open,
}: {
  items: WardrobeItem[];
  category: Category;
  width: number;
  height: number;
  index: number;
  open: () => void;
}) {
  const t = useCopy();
  const { palette: p } = useUI();
  const cue = useArrival(category, 375, index * 48);
  const pair = items.slice(0, 2);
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
        accessibilityLabel={
          t.categories[category] + ', ' + t.closet.itemCount(items.length)
        }
        onPress={open}
        style={({ pressed }) => ({
          minHeight: height,
          backgroundColor: p.white,
          borderRadius: 24,
          padding: 12,
          opacity: pressed ? 0.78 : 1,
        })}
      >
        <View
          pointerEvents="none"
          style={{
            height: height - 58,
            justifyContent: 'center',
            alignItems: 'center',
            marginTop: 7,
          }}
        >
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
                        pair.length === 1 ? 0 : (k === 0 ? 1 : -1) * 6,
                    },
                  ],
                }}
              >
                <Sticker
                  item={item}
                  maxWidth={width * (pair.length > 1 ? 0.57 : 0.76)}
                  maxHeight={height - 77}
                  rotate={pair.length === 1 ? 0 : k === 0 ? 7 : -8}
                />
              </View>
            ))
            .reverse()}
        </View>
        <View
          style={{
            position: 'absolute',
            right: 10,
            top: 10,
            paddingHorizontal: 7,
            minWidth: 24,
            height: 24,
            borderRadius: 14,
            justifyContent: 'center',
            backgroundColor: p.art,
          }}
        >
          <Text
            style={{
              textAlign: 'center',
              fontSize: 12,
              color: p.muted,
              fontWeight: '600',
            }}
          >
            {items.length}
          </Text>
        </View>
        <View
          style={{
            flexDirection: 'row',
            gap: 3,
            alignItems: 'center',
            justifyContent: 'space-between',
            marginTop: 4,
          }}
        >
          <Text
            style={{
              color: p.ink,
              fontSize: 15,
              fontWeight: '600',
              flexShrink: 1,
            }}
          >
            {t.closet.shelves[category]}
          </Text>
          <WardrobeIcon name="next" size={15} color={p.muted} />
        </View>
      </Pressable>
    </Animated.View>
  );
}
