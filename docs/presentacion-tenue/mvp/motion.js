window.animate = function animate(c, images, t) {
  const pi = Math.PI,
    red = '#ec4c35',
    navy = '#1d2d55',
    bone = '#f4f2ed';
  const unit = (x) => Math.min(1, Math.max(0, x));
  const ramp = (a, b) => unit((t - a) / (b - a));
  const smooth = (x) => x * x * (3 - 2 * x);
  const move = (a, b) => smooth(ramp(a, b));
  const out = (a, b) => 1 - (1 - ramp(a, b)) ** 3;
  const enter = (a, b) => {
    const x = ramp(a, b) - 1;
    return 1 + 2.25 * x ** 3 + 1.25 * x * x;
  };
  function at(x, y, s, deg, draw) {
    c.save();
    c.translate(x, y);
    c.rotate((deg * pi) / 180);
    c.scale(s, s);
    draw();
    c.restore();
  }
  function image(key, x, y, s = 1, deg = 0, alpha = 1) {
    if (s < 0.001 || alpha < 0.001) return;
    const im = images[key];
    at(x, y, s, deg, () => {
      if (window.fullCut && key.startsWith('type')) {
        c.beginPath();
        c.rect(
          -im.width / 4 + 30,
          -im.height / 4 + 30,
          im.width / 2 - 60,
          im.height / 2 - 60,
        );
        c.clip();
      }
      c.globalAlpha *= unit(alpha);
      c.drawImage(
        im,
        -im.width / 4,
        -im.height / 4,
        im.width / 2,
        im.height / 2,
      );
    });
  }
  function bg(type, x = 640, y = 360, r = 1500) {
    const colors = {
      cream: ['#fdfbf7', bone, '#edeae4'],
      sky: ['#e0eaff', '#cbd9f5', '#bfceeb'],
      night: ['#283e72', navy, '#19294e'],
    }[type];
    c.save();
    if (r < 1500) {
      c.beginPath();
      c.arc(x, y, r, 0, 2 * pi);
      c.clip();
    }
    c.scale(1, 0.5625);
    const g = c.createRadialGradient(625, 452, 0, 625, 452, 1060);
    colors.forEach((v, i) => g.addColorStop([0, 0.69, 1][i], v));
    c.fillStyle = g;
    c.fillRect(0, 0, 1280, 1280);
    c.restore();
  }
  function line(d, f, length, color = red, width = 7) {
    if (f <= 0) return;
    c.save();
    c.lineJoin = c.lineCap = 'round';
    c.lineWidth = width;
    c.strokeStyle = color;
    c.setLineDash([length, length]);
    c.lineDashOffset = length * (1 - f);
    c.stroke(new Path2D(d));
    c.restore();
  }
  function sparks(x, y, start, color = red, rot = 0) {
    const p = enter(start, start + 0.16);
    if (p <= 0) return;
    at(x, y, p, rot, () =>
      line(
        'M-37 -2 Q-38 -20 -44 -40 M-8 10 L25 -27 M10 39 Q28 34 49 36',
        1,
        120,
        color,
        9,
      ),
    );
  }
  function ghost(x, y, size, deg, end = false) {
    at(x, y, size / 650, deg, () => {
      c.translate(-512, -575);
      const g = c.createLinearGradient(0, 250, 0, 900);
      g.addColorStop(0.5, navy);
      g.addColorStop(1, 'rgba(29,45,85,0)');
      c.fillStyle = g;
      c.fill(
        new Path2D('M282 900V520C282 370 380 250 512 250s230 120 230 270V900Z'),
      );
      c.fillStyle = bone;
      const look = end
        ? 0
        : 16 *
            move(window.fullCut ? 3.16 : 1.54, window.fullCut ? 3.45 : 1.79) -
          28 * move(window.fullCut ? 4.36 : 2.16, window.fullCut ? 4.64 : 2.33);
      const blink = end
        ? 0
        : Math.sin(
            pi *
              ramp(window.fullCut ? 3.89 : 2.01, window.fullCut ? 4.04 : 2.13),
          );
      for (const i of [-1, 1]) {
        const wink =
          end && i === -1
            ? move(window.fullCut ? 26.86 : 8.42, window.fullCut ? 27.02 : 8.54)
            : 0;
        const u = 512 + i * 56 + look,
          v = end ? 500 : 501 - 19 * move(1.54, 1.8);
        c.beginPath();
        c.ellipse(
          u,
          v,
          30,
          Math.max(0.1, 50 * (1 - 0.96 * blink) * (1 - wink)),
          0,
          0,
          2 * pi,
        );
        c.fill();
        if (wink)
          at(u, v, 1, 0, () =>
            line('M-32 12 Q0 -30 32 12', wink, 82, bone, 24),
          );
      }
    });
  }
  if (window.fullCut)
    return window.fullCut(t, images, {
      unit,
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
    });
  if (t < 1.61) {
    bg('cream');
    const p = out(0, 0.25),
      q = move(1.34, 1.55);
    at(
      640,
      355 + 36 * (1 - p) - 115 * q,
      0.947 + 0.053 * p + 0.022 * t,
      0,
      () => {
        image('text1', 0, 0, 1, 0, (0.64 + 0.36 * p) * (1 - q));
        c.globalAlpha = 1 - q;
        at(105, -13, 1, -2, () =>
          line('M0 20 Q100 -2 244 13 Q100 12 43 27', move(0.4, 0.74), 462),
        );
      },
    );
  }
  if (t >= 1.36 && t < 2.61) {
    bg('sky', 640, 810, 1200 * move(1.36, 1.6));
    const p = enter(1.43, 1.91),
      q = move(2.29, 2.56);
    ghost(
      625 + 30 * (1 - p),
      734 + 480 * (1 - p) + 8 * Math.sin(10 * t) + 310 * q,
      880,
      10 - 18 * p + 4 * q,
    );
    const a = enter(1.5, 1.81);
    image(
      'text2',
      640,
      152 - 48 * (1 - a) - 63 * q,
      0.86 + 0.14 * a,
      0,
      move(1.5, 1.64) * (1 - q),
    );
    if (t < 2.38) sparks(928, 355, 1.77, red, 9);
  }
  if (t >= 2.35 && t < 4.61) {
    bg('night', 640, 342, 900 * move(2.35, 2.58));
    if (t < 3.35) {
      for (let i = 0; i < 9; i++) {
        const k = 'item3_' + i,
          im = images[k],
          lag = ((i * 7) % 9) * 0.012;
        const start = 2.37 + lag,
          p = out(start, start + 0.36),
          q = ramp(2.89 + lag, 3.26 + lag) ** 2;
        const distance = 0.17 + 0.83 * p + 1.93 * q + 0.12 * (t - 2.72);
        image(
          k,
          640 + (im.px - 640) * distance,
          360 + (im.py - 360) * distance,
          Math.max(0, p + 0.14 * q),
          im.angle +
            (i % 2 ? 1 : -1) * (40 * (1 - p) + 18 * (t - 2.72) + 25 * q),
          move(start, start + 0.11),
        );
      }
    }
    if (t >= 3) {
      const p = out(3, 3.4),
        q = move(4.29, 4.6),
        y = 619 - 25 * (t - 3.44);
      at(
        902 + 240 * (1 - p) + 580 * q,
        y + 736 * (1 - p) + 235 * q,
        1.22 - 0.07 * (1 - p) - 0.15 * q,
        7 + 21 * (1 - p) + 26 * q - 3 * (t - 3.44),
        () => {
          image('phone', 0, 0);
          // Continue the empty dotted surface of the stage while stickers move in and out.
          function stage(x, y, w, h, alpha) {
            if (!alpha) return;
            c.save();
            c.globalAlpha = alpha;
            const im = images.phone;
            for (let j = 0; j < h; j += 14) {
              c.drawImage(
                im,
                2 * (im.width / 4 + x),
                2 * (im.height / 4 + 84),
                2 * w,
                28,
                x,
                y + j,
                w,
                14.1,
              );
            }
            c.restore();
          }
          stage(-164, -56, 154, 140, 1 - move(3.36, 3.42));
          stage(-180, -210, 364, 294, move(4.26, 4.31));
        },
      );
      const txt = out(3.1, 3.42),
        fade = move(4.23, 4.43);
      image(
        'text6',
        327 - 180 * (1 - txt) - 250 * fade,
        349,
        1 + 0.02 * (t - 3.4),
        0,
        txt * (1 - fade),
      );
    }
    if (t >= 2.44 && t < 3.42) {
      const p = enter(2.44, 2.77),
        q = move(2.97, 3.39);
      image(
        'item3_9',
        635 + 159 * q,
        351 + 270 * q + 48 * Math.sin(q * pi),
        p * (1 - 0.66 * q),
        -17 + 32 * (1 - p) + 23 * q,
        1 - move(3.36, 3.42),
      );
      if (t < 3.02) sparks(814, 161, 2.72, bone, 14);
    }
  }
  if (t >= 4.26 && t < 6.65) {
    if (t >= 4.61) bg('night');
    if (t >= 5.38) bg('sky', 761, 528, 1030 * move(5.38, 5.64));
    const exit = move(6.25, 6.49);
    for (let i = 0; i < 2; i++) {
      const a = 4.46 + i,
        base = i ? 10 : 9;
      const p = enter(a, a + 0.33),
        q = i ? exit : move(5.28, 5.45);
      image(
        'text' + base,
        310 - 75 * (1 - p),
        344 + 55 * (1 - p) - 85 * q,
        1 - 0.06 * (1 - p),
        0,
        move(a, a + 0.14) * (1 - q),
      );
      for (let j = 0; j < 2; j++) {
        const k = 'item' + base + '_' + j,
          im = images[k];
        const s = a + 0.045 * j,
          b = enter(s, s + 0.36),
          z = i ? exit : move(5.31 + j * 0.04, 5.54 + j * 0.04);
        if (!i) {
          const f = enter(4.28 + 0.024 * j, 4.68 + 0.034 * j),
            r = j ? 0.5 : 0.41;
          const x = j ? 815 : 1005,
            y = j ? 425 : 518;
          image(
            k,
            x + (im.px - x) * f + z * (j ? -112 : 240),
            y + (im.py - y) * f - 310 * z - 24 * Math.sin(pi * f),
            r + (1 - r) * f - 0.15 * z,
            5 + (im.angle - 5) * f + (j ? -1 : 1) * 26 * z,
            move(4.26, 4.31) * (1 - z),
          );
        } else
          image(
            k,
            im.px + 120 * (1 - b) + z * (j ? -112 : 240),
            im.py - 185 * (1 - b) - 310 * z,
            Math.max(0, 0.66 + 0.34 * b - 0.15 * z),
            im.angle + (j ? 1 : -1) * (25 * (1 - b) - 26 * z),
            move(s, s + 0.14) * (1 - z),
          );
      }
    }
    const p = enter(4.29, 4.7),
      pop = Math.sin(pi * ramp(5.36, 5.63));
    image(
      'item9_2',
      761 + 34 * (1 - p),
      528 + 76 * (1 - p) + 239 * exit - 9 * pop,
      0.69 + 0.31 * p + 0.075 * pop,
      -12 + 17 * (1 - p) + 5 * pop + 27 * exit,
      move(4.26, 4.31) * (1 - exit),
    );
  }
  if (t >= 6.35 && t < 8.07) {
    bg('night', 640, 360, 820 * move(6.35, 6.61));
    const p = out(6.47, 6.75),
      q = move(7.79, 8.02);
    at(
      640,
      356 + 49 * (1 - p) - 128 * q,
      0.93 + 0.07 * p + 0.023 * (t - 6.71),
      0,
      () => {
        image('text11', 0, 0, 1, 0, p * (1 - q));
        c.globalAlpha = 1 - q;
        at(-96, 137, 1, -2, () =>
          line(
            'M0 14Q173 -5 398 11Q161 12 74 28',
            move(6.91, 7.29),
            742,
            '#ff735d',
          ),
        );
      },
    );
  }
  if (t >= 7.82) {
    bg('cream', 420, 370, 1000 * move(7.82, 8.06));
    const p = enter(7.86, 8.26),
      q = out(7.98, 8.31);
    if (p > 0)
      ghost(
        419,
        380 + 100 * (1 - p) + 4 * Math.sin(t * 12),
        214 * p,
        -4 + 21 * (1 - p) - 6 * Math.sin(pi * ramp(8.39, 8.72)),
        true,
      );
    image('text12', 748 + 88 * (1 - q), 350, 1, 0, q);
  }
};
