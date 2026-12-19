import { requireOptionalNativeModule } from 'expo';

const native = requireOptionalNativeModule<{
  prepare: (accent: string, duration: number) => Promise<void>;
  stop: () => Promise<void>;
  setChristmasIcon?: (enabled: boolean) => Promise<boolean>;
}>('ThemeInk');

export const hasInk = !!native;
export const setChristmasIcon = native?.setChristmasIcon;

export function revealTheme(accent: string, apply: () => void) {
  if (!native) return apply();
  // The old frame must be in place before React changes the palette.
  void native.prepare(accent, 850).then(apply, apply);
}

export function stopInk() {
  void native?.stop().catch(() => {});
}
