import { useState } from 'react';
import { PanResponder } from 'react-native';

// A browser can also deliver a synthetic click after the drag ends.
function gestureGuard() {
  let until = 0;
  return {
    tap: (fn: () => void) => () => {
      if (Date.now() >= until) fn();
    },
    suppress: () => {
      until = Date.now() + 180;
    },
  };
}

/**
 * `alone` is for a picture with nothing to press under the finger: iOS only hands the drag over
 * when something took the touch at the start.
 */
export function useSwipe(move: (step: number) => void, alone = false) {
  const [guard] = useState(gestureGuard);
  const pan = PanResponder.create({
    onStartShouldSetPanResponder: () => alone,
    onMoveShouldSetPanResponder: (_, g) =>
      Math.abs(g.dx) > 10 && Math.abs(g.dx) > Math.abs(g.dy) * 1.4,
    onPanResponderRelease: (_, g) => {
      if (Math.abs(g.dx) <= 26 || Math.abs(g.dx) <= Math.abs(g.dy)) return;
      guard.suppress();
      move(g.dx < 0 ? 1 : -1);
    },
  });
  return { pan, tap: guard.tap };
}
