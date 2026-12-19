export const setChristmasIcon = undefined;

// Both the onboarding screen and the settings dialog participate in the
// browser's root transition. Only a deliberate selection starts one.
export const hasInk =
  typeof document !== 'undefined' && !!document.startViewTransition;
let active: ViewTransition | undefined;

export function stopInk() {
  active?.skipTransition();
}

function wave(t: number) {
  const w = innerWidth;
  const h = innerHeight;
  const radius = (Math.hypot(w, h) + 60) * (1 - (1 - t) ** 1.55) - 28;
  const amp = 18 * Math.sin(Math.PI * t ** 0.82);
  const points = ['100% 0'];
  for (let k = 0; k <= 96; k++) {
    const a = (k * Math.PI) / 192;
    const swell =
      0.8 * Math.sin(8 * a + 3 * t) + 0.39 * Math.cos(15 * a - 7 * t);
    const ripple =
      0.23 * Math.sin(27 * a + 9 * t) + 0.08 * Math.cos(44 * a - 8 * t);
    const r = Math.max(0, radius + amp * (swell + ripple));
    points.push(
      (w - Math.cos(a) * r).toFixed(1) +
        'px ' +
        (Math.sin(a) * r).toFixed(1) +
        'px',
    );
  }
  return 'polygon(' + points.join(',') + ')';
}

export function revealTheme(accent: string, apply: () => void) {
  if (!hasInk || matchMedia('(prefers-reduced-motion: reduce)').matches)
    return apply();
  stopInk();
  const style = document.createElement('style');
  style.textContent = `
    ::view-transition-old(root), ::view-transition-new(root) {
      animation: none; mix-blend-mode: normal;
    }
    ::view-transition-group(root) { filter: drop-shadow(0 0 6px ${accent}33); }
  `;
  document.head.appendChild(style);
  // The browser pauses animation frames during the old/new snapshot swap.
  // Commit the React state before it captures the new palette.
  const { flushSync } = require('react-dom') as {
    flushSync: (fn: () => void) => void;
  };
  const transition = document.startViewTransition(() => flushSync(apply));
  active = transition;
  void transition.ready
    .then(() => {
      if (transition !== active) return;
      document.documentElement.animate(
        Array.from({ length: 53 }, (_, i) => ({ clipPath: wave(i / 52) })),
        { duration: 850, pseudoElement: '::view-transition-new(root)' },
      );
    })
    .catch(() => {});
  void transition.finished
    .finally(() => {
      style.remove();
      if (active === transition) active = undefined;
    })
    .catch(() => {});
}
