// Times follow the numbered cards in the approved 28-second storyboard.
window.fullCut = function fullCut(t, images, fx) {
  const {
    ramp,
    move,
    out,
    enter,
    at,
    image,
    bg,
    line,
    sparks,
    ghost,
    pi,
    red,
    bone,
    c,
  } = fx;
  const sin = Math.sin;
  function place(key, dx, dy, scale, turn, opacity) {
    const v = images[key];
    image(key, v.px + dx, v.py + dy, scale, v.angle + turn, opacity);
  }
  function split(n, start, end, vertical = false) {
    for (let i = 0; i < 2; i++) {
      const a = start + i * 0.19,
        p = out(a, a + 0.42),
        q = move(end - 0.35, end - 0.04);
      const shift = (i ? 1 : -1) * (1 - p + q) * 92;
      place(
        'type' + n + '_' + i,
        vertical ? 0 : shift,
        vertical ? shift : 0,
        1,
        0,
        p * (1 - q),
      );
    }
  }
  function rays(x, y, a, b, angle, color = red) {
    if (t < a || t > b) return;
    at(x, y, 1 - move(b - 0.15, b), angle, () => sparks(0, 0, a, color));
  }
  if (t < 3.25) {
    bg('cream');
    const p = out(0, 0.42),
      q = move(2.69, 3.06);
    at(
      640,
      355 + 36 * (1 - p) - 95 * q,
      0.934 + 0.054 * p + 0.016 * t,
      0,
      () => {
        image('text1', 0, 0, 1, 0, (0.65 + 0.35 * p) * (1 - q));
        c.globalAlpha = 1 - q;
        at(105, -13, 1, -2, () =>
          line('M0 20 Q100 -2 244 13 Q100 12 43 27', move(0.84, 1.32), 462),
        );
      },
    );
  }
  if (t >= 2.78 && t < 5.25) {
    bg('sky', 640, 805, 1190 * move(2.78, 3.2));
    const p = enter(2.91, 3.55),
      q = move(4.62, 5.12),
      a = enter(3.06, 3.53);
    ghost(
      625 + 27 * (1 - p),
      730 + 510 * (1 - p) + 10 * sin(t * 6) + 310 * q,
      880,
      9 - 17 * p + 6 * q,
    );
    image(
      'text2',
      640,
      152 - 49 * (1 - a) - 60 * q,
      0.83 + 0.17 * a,
      0,
      move(3.06, 3.28) * (1 - q),
    );
    rays(927, 353, 3.52, 4.75, 9);
  }
  if (t >= 4.77 && t < 8.27) {
    bg('night', 640, 350, 840 * move(4.77, 5.18));
    for (let i = 0; i < 9; i++) {
      const k = 'item3_' + i,
        im = images[k],
        lag = ((i * 7) % 9) * 0.038;
      const s = 4.87 + lag,
        p = out(s, s + 0.75),
        q = ramp(7.25 + lag, 7.96 + lag) ** 2;
      const d = 0.2 + 0.8 * p + 1.97 * q + 0.053 * (t - 6);
      image(
        k,
        640 + (im.px - 640) * d,
        360 + (im.py - 360) * d + 10 * sin(t * 3 + i),
        p + 0.15 * q,
        im.angle + (i % 2 ? 1 : -1) * (43 * (1 - p) + 7 * (t - 6) + 36 * q),
        move(s, s + 0.18),
      );
    }
    const p = enter(5.12, 5.79),
      q = move(7.44, 7.99);
    image(
      'item3_9',
      635,
      351 + 9 * sin(5 * t) - 620 * q,
      p * (1 + 0.046 * sin(3 * t) + 0.09 * q),
      -17 + 36 * (1 - p) + 5 * sin(4 * t) + 35 * q,
    );
    rays(817, 158, 5.72, 7.47, 14, bone);
  }
  if (t >= 7.79 && t < 10.26) {
    bg('cream', 640, 690, 1060 * move(7.79, 8.22));
    const p = enter(7.91, 8.51),
      q = move(9.64, 10.13);
    split(4, 8.08, 9.99);
    image(
      'host',
      640,
      392 + 530 * (1 - p) + 9 * sin(6 * t) + 500 * q,
      0.88 + 0.12 * p,
      -9 + 13 * p + 2 * sin(6 * t) - 14 * q,
    );
    rays(824, 146, 8.72, 9.65, 9);
  }
  // Track the same phone from the wide closet view into a detail of Hoy.
  if (t >= 9.78 && t < 16.26) {
    bg('sky', 640, 675, 1020 * move(9.78, 10.2));
    const focus = move(12.67, 13.37),
      p = enter(9.9, 10.62),
      q = move(15.8, 16.19);
    for (let i = 0; i < 4; i++) {
      const start = 9.9 + i * 0.054;
      const u = out(start, start + 0.57),
        side = i % 2 ? 1 : -1;
      place(
        'edge' + i,
        (i < 2 ? -1 : 1) * (240 * (1 - u) + 350 * focus),
        side * (90 * (1 - u) + 14 * sin(t * 3 + i)),
        1,
        6 * sin(t * 2 + i),
        u,
      );
    }
    split(5, 10.19, 12.93);
    bg('night', 640, 360, 812 * move(12.73, 13.23));
    const a = out(13.04, 13.52),
      fade = move(15.53, 15.96);
    image(
      'text6',
      327 - 230 * (1 - a) - 190 * fade,
      349,
      1 + 0.015 * (t - 13.8),
      0,
      a * (1 - fade),
    );
    const x = 640 + 262 * focus + 650 * q,
      y = 366 + 240 * focus + 739 * (1 - p) + 6 * sin(t * 3) + 215 * q;
    const size = 0.73 + 0.49 * focus + 0.018 * sin(t * 2.1),
      rot = -7 + 14 * focus + 15 * (1 - p) + 27 * q + 1.2 * sin(t * 2);
    at(x, y, size, rot, () => {
      image('closet', 0, 0);
      image('phone', 0, 0, 1, 0, move(12.87, 13.09));
      if (t >= 15.74) {
        const im = images.phone;
        c.globalAlpha = move(15.74, 15.8);
        for (let j = 0; j < 10; j++)
          c.drawImage(
            im,
            2 * (im.width / 4 - 164),
            2 * (im.height / 4 + 84),
            308,
            28,
            -164,
            -56 + 14 * j,
            154,
            14.1,
          );
      }
    });
  }
  if (t >= 15.73 && t < 18.29) {
    bg('cream', 795, 594, 1070 * move(15.73, 16.15));
    split(7, 16, 17.94, true);
    rays(813, 258, 16.61, 17.62, 2);
  }
  if (t >= 17.72 && t < 20.25) {
    bg('sky', 340, 316, 1110 * move(17.72, 18.16));
    const p = out(17.92, 18.41),
      q = move(19.63, 20.15);
    image(
      'editor',
      345 - 805 * (1 - p) - 798 * q,
      510 + 13 * sin(3 * t) + 82 * (1 - p),
      1.66,
      -4 - 17 * (1 - p) - 13 * q,
    );
    const a = out(18.12, 18.5),
      alpha = a * (1 - move(19.58, 19.91));
    image('type8_0', 963 + 151 * (1 - a), 278, 1, 0, alpha);
    at(442, 409, 1, 0, () => {
      c.globalAlpha = alpha;
      line('M430 9 C418 168 163 156 16 97', move(18.56, 18.93), 485, red, 8);
      line('M81 82 L14 97 L56 147', move(18.9, 19.08), 140, red, 8);
    });
    const pulse = ramp(19.26, 19.64);
    at(347, 528, 1, 0, () => {
      c.globalAlpha = 1 - pulse;
      line('M0 -38a38 38 0 1 0 .1 0', pulse, 243, red, 5);
    });
  }
  if (t >= 15.74 && t < 17.94) {
    const a = enter(15.77, 16.38),
      q = move(17.55, 17.95);
    image(
      'item3_9',
      796 - 159 * a - 375 * q,
      605 - 244 * a - 93 * q - 52 * sin(pi * q),
      0.337 + 0.453 * a - 0.113 * q,
      5 - 19 * a + 10 * q + 2 * sin(t * 5),
      move(15.74, 15.8) * (1 - move(17.74, 17.93)),
    );
  }
  if (t >= 19.78 && t < 24.26) {
    bg('night', 350, 520, 1150 * move(19.78, 20.22));
    if (t > 21.76) bg('sky', 761, 528, 1020 * move(21.76, 22.22));
    for (let i = 0; i < 2; i++) {
      const n = 9 + i,
        start = 20 + i * 2,
        end = start + 2;
      const p = out(start + 0.06, start + 0.45),
        q = move(end - 0.41, end - 0.07);
      image('text' + n, 310 - 96 * (1 - p), 344 - 74 * q, 1, 0, p * (1 - q));
      for (let j = 0; j < 2; j++) {
        const a = start + 0.14 * j,
          b = enter(a, a + 0.57),
          z = move(end - 0.36 + 0.06 * j, end + 0.07);
        place(
          'item' + n + '_' + j,
          120 * (1 - b) + z * (j ? -90 : 211),
          -224 * (1 - b) - 335 * z + 5 * sin(4 * t + j),
          0.72 + 0.28 * b - 0.17 * z,
          (j ? 1 : -1) * (32 * (1 - b) - 25 * z) + 1.65 * sin(4 * t + j),
          move(a, a + 0.18) * (1 - z),
        );
      }
    }
    const a = enter(19.84, 20.41),
      pop = sin(pi * ramp(21.83, 22.23)),
      z = move(23.68, 24.04);
    image(
      'item9_2',
      761 - 418 * (1 - a),
      528 - 129 * sin(pi * a) + 281 * z - 9 * pop,
      0.65 + 0.35 * a + 0.08 * pop,
      -12 + 25 * (1 - a) + 7 * pop + 27 * z,
      move(19.84, 20.05) * (1 - z),
    );
  }
  if (t >= 23.79 && t < 26.26) {
    bg('night', 640, 360, 810 * move(23.79, 24.2));
    const p = out(24, 24.38),
      q = move(25.67, 26.06);
    at(
      640,
      356 + 49 * (1 - p) - 108 * q,
      0.94 + 0.06 * p + 0.02 * (t - 24.4),
      0,
      () => {
        image('text11', 0, 0, 1, 0, p * (1 - q));
        c.globalAlpha = 1 - q;
        at(-96, 137, 1, -2, () =>
          line(
            'M0 14Q173 -5 398 11Q161 12 74 28',
            move(24.67, 25.17),
            742,
            '#ff735d',
          ),
        );
      },
    );
  }
  if (t >= 25.77) {
    bg('cream', 420, 370, 1010 * move(25.77, 26.19));
    const p = enter(25.85, 26.41),
      q = out(26.01, 26.44);
    if (p > 0)
      ghost(
        419,
        380 + 135 * (1 - p) + 4 * sin(t * 6),
        214 * p,
        -4 + 21 * (1 - p) - 7 * sin(pi * ramp(26.79, 27.24)),
        true,
      );
    image('text12', 748 + 101 * (1 - q), 350, 1, 0, q);
  }
};
