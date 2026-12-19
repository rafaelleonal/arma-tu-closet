import React, { createContext, useContext, useMemo } from 'react';
import { StatusBar } from 'expo-status-bar';
import { christmasPalette } from './christmas';
import { getTheme, type Palette, type ThemeId } from './palettes';
export { THEME_OPTIONS, getTheme } from './palettes';
export type { Palette, ThemeId } from './palettes';

const ThemeContext = createContext<{
  palette: Palette;
  themeId: ThemeId;
  isDark: boolean;
  christmas: boolean;
  iconFailed: boolean;
}>({
  palette: getTheme('mist'),
  themeId: 'mist',
  isDark: false,
  christmas: false,
  iconFailed: false,
});

export function ThemeProvider({
  themeId,
  christmas = false,
  iconFailed = false,
  children,
}: {
  themeId: ThemeId;
  christmas?: boolean;
  iconFailed?: boolean;
  children: React.ReactNode;
}) {
  const theme = useMemo(
    () => ({
      palette: christmas ? christmasPalette(themeId) : getTheme(themeId),
      christmas,
      iconFailed,
      themeId,
      isDark: themeId === 'midnight',
    }),
    [themeId, christmas, iconFailed],
  );
  return (
    <ThemeContext.Provider value={theme}>
      {children}
      <StatusBar style={theme.isDark ? 'light' : 'dark'} />
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  return useContext(ThemeContext);
}

/** Match theme previews and transitions to the active seasonal treatment. */
export function useThemePalette() {
  return useTheme().christmas ? christmasPalette : getTheme;
}
