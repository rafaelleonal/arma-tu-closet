import React from 'react';
import { Text, View, useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { WardrobeItem } from '../../domain';
import { FloatingCompanion } from '../Companion';
import { ModalScreen } from '../ModalHost';
import { Sticker } from '../Sticker';
import { useUI } from '../ui';
import { MainAction } from './Scene';
import { useViewsCopy } from './useViewsCopy';

export function Bought({
  item,
  onOutfit,
  onClose,
}: {
  item: WardrobeItem;
  /** Absent when there is not enough to put an outfit together. */
  onOutfit?: () => void;
  onClose: () => void;
}) {
  const insets = useSafeAreaInsets();
  const { height } = useWindowDimensions();
  const { palette: p } = useUI();
  const c = useViewsCopy().buy;
  return (
    <ModalScreen animation="fade" background={p.paper} onRequestClose={onClose}>
      <View
        style={{
          flex: 1,
          paddingTop: insets.top + 24,
          paddingBottom: insets.bottom + 16,
          paddingHorizontal: 24,
          gap: 14,
          alignItems: 'center',
          backgroundColor: p.paper,
        }}
      >
        <FloatingCompanion size={112} mood="happy" />
        <Text
          accessibilityRole="header"
          style={{
            color: p.ink,
            fontSize: 36,
            fontWeight: '600',
            letterSpacing: -1,
            textAlign: 'center',
          }}
        >
          {c.done}
        </Text>
        <Text
          accessibilityLiveRegion="polite"
          style={{
            color: p.muted,
            fontSize: 17,
            lineHeight: 23,
            textAlign: 'center',
          }}
        >
          {c.place[item.category]}
        </Text>
        <View style={{ flex: 1, justifyContent: 'center' }}>
          <Sticker
            item={item}
            maxWidth={240}
            maxHeight={Math.max(130, Math.min(300, height * 0.33))}
            rotate={3}
          />
        </View>
        <View style={{ alignSelf: 'stretch', gap: 8 }}>
          {onOutfit && (
            <MainAction icon="hanger" label={c.outfit} onPress={onOutfit} />
          )}
          <MainAction
            secondary={!!onOutfit}
            label={c.close}
            onPress={onClose}
          />
        </View>
      </View>
    </ModalScreen>
  );
}
