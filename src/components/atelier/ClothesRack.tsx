import React from 'react';
import Svg, { Ellipse, G } from 'react-native-svg';
import { useAtelierColors } from '../../theme/atelier';
import { Hangers } from './Hangers';
import { focusAt, smooth } from './motion';
import { RackPaint, RackFrame } from './RackFrame';
import { useSceneTime } from './useSceneTime';

export function ClothesRack({ pair }: { pair: boolean }) {
  const c = useAtelierColors();
  const t = useSceneTime(2.5) * 1.84;
  const focus = smooth(t / 0.8) - smooth((t - 3.65) / 0.95);
  const scan = smooth(t / 1.35);
  return (
    <Svg
      width="100%"
      height="100%"
      viewBox="0 0 400 320"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <RackPaint />
      <G transform={focusAt(155, 1 + 0.035 * focus)}>
        <RackFrame />
        {scan < 1 && (
          <G
            fill="none"
            stroke={c.signal}
            strokeWidth={0.7}
            opacity={0.18 * Math.sin(Math.PI * scan)}
            transform={focusAt(147, 0.58 + 0.94 * scan)}
          >
            <Ellipse cx={200} cy={147} rx={65} ry={60} />
            <Ellipse cx={200} cy={147} rx={103} ry={95} />
            <Ellipse cx={200} cy={147} rx={142} ry={131} />
          </G>
        )}
        <Hangers time={t} pair={pair} />
      </G>
    </Svg>
  );
}
