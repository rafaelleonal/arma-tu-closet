import React from 'react';
import { View, Image } from 'react-native';
import type { HairId } from '../../domain/hair';
export function Portrait({ id, size }: { id: HairId; size: number }) {
  const index = Number(id.slice(1)) - 1;
  return (
    <View
      accessibilityElementsHidden
      pointerEvents="none"
      style={{
        width: size,
        height: size,
        overflow: 'hidden',
        borderRadius: 16,
      }}
    >
      <Image
        accessible={false}
        resizeMode="stretch"
        source={
          id[0] === 'M'
            ? require('../../../assets/hair/M.jpg')
            : require('../../../assets/hair/F.jpg')
        }
        style={{
          position: 'absolute',
          width: size * 4,
          height: size * 3,
          left: -(index % 4) * size,
          top: -Math.floor(index / 4) * size,
        }}
      />
    </View>
  );
}
