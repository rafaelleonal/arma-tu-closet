import { useEffect, useEffectEvent, useRef, useState } from 'react';
import { deviceLocationSupported, findDeviceCity } from './deviceLocation';
import type { WeatherLocation } from './types';

/**
 * Finds the city for automatic weather without being asked, once per launch and only while Hoy is
 * in view. The system's permission sheet can appear this way a single time: after any answer, the
 * app only asks again from «Usar mi ubicación».
 */
export function useDeviceCity(
  needed: boolean,
  language: string | undefined,
  onFound: (location: WeatherLocation) => void,
) {
  const [locating, setLocating] = useState(false);
  const tried = useRef(false);
  const locate = useEffectEvent(async (signal: AbortSignal) => {
    setLocating(true);
    try {
      const result = await findDeviceCity(signal, language, true);
      if (!signal.aborted && result.status === 'found')
        onFound(result.location);
    } catch {
      // Hoy already says that the city is missing and offers to choose it.
    } finally {
      setLocating(false);
    }
  });
  useEffect(() => {
    if (!needed || !deviceLocationSupported || tried.current) return;
    tried.current = true;
    let finished = false;
    const controller = new AbortController();
    void locate(controller.signal).finally(() => {
      finished = true;
    });
    return () => {
      controller.abort();
      // Leaving Hoy halfway is not an answer: try again on the way back.
      if (!finished) tried.current = false;
    };
  }, [needed]);
  return locating;
}
