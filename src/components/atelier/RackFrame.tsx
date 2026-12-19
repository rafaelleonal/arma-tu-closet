import React from 'react';
import {
  Defs,
  Ellipse,
  G,
  LinearGradient,
  Path,
  RadialGradient,
  Rect,
  Stop,
  Use,
} from 'react-native-svg';
import { useAtelierColors } from '../../theme/atelier';
export const RackPaint = React.memo(function RackPaint() {
  const c = useAtelierColors();
  return (
    <Defs>
      <RadialGradient id="floor-light" cx="50%" cy="50%" rx="50%" ry="50%">
        <Stop offset={0} stopColor={c.shadow} />
        <Stop offset={1} stopColor={c.shadow} stopOpacity={0} />
      </RadialGradient>
      <LinearGradient id="ta-steel" x2="0%" y2="100%" x1="0%" y1="0%">
        <Stop offset={0} stopColor={c.bright} />
        <Stop offset={0.25} stopColor={c.bright} />
        <Stop offset={0.48} stopColor={c.silver} />
        <Stop offset={1} stopColor={c.metal} />
      </LinearGradient>
      <LinearGradient id="ta-pole" x1="0%" y1="0%" x2="100%" y2="0%">
        <Stop offset={0} stopColor={c.metal} />
        <Stop offset={0.32} stopColor={c.bright} />
        <Stop offset={0.5} stopColor={c.bright} />
        <Stop offset={1} stopColor={c.metal} />
      </LinearGradient>
      <LinearGradient id="ta-silk" x1="0%" x2="100%" y1="0%" y2="19%">
        <Stop offset={0} stopColor={c.shadow} stopOpacity={0.19} />
        <Stop offset={0.16} stopColor={c.shadow} stopOpacity={0} />
        <Stop offset={0.26} stopColor={c.shadow} stopOpacity={0.09} />
        <Stop offset={0.33} stopColor={c.shadow} stopOpacity={0} />
        <Stop offset={0.62} stopColor={c.shadow} stopOpacity={0} />
        <Stop offset={0.77} stopColor={c.shadow} stopOpacity={0.09} />
        <Stop offset={0.84} stopColor={c.shadow} stopOpacity={0} />
        <Stop offset={1} stopColor={c.shadow} stopOpacity={0.13} />
      </LinearGradient>
    </Defs>
  );
});
export const RackFrame = React.memo(function RackFrame() {
  const c = useAtelierColors();
  return (
    <G>
      <Defs>
        <G id="ta-foot" stroke={c.rule} strokeWidth={0.82}>
          <Path
            d="M-43 13L36-14"
            transform="translate(0 6)"
            stroke={c.shadow}
            strokeOpacity={0.24}
            strokeWidth={7}
          />
          <Path
            d="M-43 12L35-15Q40-16 40-12L40-10Q40-8 36-7L-41 20Q-46 20-46 16Q-46 13-43 12Z"
            fill="url(#ta-steel)"
          />
          <Path d="M-45 17L38-11" fill="none" opacity={0.34} />
          <Ellipse cx={-42} cy={16} rx={4} ry={4.25} fill={c.paper} />
          <Ellipse
            cx={-42}
            cy={16}
            rx={1.5}
            ry={1.7}
            fill={c.metal}
            strokeWidth={0.5}
          />
          <Path d="M-5 0L-5-7Q0-10 5-7V0C5 4-5 4-5 0Z" fill="url(#ta-pole)" />
          <Ellipse cy={-7} rx={5} ry={1.9} fill={c.silver} />
        </G>
        <Path id="ta-hook" d="M-6 2C-10-7-3-11 3-8C8-6 8 0 4 5Q0 9 0 14V21" />
        <Path
          id="ta-hanger"
          d="M0 17Q4 17 11 21L52 42Q58 46 54 50Q52 52 48 52H-48Q-58 52-55 44L-10 21Q-4 17 0 17Z"
        />
        <G id="ta-wire" stroke={c.rule} fill="none">
          <Use href="#ta-hook" strokeWidth={2.75} />
          <Use href="#ta-hook" stroke={c.bright} strokeWidth={1.25} />
          <Use href="#ta-hanger" strokeWidth={3.5} />
          <Use href="#ta-hanger" stroke={c.bright} strokeWidth={1.8} />
          <Rect
            x={-3}
            y={14.9}
            width={6}
            height={5.8}
            rx={1.6}
            fill="url(#ta-pole)"
            strokeWidth={0.7}
          />
        </G>
        <Path
          id="ta-shirt"
          d="M-15 23L-44 35C-48 36-50 39-51 48L-58 100L-57 118L-59 126L-45 130L-42 122L-39 117L-34 74L-32 85L-36 128C-38 141-18 146-3 144Q12 147 36 136L35 110L32 79L34 70L40 113L43 121L45 129L58 127L57 119L58 114L51 43Q51 38 44 35L14 23Z"
        />
        <Path
          id="ta-slacks"
          d="M-37 49Q-37 45-33 45L34 45Q39 45 39 51L33 147L-32 147L-35 125Z"
        />
        <Path
          id="ta-coat"
          d="M-13 23L-48 37C-53 39-54 45-55 56L-62 134L-46 138L-42 126L-33 72Q-28 87-32 101L-36 142Q-33 148-7 148Q-2 146 1 141Q5 148 13 148L36 145L34 119L30 90L33 73L40 115L46 138L62 135L57 77L54 47Q54 39 49 37L15 23Z"
        />
      </Defs>
      <G transform="translate(201 268) rotate(9)">
        <Ellipse rx={141} ry={18} fill="url(#floor-light)" opacity={0.19} />
        <Ellipse
          cy={-1}
          rx={119}
          ry={8}
          fill="url(#floor-light)"
          opacity={0.07}
        />
      </G>
      <Use href="#ta-foot" x={65} y={239} />
      <G stroke={c.rule} strokeWidth={0.78}>
        <Path d="M67 234L334 278L334 284L67 240Z" fill="url(#ta-steel)" />
        <Path d="M66 234L69 232L336 276L334 278Z" fill={c.bright} />
        <Path
          d="M61.6 231V43C61.6 30 68 24 78 25.5L323 65Q338.5 67 338.4 83V275Q335 278 331.6 275V83Q331.6 73 322 71.6L77 32Q68.4 31 68.4 43V231Q65 234 61.6 231Z"
          fill={c.silver}
        />
        <Path
          d="M65 231V44C65 33 69 28 77 29L323 68Q335 70 335 83V275"
          stroke={c.bright}
          strokeWidth={2.3}
          transform="translate(-.55 -1.2)"
          fill="none"
        />
        <Path
          d="M62 202q3.5 2 6.2 0M62 205q3.5 2 6.2 0M332 245q3 2 6 0M332 248q3 2 6 0"
          fill="none"
        />
        <Path d="M92 31.6L90.7 38M311 67L310 73.5" strokeOpacity={0.65} />
      </G>
      <Use href="#ta-foot" x={335} y={282} />
    </G>
  );
});
