import React from 'react';
import Svg, {
  Defs,
  Ellipse,
  LinearGradient,
  Path,
  Stop,
} from 'react-native-svg';
import { useTheme } from '../theme/ThemeProvider';

/** The ghost of the app icon, drawn with the theme's text color so it sits on any paper. */
export function AppLogo({ size = 44 }: { size?: number }) {
  const { palette } = useTheme();
  return (
    <Svg
      width={size}
      height={size}
      viewBox="187 250 650 650"
      accessible={false}
    >
      <Defs>
        <LinearGradient
          id="app-logo-fade"
          gradientUnits="userSpaceOnUse"
          x1={0}
          y1={250}
          x2={0}
          y2={900}
        >
          <Stop offset={0} stopColor={palette.ink} />
          <Stop offset={0.5} stopColor={palette.ink} />
          <Stop offset={1} stopColor={palette.ink} stopOpacity={0} />
        </LinearGradient>
      </Defs>
      <Path
        d="M282 900V520C282 370 380 250 512 250s230 120 230 270v380Z"
        fill="url(#app-logo-fade)"
      />
      <Ellipse cx={456} cy={500} rx={30} ry={50} fill={palette.paper} />
      <Ellipse cx={568} cy={500} rx={30} ry={50} fill={palette.paper} />
    </Svg>
  );
}
