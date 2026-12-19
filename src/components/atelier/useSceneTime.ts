import { useEffect, useState } from 'react';
import { AppState } from 'react-native';
import { useFeedback } from '../Feedback';

/** Seconds on the drawing's timeline. Only the last light pass can replay.
 * There are no frame callbacks in the gap or while the app is inactive. */
export function useSceneTime(duration: number, repeatDuration?: number) {
  const { reduceMotion } = useFeedback();
  const [time, setTime] = useState(0);
  useEffect(() => {
    if (reduceMotion) return;
    let frame: number;
    let timer: ReturnType<typeof setTimeout>;
    let elapsed = 0;
    let end = duration;
    function stop() {
      cancelAnimationFrame(frame);
      clearTimeout(timer);
    }
    function start() {
      if (elapsed === end) {
        if (repeatDuration !== undefined)
          timer = setTimeout(() => {
            elapsed = duration;
            end = duration + repeatDuration;
            start();
          }, 4800);
        return;
      }
      const origin = performance.now() - elapsed * 1000;
      function tick() {
        const now = (performance.now() - origin) / 1000;
        if (now - elapsed >= 1 / 32 || now >= end) {
          elapsed = Math.min(now, end);
          setTime(elapsed);
        }
        if (elapsed < end) frame = requestAnimationFrame(tick);
        else start();
      }
      frame = requestAnimationFrame(tick);
    }
    if (AppState.currentState === 'active') start();
    const subscription = AppState.addEventListener('change', (state) => {
      stop();
      if (state === 'active') start();
    });
    return () => {
      stop();
      subscription.remove();
    };
  }, [duration, repeatDuration, reduceMotion]);
  return reduceMotion ? duration : time;
}
