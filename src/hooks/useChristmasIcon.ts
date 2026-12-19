import { useEffect, useState } from 'react';
import { AppState } from 'react-native';
import { setChristmasIcon } from '../../modules/theme-ink/index';

/** A change can present a system alert. Serialize requests, including a quick opt-out. */
let pending = Promise.resolve();
export function useChristmasIcon(desired: boolean | undefined) {
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    if (desired === undefined || !setChristmasIcon) return;
    const apply = setChristmasIcon;
    let current = true;
    const sync = () => {
      pending = pending.then(async () => {
        if (!current || AppState.currentState !== 'active') return;
        const ok = await apply(desired).catch(() => false);
        if (current) setFailed(!ok);
      });
    };
    sync();
    const sub = AppState.addEventListener('change', (state) => {
      if (state === 'active') sync();
    });
    return () => {
      current = false;
      sub.remove();
    };
  }, [desired]);
  return failed;
}
