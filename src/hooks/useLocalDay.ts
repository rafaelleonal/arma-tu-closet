import { useEffect, useState } from 'react';
import { AppState } from 'react-native';
import { localDateKey, msUntilNextLocalDay } from '../domain';

/**
 * Today's local date, `YYYY-MM-DD`. It turns at midnight while the app stays open and is read
 * again whenever the app comes back to the foreground.
 */
export function useLocalDay(): string {
  const [today, setToday] = useState(() => localDateKey(new Date()));
  useEffect(() => {
    const refresh = () => setToday(localDateKey(new Date()));
    // A little past midnight, so the new date is already the local one.
    const timer = setTimeout(refresh, msUntilNextLocalDay(new Date()) + 1000);
    const subscription = AppState.addEventListener('change', (state) => {
      if (state === 'active') refresh();
    });
    return () => {
      clearTimeout(timer);
      subscription.remove();
    };
  }, [today]);
  return today;
}
