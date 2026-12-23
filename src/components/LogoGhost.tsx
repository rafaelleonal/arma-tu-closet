import React from 'react';
import Svg, {
  Defs,
  Ellipse,
  LinearGradient,
  Path,
  Stop,
} from 'react-native-svg';
import { useTheme, type Palette } from '../theme/ThemeProvider';
import { Tenue } from './Tenue';

/** The app icon's ghost, in the theme's accent, fading out towards the bottom. */
export function LogoGhost({
  size,
  theme,
}: {
  size: number;
  /** To draw it in another theme's colors, out of season too. */
  theme?: Palette;
}) {
  const { palette: current, christmas } = useTheme();
  if (christmas && !theme) return <Tenue size={size} />;
  const palette = theme ?? current;
  // On web the id is shared by the whole page, and each color needs its own.
  const fade = `ghost-fade-${palette.rust.slice(1)}`;
  return (
    <Svg
      width={size}
      height={size * 1.18}
      viewBox="282 250 460 650"
      aria-hidden
    >
      <Defs>
        <LinearGradient
          id={fade}
          gradientUnits="userSpaceOnUse"
          x1="0"
          y1="250"
          x2="0"
          y2="900"
        >
          <Stop offset="0" stopColor={palette.rust} />
          <Stop offset="0.5" stopColor={palette.rust} />
          <Stop offset="1" stopColor={palette.rust} stopOpacity={0} />
        </LinearGradient>
      </Defs>
      <Path
        d="M282 900 L282 520 C282 370 380 250 512 250 C644 250 742 370 742 520 L742 900 Z"
        fill={`url(#${fade})`}
      />
      <Ellipse cx={456} cy={500} rx={30} ry={50} fill={palette.paper} />
      <Ellipse cx={568} cy={500} rx={30} ry={50} fill={palette.paper} />
    </Svg>
  );
}
