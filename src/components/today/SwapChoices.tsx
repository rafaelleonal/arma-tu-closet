import React, { useRef, useEffect } from 'react';
import {
  ScrollView,
  Pressable,
  View,
  type ScrollViewInstance,
} from 'react-native';
import type { WardrobeItem } from '../../domain';
import { colorName, useCopy } from '../../i18n';
import { Sticker, STICKER_PAPER } from '../Sticker';
import { stickerArt } from '../StickerAlbum';
import { WardrobeIcon } from '../WardrobeIcon';
import { useUI } from '../ui';
import { useFeedback } from '../Feedback';

export function SwapChoices({
  order,
  current,
  cell,
  height,
  change,
}: {
  order: WardrobeItem[];
  current?: WardrobeItem;
  cell: number;
  height: number;
  change: (id: string) => void;
}) {
  const t = useCopy();
  const { palette: p } = useUI();
  const { reduceMotion } = useFeedback();
  const scroll = useRef<ScrollViewInstance>(null);
  const index = order.findIndex((item) => item.id === current?.id);
  useEffect(() => {
    if (order.length > 5)
      scroll.current?.scrollTo({
        x: Math.max(0, index - 2) * (cell + 7),
        animated: !reduceMotion,
      });
  }, [index, order.length, cell, reduceMotion]);
  return (
    <ScrollView
      ref={scroll}
      horizontal
      showsHorizontalScrollIndicator={false}
      style={{ flexGrow: 0 }}
      contentContainerStyle={{
        paddingHorizontal: 18,
        paddingTop: 10,
        gap: 7,
      }}
    >
      {order.map((item) => {
        const selected = item.id === current?.id;
        return (
          <Pressable
            key={item.id}
            onPress={() => change(item.id)}
            accessibilityRole="button"
            aria-pressed={selected}
            accessibilityState={{ selected }}
            accessibilityLabel={[
              t.swap.swapFor(item.name),
              t.list(item.colors.map((id) => colorName(t, id))),
              stickerArt(t, item),
            ].join('. ')}
            style={{
              width: cell,
              height,
              borderRadius: 16,
              alignItems: 'center',
              justifyContent: 'center',
              // Light on every theme: at this size a sticker has no border of its own.
              backgroundColor: STICKER_PAPER,
              borderWidth: 2,
              borderColor: selected ? p.rust : STICKER_PAPER,
            }}
          >
            <Sticker
              item={item}
              maxWidth={cell - 9}
              maxHeight={height - 10}
              rotate={0}
            />
            {selected && (
              <View
                style={{
                  position: 'absolute',
                  right: -5,
                  top: -10,
                  padding: 3,
                  backgroundColor: p.rust,
                  borderRadius: 16,
                  borderWidth: 2,
                  borderColor: p.paper,
                }}
              >
                <WardrobeIcon name="check" size={14} color={p.paper} />
              </View>
            )}
          </Pressable>
        );
      })}
    </ScrollView>
  );
}
