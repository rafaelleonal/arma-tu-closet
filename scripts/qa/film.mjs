// One React composition, evaluated by Remotion Player at each output frame.
// Rendering the SVG layer server-side avoids a second browser and frame files.
import { createElement as h } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { Thumbnail } from '@remotion/player';
import { interpolate, useCurrentFrame, useVideoConfig, Easing } from 'remotion';
import sharp from 'sharp';
import satori from 'satori';

export const fps = 24,
  width = 1440,
  height = 900;
const ink = '#1d2d55';
const prefix = 'data:image/png;base64,';
const text = (children, style) =>
  h('div', { style: { display: 'flex', ...style } }, children);
function ghost() {
  return h(
    'svg',
    { width: 52, height: 52, viewBox: '187 250 650 650' },
    h(
      'defs',
      null,
      h(
        'linearGradient',
        { id: 'bruma', x1: '0%', y1: '0%', x2: '0%', y2: '100%' },
        h('stop', { offset: '50%', stopColor: ink }),
        h('stop', { offset: '100%', stopColor: ink, stopOpacity: '0' }),
      ),
    ),
    h('path', {
      d: 'M282 900V520C282 370 380 250 512 250s230 120 230 270V900Z',
      fill: 'url(#bruma)',
    }),
    ...[472, 584].map((cx) =>
      h('ellipse', { cx, cy: 482, rx: 30, ry: 50, fill: '#f7f5f0' }),
    ),
  );
}

export async function stage(shot, step, fonts, mode) {
  const { width: w, height: hgt } = await sharp(shot.png).metadata();
  const stripW = 684;
  const sw = Math.round(Math.min(444, (816 * w) / hgt));
  const sh = Math.round((sw * hgt) / w);
  const x = stripW + Math.round((width - stripW - sw) / 2);
  const y = Math.round((height - sh) / 2);
  const tap = shot.tap
    ? { x: x + (shot.tap.x * sw) / 390, y: y + (shot.tap.y * sw) / 390 }
    : null;
  const svg = await satori(
    h(
      'div',
      {
        style: {
          width,
          height,
          display: 'flex',
          color: ink,
          background: '#fbfaf7',
          fontFamily: 'Arial',
        },
      },
      h(
        'div',
        {
          style: {
            display: 'flex',
            flexDirection: 'column',
            width: stripW,
            padding: '67px 64px 65px 87px',
            justifyContent: 'space-between',
          },
        },
        h(
          'div',
          { style: { display: 'flex', gap: 9, alignItems: 'center' } },
          ghost(),
          text('Tenue', { fontSize: 38, letterSpacing: -1.8, fontWeight: 700 }),
        ),
        h(
          'div',
          { style: { display: 'flex', flexDirection: 'column', gap: 24 } },
          text(step.label, { fontSize: 23, fontWeight: 700, color: '#526486' }),
          text(step.heading, {
            fontWeight: 700,
            fontSize: 65,
            letterSpacing: -3.1,
            lineHeight: 1.04,
          }),
          text(step.caption, {
            width: 500,
            fontSize: 30,
            lineHeight: 1.35,
            letterSpacing: -0.45,
            color: '#414f67',
          }),
        ),
        h(
          'div',
          { style: { display: 'flex', flexDirection: 'column', gap: 8 } },
          text(
            mode === 'app'
              ? 'React Native Web   ·   DOM simulado'
              : mode === 'browser'
                ? '01 E   ·   Prototipo en Chromium'
                : '01 E   ·   Prototipo en DOM simulado',
            { fontSize: 20, fontWeight: 700 },
          ),
          text(
            mode === 'browser'
              ? 'Fotos de ejemplo   /   Sin prueba en iPhone'
              : 'Vista aproximada   /   Sin prueba en iPhone',
            { fontSize: 20, color: '#56627a' },
          ),
        ),
      ),
      h(
        'div',
        {
          style: {
            display: 'flex',
            width: width - stripW,
            height,
            background: '#e5eaf1',
            justifyContent: 'center',
            alignItems: 'center',
          },
        },
        h(
          'div',
          {
            style: {
              display: 'flex',
              width: sw,
              height: sh,
              borderRadius: 33,
              background: '#f5f2ed',
              overflow: 'hidden',
              boxShadow: '0 15px 36px rgba(35,48,75,0.14)',
            },
          },
          h('img', {
            src: prefix + shot.png.toString('base64'),
            width: sw,
            height: sh,
            style: { borderRadius: 33 },
          }),
        ),
      ),
    ),
    { width, height, fonts },
  );
  const jpg = await sharp(Buffer.from(svg))
    .jpeg({ quality: 96, chromaSubsampling: '4:4:4' })
    .toBuffer();
  return { photo: 'data:image/jpeg;base64,' + jpg.toString('base64'), tap };
}

function Review({ scene }) {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const age = frame - scene.from;
  const at = interpolate(age, [scene.frames - 14, scene.frames - 1], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.out(Easing.quad),
  });
  return h(
    'svg',
    {
      xmlns: 'http://www.w3.org/2000/svg',
      xmlnsXlink: 'http://www.w3.org/1999/xlink',
      width,
      height,
      viewBox: '0 0 ' + width + ' ' + height,
    },
    h('image', { width, height, xlinkHref: scene.photo }),
    h('rect', {
      x: 87,
      y: 755,
      width: 492,
      height: 3,
      rx: 1.5,
      fill: '#d9dfeb',
    }),
    h('rect', {
      x: 87,
      y: 755,
      width: (492 * (frame + 1)) / durationInFrames,
      height: 3,
      rx: 1.5,
      fill: ink,
    }),
    scene.tap && at > 0
      ? h(
          'g',
          {
            transform: 'translate(' + scene.tap.x + ' ' + scene.tap.y + ')',
            opacity: Math.sin(at * Math.PI) ** 0.5,
          },
          h('circle', {
            r: 12 + at * 20,
            stroke: '#ffffff',
            fill: ink,
            fillOpacity: 0.18,
            strokeWidth: 3,
          }),
          h('circle', { r: 10, fill: '#fff', stroke: ink, strokeWidth: 2.5 }),
        )
      : null,
  );
}
export function frameSvg(scene, frameToDisplay, durationInFrames) {
  const result = renderToStaticMarkup(
    h(Thumbnail, {
      component: Review,
      inputProps: { scene },
      durationInFrames,
      compositionWidth: width,
      compositionHeight: height,
      fps,
      frameToDisplay,
      style: { width, height },
    }),
  );
  const start = result.indexOf('<svg '),
    end = result.lastIndexOf('</svg>');
  if (start < 0 || end < start)
    throw new Error('Remotion no produjo el fotograma ' + frameToDisplay);
  return Buffer.from(result.slice(start, end + 6));
}
