const { Buffer } = require('node:buffer');
module.exports = function compose(full) {
  const sampleRate = 48000,
    count = (full ? 28 : 9) * sampleRate,
    track = new Float32Array(count * 2);
  let seed = 45;
  const tao = 2 * Math.PI,
    s = Math.sin,
    exp = Math.exp,
    hz = (n) => 440 * 2 ** ((n - 69) / 12);
  function noise() {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
    return seed / 2147483648 - 1;
  }
  function sound(start, len, pan, gen) {
    for (let i = 0; i < len * sampleRate; i++) {
      const j = Math.round(sampleRate * start) + i;
      if (j < 0 || j >= count) continue;
      const v = gen(i / sampleRate, i / sampleRate / len);
      track[2 * j] += v * Math.sqrt(1 - pan);
      track[2 * j + 1] += v * Math.sqrt(1 + pan);
    }
  }
  function pluck(t, n, a = 0.1, pan = 0, d = 0.19) {
    const f = hz(n) * tao;
    sound(t, 5 * d, pan, (u, x) => {
      const v = f * u + 0.032 * s(tao * 4 * u);
      return (
        a *
        (1 - exp(-700 * u)) *
        exp(-u / d) *
        (1 - x) *
        (s(v + 0.62 * exp(-45 * u) * s(v * 2)) +
          0.24 * s(2.005 * v) * exp(-12 * u) +
          0.12 * s(3.003 * v) * exp(-16 * u) +
          0.13 * s(4.01 * v) * exp(-25 * u))
      );
    });
  }
  function puff(t, n, amount, gain, pan) {
    sound(
      t,
      0.21,
      pan,
      (u, x) =>
        gain *
        s(tao * hz(n) * (u + amount * (u + (exp(-22 * u) - 1) / 22))) *
        s(Math.PI * x) ** 0.58 *
        exp(-17 * u),
    );
  }
  function brush(t, len, a, p, mode = 'sweep') {
    let lo = 0,
      mid = 0;
    sound(t, len, p, (u, x) => {
      const w = noise();
      lo += 0.06 * (w - lo);
      mid += (mode === 'hat' ? 0.88 : 0.18) * (w - mid);
      const sweep = s(x * Math.PI) ** 2;
      if (mode === 'hat') return a * (w - mid) * exp(-12 * x);
      if (mode === 'pen')
        return (
          a *
          (w - mid) *
          sweep *
          (0.55 + 0.36 * s(u * 505) + 0.09 * s(u * 2381))
        );
      return a * (mid - lo) * sweep;
    });
  }
  function kick(t, vol = 0.22) {
    sound(
      t,
      0.32,
      0,
      (u, x) =>
        vol *
        s(tao * (59 * u + 1.7 * (1 - exp(-81 * u)))) *
        exp(-16 * u) *
        (1 - x),
    );
  }
  function tap(t, pan = 0, vol = 1) {
    brush(t, 0.08, 0.32 * vol, pan, 'hat');
    sound(
      t,
      0.1,
      pan,
      (u, x) =>
        vol *
        (s(tao * 643 * u) + 0.5 * s(tao * 1083 * u)) *
        0.11 *
        exp(-66 * u),
    );
  }
  function chord(t, notes, a, d) {
    notes.forEach((n, i) => pluck(t + i * 0.018, n, a, (i - 1.5) * 0.17, d));
  }
  if (full)
    require('../full/score.cjs')({ pluck, brush, puff, tap, kick, chord });
  else {
    chord(0.025, [50, 57, 64, 66], 0.109, 0.29);
    brush(0.396, 0.205, 0.096, -0.14, 'pen');
    brush(0.565, 0.151, 0.074, 0.15, 'pen');
    tap(0.76, -0.22, 0.52);
    pluck(0.77, 69, 0.086, -0.22);
    brush(1.3, 0.27, 0.18, 0);
    puff(1.5, 57, 1.4, 0.33, 0);
    pluck(1.51, 71, 0.13, 0, 0.16);
    pluck(1.765, 76, 0.105, 0.21, 0.23);
    tap(2.04, -0.09, 0.55);
    brush(2.27, 0.3, 0.24, -0.2);
    for (const [i, n] of [43, 47, 50, 52, 45, 50].entries()) {
      const t = 2.5 + i;
      kick(t);
      pluck(t, n, 0.245, 0, 0.32);
      pluck(t + 0.735, n + 12, 0.111, 0, 0.115);
      if (i < 5) {
        tap(t + 0.5, 0.11, 0.79);
        brush(t + 0.49, 0.154, 0.076, 0.11);
        brush(t + 0.25, 0.125, 0.25, -0.28, 'hat');
        brush(t + 0.755, 0.134, 0.215, 0.3, 'hat');
      }
    }
    for (const [t, ns] of [
      [2.5, [59, 62, 66, 69]],
      [3.0, [62, 66, 69]],
      [3.77, [62, 66, 71]],
      [4.5, [57, 62, 66, 69]],
      [5.5, [59, 62, 66, 71]],
      [6.5, [57, 61, 64, 71]],
    ])
      chord(t, ns, 0.072, 0.245);
    for (const [t, n, pan] of [
      [2.42, 64, -0.5],
      [2.54, 69, 0.5],
      [2.66, 74, 0.18],
      [3.25, 71, 0.19],
      [4.5, 74, 0.31],
      [4.635, 69, -0.16],
      [5.5, 76, -0.28],
      [5.63, 71, 0.24],
    ])
      puff(t, n, 0.23, 0.157, pan);
    for (const t of [2.97, 4.32, 5.31, 6.28, 7.76])
      brush(t, 0.293, 0.157, 0.04);
    brush(6.9, 0.227, 0.088, -0.1, 'pen');
    brush(7.09, 0.2, 0.083, 0.16, 'pen');
    pluck(7.245, 69, 0.11, 0.08);
    chord(7.975, [50, 57, 61, 66], 0.094, 0.35);
    pluck(8.02, 74, 0.132, -0.14, 0.25);
    pluck(8.27, 78, 0.103, 0.14, 0.23);
    pluck(8.485, 81, 0.102, 0.1, 0.19);
    puff(8.44, 76, 0.45, 0.118, -0.2);
  }
  for (let i = 0; i < count; i++) {
    for (const d of [4431, 6904, 10491])
      if (i > d) {
        track[2 * i] += 0.064 * track[2 * (i - d) + 1];
        track[2 * i + 1] += 0.064 * track[2 * (i - d)];
      }
    const v = Math.min(1, i / 300, (count - i) / 8800);
    track[2 * i] = v * Math.tanh(1.18 * track[2 * i]);
    track[2 * i + 1] = v * Math.tanh(1.18 * track[2 * i + 1]);
  }
  require('node:fs').writeFileSync('music.f32', Buffer.from(track.buffer));
};
