import { getTheme, type ThemeId, type Palette } from './palettes';

/** Local calendar key, never a UTC timestamp. */
export function christmasActive(day: string, enabled = true) {
  const date = day.slice(5);
  return enabled && date >= '12-01' && date <= '12-25';
}

/** Keep the chosen theme, including its contrast and dark mode, underneath the festive accents. */
export function christmasPalette(id: ThemeId): Palette {
  const base = getTheme(id);
  if (id === 'linen')
    return {
      ...base,
      green: '#235840',
      rust: '#883317',
      stickerMark: '#883317',
    };
  if (id === 'midnight')
    return {
      ...base,
      paper: '#172440',
      white: '#202f4a',
      wash: '#253550',
      rust: '#ffe4b6',
      green: '#a9debf',
      art: '#21324c',
    };
  return {
    ...base,
    ...(id === 'mist'
      ? {
          paper: '#F9F5EC',
          ink: '#1D2D55',
          muted: '#5A5D6C',
          wash: '#F2EADB',
          art: '#F3EADB',
          sand: '#ECE4D5',
        }
      : {}),
    green: '#235840',
    rust: '#A12236',
    stickerMark: '#A12236',
  };
}
