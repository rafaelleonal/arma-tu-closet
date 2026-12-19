function clamp(x: number) {
  return Math.min(1, Math.max(0, x));
}

export function smooth(value: number) {
  const x = clamp(value);
  return x * x * (3 - 2 * x);
}

function ease(value: number) {
  const x = clamp(value);
  return x * x * x * (10 + x * (-15 + 6 * x));
}

export function focusAt(y: number, zoom: number) {
  return `translate(200 ${y}) scale(${zoom}) translate(-200 ${-y})`;
}

// All hooks follow the same sloping rail, even as each hanger swings out.
export function hangerPose(time: number, index: number) {
  const t = time - 0.17 - index * 1.03;
  const seat = ease(t / 1.16);
  const turn = smooth((t - 0.05) / 0.74) - smooth((t - 0.83) / 0.8);
  const x = 138 + index * 61 + [-21, 1, 20][index] * seat;
  const y = 29 + (x - 77) * 0.16;
  const angle = ((58 - 18 * seat - 7 * turn) * Math.PI) / 180;
  const swing = turn * (index === 2 ? -1.55 : 1.55);
  return {
    hook: `translate(${x} ${y})`,
    fabric: `rotate(${swing}) matrix(${Math.cos(angle)} ${-0.235 * Math.sin(angle)} 0 1 0 0)`,
    color: 0.82 * smooth((t - 0.24) / 0.96),
    light: smooth(t / 0.29) - smooth((t - 1.04) / 0.55),
    pulse: smooth((t - 0.3) / 1.32),
  };
}

export function mirrorPose(t: number) {
  const focus = smooth(t / 1.9) - smooth((t - 3.1) / 1.15);
  const gaze = smooth(t / 0.76) - smooth((t - 2.55) / 0.76);
  const blink =
    1 - 0.97 * (smooth((t - 0.34) / 0.12) - smooth((t - 0.46) / 0.15));
  return {
    frame: focusAt(163, 1 + 0.037 * focus),
    lift: 3 * (smooth(t / 1.44) - smooth((t - 1.55) / 2.1)),
    eyes: `translate(200 ${119 + 5 * gaze}) scale(1 ${blink}) translate(-200 -119)`,
    smile: smooth((t - 3.32) / 0.28),
    reveal: ease((t - 1.12) / 2.28),
    ink: smooth(t / 1.68),
  };
}
