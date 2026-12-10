import React, { useId } from 'react';
import type { GarmentKind } from '../domain';
import { TenueWardrobe } from './TenueWardrobe';
import { SceneLayers, type Scene } from './TenueScene';
import Svg, {
  Defs,
  Ellipse,
  LinearGradient,
  Path,
  Stop,
} from 'react-native-svg';
import { useTheme } from '../theme/ThemeProvider';

/** How Tenue looks at the person: the same ghost, with different eyes. */
export type TenueMood = 'neutral' | 'happy' | 'look' | 'wink';

const ARCH = 'V520C282 370 380 250 512 250s230 120 230 270';

function Eyes({ mood, color }: { mood: TenueMood; color: string }) {
  const arc = (x: number) => (
    <Path
      d={`M${x - 32} 512Q${x} 470 ${x + 32} 512`}
      fill="none"
      stroke={color}
      strokeWidth={24}
      strokeLinecap="round"
    />
  );
  const oval = (x: number, y: number) => (
    <Ellipse cx={x} cy={y} rx={30} ry={50} fill={color} />
  );
  if (mood === 'happy')
    return (
      <>
        {arc(456)}
        {arc(568)}
      </>
    );
  if (mood === 'wink')
    return (
      <>
        {arc(456)}
        {oval(568, 500)}
      </>
    );
  if (mood === 'look')
    return (
      <>
        {oval(472, 482)}
        {oval(584, 482)}
      </>
    );
  return (
    <>
      {oval(456, 500)}
      {oval(568, 500)}
    </>
  );
}

/**
 * Tenue, the ghost of the icon, who guides the person through the app. It takes the theme's
 * accent, so each theme has its own; its eyes take the paper. It fades toward the bottom.
 */
export function Tenue({
  kind,
  garmentColor,
  scene = kind === 'sunglasses' ? 'sun' : undefined,
  wardrobe = kind !== undefined || scene !== undefined,
  size = 44,
  mood = 'neutral',
}: {
  kind?: GarmentKind;
  garmentColor?: string;
  /** Reserve a stable frame while selecting or clearing a garment. */
  wardrobe?: boolean;
  scene?: Scene;
  size?: number;
  mood?: TenueMood;
}) {
  const { palette } = useTheme();
  // Keep the face unchanged and allow real fabric to fall below the original hem.
  const bottom = wardrobe ? 1050 : 900;
  // Several ghosts can share a screen: each gradient needs its own id.
  const fade = `tenue-${useId().replace(/[^A-Za-z0-9]/g, '')}`;
  return (
    <Svg
      width={size}
      height={size}
      viewBox={wardrobe ? '112 250 800 800' : '187 250 650 650'}
      aria-hidden={true}
    >
      <Defs>
        <LinearGradient
          id={fade}
          gradientUnits="userSpaceOnUse"
          x1={0}
          y1={250}
          x2={0}
          y2={bottom}
        >
          <Stop offset={0} stopColor={palette.rust} />
          <Stop offset={0.5} stopColor={palette.rust} />
          <Stop offset={1} stopColor={palette.rust} stopOpacity={0} />
        </LinearGradient>
      </Defs>
      <SceneLayers scene={scene}>
        <Path d={`M282 ${bottom}${ARCH}V${bottom}Z`} fill={`url(#${fade})`} />
        <Eyes mood={mood} color={palette.paper} />
        {kind && <TenueWardrobe color={garmentColor} kind={kind} />}
      </SceneLayers>
    </Svg>
  );
}
