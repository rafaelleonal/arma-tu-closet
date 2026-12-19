import { hangerPose } from './motion';
import React from 'react';
import { Circle, G, Path, Use } from 'react-native-svg';
import { useAtelierColors } from '../../theme/atelier';
const ShirtDetails = React.memo(function ShirtDetails() {
  const c = useAtelierColors();
  return (
    <G fill={c.bright} stroke={c.line} strokeWidth={0.98}>
      <Use href="#ta-shirt" fill="url(#ta-silk)" />
      <Path d="M-14 24Q0 35 14 24L1 42Z" fill={c.metal} strokeWidth={0.65} />
      <Path
        d="M-13 21L-20 29L-10 48L-2 36L-14 23M14 21L20 29L12 47L1 36L14 23"
        fill={c.paper}
      />
      <Path d="M-14 24Q-1 16 14 24L12 29Q1 24-11 29Z" fill={c.bright} />
      <G fill="none" strokeWidth={0.72}>
        <Path d="M-3 38L-2 143M3 38L4 144M-45 36Q-33 46-34 74M45 36Q34 45 34 70M-56 118L-42 122M43 121L57 119M10 54H28V72L19 77L10 72Z" />
        <Path
          d="M10 58H28M-48 44Q-42 50-41 69M-42 118L-46 97M54 112L47 118M-33 129Q-20 144 1 140Q20 142 35 133M-35 125Q-26 110-29 86M32 106Q26 78 29 63"
          opacity={0.53}
        />
      </G>
      <Path d="M.6 44L.8 133" strokeDasharray=".6 13" strokeWidth={1.9} />
    </G>
  );
});
const SlacksDetails = React.memo(function SlacksDetails() {
  const c = useAtelierColors();
  return (
    <G fill={c.bright} stroke={c.line} strokeWidth={0.98}>
      <Use href="#ta-slacks" fill="url(#ta-silk)" />
      <G strokeWidth={0.8} fill="none">
        <Path d="M-36 55L36 55M-33 140L33 140M-3 55L-6 146M2 55L4 146M-33 73Q-23 65-24 56M35 73Q26 65 26 56" />
        <Path
          d="M-14 58L-14 132M15 57L14 130M-29 60L-25 74M0 55V77M27 61L25 73M-33 135L33 135"
          opacity={0.5}
        />
        <Path d="M-31 49H33" strokeDasharray="1.2 2.4" />
      </G>
      <Path d="M-24 44h5v14h-5zM18 44h5v14h-5z" fill="url(#ta-pole)" />
      <Circle cx={0} cy={50} r={1.8} />
    </G>
  );
});
const CoatDetails = React.memo(function CoatDetails() {
  const c = useAtelierColors();
  return (
    <G fill={c.bright} stroke={c.line} strokeWidth={0.98}>
      <Use href="#ta-coat" fill="url(#ta-silk)" />
      <Path
        d="M-13 22L1 88L15 22Q-2 14-13 22Z"
        fill={c.rule}
        fillOpacity={0.25}
      />
      <Path
        d="M-15 22L-26 37L-20 39L-28 43Q-7 72 3 95L-2 74L-12 23ZM14 22L26 37L20 39L28 42Q11 67 0 85L6 54Z"
        fill={c.bright}
        fillOpacity={0.48}
      />
      <Path
        d="M-13 23L4 94L3 134Q3 139 1 141M14 23L1 77M-47 38Q-33 45-33 72M47 39Q33 47 33 73M-31 102L-11 105L-12 111L-31 109ZM11 104L31 102L31 108L11 111ZM14 61L29 58V61L14 64Z"
        fill="none"
        strokeWidth={0.78}
      />
      <Path
        d="M-43 47Q-36 55-42 90M49 46Q42 61 46 85M28 72L23 95M-24 64L-16 98M-45 128L-49 127L-59 127M46 132L60 129"
        fill="none"
        opacity={0.45}
        strokeWidth={0.7}
      />
      <Circle cx={0} cy={98} r={1.65} />
      <Circle cx={0} cy={117} r={1.65} />
      <Path
        d="M-50 134L-49 122M51 132L49 120"
        strokeDasharray="1 3"
        strokeWidth={1.6}
      />
    </G>
  );
});

const garments = [
  { id: '#ta-shirt', color: 'bluecloth', Details: ShirtDetails },
  { id: '#ta-slacks', color: 'trouser', Details: SlacksDetails },
  { id: '#ta-coat', color: 'linen', Details: CoatDetails },
] as const;

export function Hangers({ time, pair }: { time: number; pair: boolean }) {
  const c = useAtelierColors();
  return (
    <>
      {garments.map(({ id, color, Details }, i) => {
        if (pair && i === 1) return null;
        const pose = hangerPose(time, i);
        return (
          <G key={id} transform={pose.hook}>
            <G opacity={pose.light}>
              <Circle r={11} fill={c.signal} opacity={0.2} />
              <Circle
                r={11}
                fill="none"
                stroke={c.signal}
                strokeWidth={1.25}
                opacity={0.77}
              />
              <Circle
                r={11 + 38 * pose.pulse}
                fill="none"
                stroke={c.signal}
                strokeWidth={0.85}
                opacity={(1 - pose.pulse) * 0.46}
              />
            </G>
            <G transform={pose.fabric}>
              <Use href="#ta-wire" />
              <Use
                href={id}
                fill={c.bright}
                stroke={c.line}
                strokeWidth={0.98}
              />
              <Use href={id} fill={c[color]} opacity={pose.color} />
              <Details />
            </G>
          </G>
        );
      })}
    </>
  );
}
