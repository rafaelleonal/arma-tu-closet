import React, { useId } from 'react';
import type { GarmentKind } from '../domain';
import { TenueWardrobe } from './TenueWardrobe';
import { SceneLayers, type Scene } from './TenueScene';
import Svg, {
  Defs,
  Ellipse,
  Image,
  LinearGradient,
  Path,
  Stop,
} from 'react-native-svg';
import { useTheme, type Palette } from '../theme/ThemeProvider';

/** How Tenue looks at the person: the same ghost, with different eyes. */
export type TenueMood = 'neutral' | 'happy' | 'look' | 'wink' | 'reading';

const ARCH = 'V520C282 370 380 250 512 250s230 120 230 270';

function ghostFrame(hat: boolean, wardrobe: boolean) {
  if (hat) return { viewBox: '107 97 810 810', bottom: 900 };
  return wardrobe
    ? { viewBox: '112 250 800 800', bottom: 1050 }
    : { viewBox: '187 250 650 650', bottom: 900 };
}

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
  const y = mood === 'reading' ? 537 : 500;
  return (
    <>
      {oval(456, y)}
      {oval(568, y)}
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
  festive,
  colors,
}: {
  kind?: GarmentKind;
  garmentColor?: string;
  /** Reserve a stable frame while selecting or clearing a garment. */
  wardrobe?: boolean;
  scene?: Scene;
  size?: number;
  mood?: TenueMood;
  festive?: boolean;
  /** Previous theme during the onboarding crossfade. */
  colors?: Pick<Palette, 'paper' | 'rust'>;
}) {
  const theme = useTheme();
  const hat = theme.christmas && (festive ?? !wardrobe);
  const palette =
    colors ??
    (hat
      ? { ...theme.palette, rust: theme.isDark ? '#FFF9EB' : '#1D2D55' }
      : theme.palette);
  // Keep the face unchanged and allow real fabric to fall below the original hem.
  const { bottom, viewBox } = ghostFrame(hat, wardrobe);
  // Several ghosts can share a screen: each gradient needs its own id.
  const fade = `tenue-${useId().replace(/[^A-Za-z0-9]/g, '')}`;
  return (
    <Svg width={size} height={size} viewBox={viewBox} aria-hidden={true}>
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
        {hat && (
          <Image
            href={require('../../assets/brand/nochebuena-hat.png')}
            x={224}
            y={70}
            width={672}
            height={420}
          />
        )}
        {kind && <TenueWardrobe color={garmentColor} kind={kind} />}
      </SceneLayers>
    </Svg>
  );
}
