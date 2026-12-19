import React from 'react';
import {
  ClipPath,
  Defs,
  Ellipse,
  G,
  LinearGradient,
  Path,
  RadialGradient,
  Stop,
  Use,
} from 'react-native-svg';
import { useAtelierColors } from '../../theme/atelier';
const glass = 'M106 273V119A94 94 0 0 1 294 119V273Q200 281 106 273Z';
export const MirrorFrame = React.memo(function MirrorFrame() {
  const c = useAtelierColors();
  return (
    <G>
      <Defs>
        <RadialGradient id="floor-light" cx="50%" cy="50%" rx="50%" ry="50%">
          <Stop offset={0} stopColor={c.shadow} />
          <Stop offset={1} stopColor={c.shadow} stopOpacity={0} />
        </RadialGradient>

        <LinearGradient id="tm-glass" x1="14%" x2="82%" y1="0%" y2="100%">
          <Stop offset={0} stopColor={c.glass} />
          <Stop offset={0.38} stopColor={c.bright} />
          <Stop offset={0.75} stopColor={c.paper} />
          <Stop offset={1} stopColor={c.silver} />
        </LinearGradient>
        <LinearGradient id="tm-rim" x1="0%" y1="0%" x2="100%" y2="0%">
          <Stop offset={0} stopColor={c.metal} />
          <Stop offset={0.16} stopColor={c.bright} />
          <Stop offset={0.43} stopColor={c.metal} />
          <Stop offset={0.71} stopColor={c.bright} />
          <Stop offset={1} stopColor={c.metal} />
        </LinearGradient>
        <LinearGradient id="tm-ghost" x2="0%" y2="100%" x1="0%" y1="0%">
          <Stop offset={0} stopColor={c.ghost} />
          <Stop offset={0.5} stopColor={c.ghost} />
          <Stop offset={0.87} stopColor={c.ghost} stopOpacity={0.26} />
          <Stop offset={1} stopColor={c.ghost} stopOpacity={0} />
        </LinearGradient>
        <LinearGradient id="tm-glint" x2="100%" y2="0%" x1="0%" y1="0%">
          <Stop offset={0} stopColor="white" stopOpacity={0} />
          <Stop offset={0.48} stopColor="white" stopOpacity={0.32} />
          <Stop offset={0.5} stopColor="white" stopOpacity={0.06} />
          <Stop offset={0.57} stopColor="white" stopOpacity={0.11} />
          <Stop offset={0.62} stopColor="white" stopOpacity={0.46} />
          <Stop offset={1} stopColor="white" stopOpacity={0} />
        </LinearGradient>
        <LinearGradient id="tm-reveal" x1="0%" y1="0%" x2="0%" y2="100%">
          <Stop offset={0} stopColor="white" />
          <Stop offset={0.82} stopColor="white" />
          <Stop offset={1} stopColor="white" stopOpacity={0} />
        </LinearGradient>
        <Path
          id="tm-outer"
          d="M100 279V119A100 100 0 0 1 300 119V279Q200 288 100 279Z"
        />
        <Path id="tm-inner" d={glass} />
        <ClipPath id="tm-window">
          <Path d={glass} />
        </ClipPath>
      </Defs>
      <Ellipse
        cx={200}
        cy={291}
        rx={123}
        ry={16}
        fill="url(#floor-light)"
        fillOpacity={0.24}
      />
      <Ellipse
        cx={200}
        cy={290}
        rx={103}
        ry={4}
        fill="url(#floor-light)"
        fillOpacity={0.11}
      />
      <G stroke={c.rule} strokeWidth={0.85}>
        <Path
          d="M100 267L82 281Q82 287 89 284L104 274M300 267L317 281Q317 287 311 284L297 274"
          fill="url(#tm-rim)"
        />
        <Path
          d="M102 269V290Q104 294 108 290L109 271M298 269V290Q296 294 292 290L291 271"
          fill="url(#tm-rim)"
        />
        <Use href="#tm-outer" fill="url(#tm-rim)" />
        <Use href="#tm-inner" fill="url(#tm-glass)" strokeWidth={0.72} />
      </G>
      <G clipPath="url(#tm-window)">
        <Path
          d="M60 133L259-18H302L61 166ZM66 179L302 1L302 12L66 190Z"
          fill={c.bright}
          opacity={0.56}
        />
        <Ellipse
          cx={200}
          cy={261}
          rx={67}
          ry={7}
          fill="url(#floor-light)"
          opacity={0.14}
        />
      </G>
    </G>
  );
});
