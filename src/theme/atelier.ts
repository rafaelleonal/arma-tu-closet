import { useMemo } from 'react';
import { useTheme } from './ThemeProvider';

/** The fixtures and sample fabrics in the two waiting illustrations. */
export function useAtelierColors() {
  const { palette, isDark } = useTheme();
  return useMemo(
    () => ({
      paper: palette.paper,
      bright: palette.white,
      ghost: palette.rust,
      silver: palette.wash,
      metal: isDark ? '#444953' : '#C3C2BD',
      line: isDark ? '#D4D4D7' : '#505562',
      rule: isDark ? '#9FA6AF' : '#797C82',
      shadow: isDark ? '#000105' : '#222634',
      glass: isDark ? '#2D3542' : '#E5E6E5',
      bluecloth: isDark ? '#4F657B' : '#C1D1DF',
      trouser: isDark ? '#404453' : '#979FAE',
      linen: isDark ? '#876F53' : '#DDC9AE',
      signal: isDark ? '#97C9B6' : '#426F60',
      low: '#8E735B',
      mid: '#CDB69D',
      high: '#F2E4D0',
    }),
    [isDark, palette],
  );
}

/** Dark blue backdrop for the illuminated hair mirror in Midnight. */
export const mirrorNight = '#12182D';
