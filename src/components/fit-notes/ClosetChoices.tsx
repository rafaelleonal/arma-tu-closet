import React from 'react';
import { Pressable, Text, View } from 'react-native';
import type { WardrobeItem } from '../../domain';
import { Sticker } from '../Sticker';
import { useUI } from '../ui';
import { WardrobeIcon } from '../WardrobeIcon';

export function ClosetChoices({
  items,
  onPick,
}: {
  items: WardrobeItem[];
  onPick: (item: WardrobeItem) => void;
}) {
  const { palette: p } = useUI();
  return (
    <View style={{ gap: 4 }}>
      {items
        .filter((item) => !item.isDemo)
        .map((item) => (
          <Pressable
            key={item.id}
            accessibilityRole="button"
            accessibilityLabel={item.name}
            onPress={() => onPick(item)}
            style={({ pressed }) => ({
              flexDirection: 'row',
              alignItems: 'center',
              gap: 14,
              minHeight: 76,
              paddingVertical: 8,
              borderBottomWidth: 1,
              borderBottomColor: p.line,
              opacity: pressed ? 0.6 : 1,
            })}
          >
            <View
              accessible={false}
              accessibilityElementsHidden
              importantForAccessibility="no-hide-descendants"
              style={{
                width: 56,
                minHeight: 60,
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Sticker item={item} maxWidth={52} maxHeight={60} />
            </View>
            <Text
              style={{ flex: 1, color: p.ink, fontSize: 17, lineHeight: 23 }}
            >
              {item.name}
            </Text>
            <WardrobeIcon name="next" color={p.muted} size={16} />
          </Pressable>
        ))}
    </View>
  );
}
