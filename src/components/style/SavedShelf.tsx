import React, { useState } from 'react';
import { Pressable, View } from 'react-native';
import type { Outfit } from '../../domain';
import { useCopy } from '../../i18n';
import { OutfitCollage } from '../OutfitCollage';
import { useUI } from '../ui';

export function SavedShelf({
  outfits,
  onOpen,
}: {
  outfits: Outfit[];
  onOpen: (outfit: Outfit) => void;
}) {
  const { palette: p } = useUI();
  const t = useCopy();
  const [width, set] = useState(0);
  const w = Math.floor((width - 12) / 2);
  return (
    <View
      onLayout={(e) => set(e.nativeEvent.layout.width)}
      style={{ flexDirection: 'row', gap: 12, flexWrap: 'wrap' }}
    >
      {w > 0 &&
        outfits.map((o) => (
          <Pressable
            key={o.id}
            accessibilityRole="button"
            accessibilityLabel={t.saved.open(
              o.items.map((i) => i.name).join(', '),
            )}
            onPress={() => onOpen(o)}
            style={{
              width: w,
              backgroundColor: p.white,
              borderRadius: 22,
              alignItems: 'center',
              padding: 8,
            }}
          >
            <OutfitCollage
              outfit={o}
              width={w - 16}
              height={Math.min(230, w * 1.15)}
            />
          </Pressable>
        ))}
    </View>
  );
}
