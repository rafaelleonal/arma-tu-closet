// Diagnostic renderer for machines where a browser cannot start. It reads the
// live, visible DOM. Yoga approximates layout; this is not pixel or device QA.
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { createElement as h } from 'react';
import satori from 'satori';
import sharp from 'sharp';
import { html } from './session.mjs';

const px = (v) => Number.parseFloat(v) || 0;
const fontDir = process.env.TENUE_FONTS || '/System/Library/Fonts/Supplemental';
export async function fonts() {
  return Promise.all(
    [
      ['Arial', 400],
      ['Arial Bold', 700],
      ['Georgia', 400],
    ].map(async ([name, weight]) => ({
      name: name.split(' ')[0],
      weight,
      data: await readFile(join(fontDir, name + '.ttf')),
    })),
  );
}
const imageUrl = (bytes) => 'data:image/png;base64,' + bytes.toString('base64');
async function images() {
  const assets = {};
  for (const [, name, content] of html.matchAll(
    /\.([\w-]+)\s*\{background-image:url\("data:image\/webp;base64,([\w+/=]+)"/g,
  )) {
    const src = sharp(Buffer.from(content, 'base64'));
    const { width, height } = await src.metadata();
    if (name === 'azul' || name === 'blanco') {
      for (const i of [0, 1])
        assets[name + (i ? 'Puesta' : '')] = imageUrl(
          await src
            .clone()
            .extract({
              left: (i * width) / 2,
              top: 0,
              width: width / 2,
              height,
            })
            .resize(455)
            .png()
            .toBuffer(),
        );
    } else
      assets[name] = imageUrl(
        await src
          .resize(750, 960, { fit: 'inside', withoutEnlargement: true })
          .png()
          .toBuffer(),
      );
  }
  return assets;
}

function icon(el, css, one, vars) {
  const width = px(css.width) || px(el.getAttribute('width')) || 20;
  const height = px(css.height) || px(el.getAttribute('height')) || width;
  const content = el.innerHTML.replace(
    /<use href="(#[\w-]+)"[^>]*><\/use>/g,
    (_, id) => one(id).outerHTML,
  );
  const source = vars(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${el.getAttribute('viewBox')}" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" fill="none" stroke-width="1.8"><defs>${one('#tt-bruma').outerHTML}</defs>${content}</svg>`,
  ).replaceAll('currentColor', css.color);
  return h('img', {
    width,
    height,
    src: 'data:image/svg+xml;base64,' + Buffer.from(source).toString('base64'),
  });
}

function layout(el, css) {
  const is = (q) => el.matches(q);
  const row =
    css.display === 'flex'
      ? css.flexDirection === 'row'
      : is('.opciones,.camara,.campo,.campo>span,.fotos-recientes');
  const style = {
    display: 'flex',
    flexDirection: row ? 'row' : 'column',
    flexShrink: row ? 1 : 0,
    color: css.color,
    fontSize: px(css.fontSize) || 15,
    fontWeight:
      px(css.fontWeight) >= 570 || css.fontWeight === 'bold' ? 700 : 400,
    lineHeight: px(css.lineHeight) || 1.3,
    fontFamily: css.fontFamily.includes('Georgia') ? 'Georgia' : 'Arial',
    backgroundColor: css.backgroundColor,
  };
  for (const key of [
    'width',
    'height',
    'minWidth',
    'minHeight',
    'maxWidth',
    'maxHeight',
    'borderRadius',
    'letterSpacing',
    'gap',
    'opacity',
    'padding',
    'margin',
    'left',
    'right',
    'top',
    'bottom',
  ]) {
    const value = css[key];
    if (value && /^-?[\d.]+(px|%)?( -?[\d.]+(px|%)?)*$/.test(value))
      style[key] = value;
  }
  if (css.marginLeft === 'auto' || css.marginInlineStart === 'auto')
    style.marginLeft = 'auto';
  if (css.marginRight === 'auto') style.marginRight = 'auto';
  if (css.position === 'absolute') style.position = 'absolute';
  if (['center', 'right', 'left'].includes(css.textAlign))
    style.textAlign = css.textAlign;
  if (css.overflow === 'hidden') style.overflow = 'hidden';
  for (const key of ['alignItems', 'alignSelf', 'justifyContent']) {
    if (!['auto', 'normal', '', 'baseline'].includes(css[key]))
      style[key] = css[key].replace(/^(start|end)$/, 'flex-$1');
  }
  if (px(css.flexGrow)) style.flex = px(css.flexGrow);
  if (is('section'))
    Object.assign(style, { flexDirection: 'column', width: 350 });
  if (is('.opciones>button,.fotos-recientes>button'))
    style.width = is('.eleccion>button') ? 162 : 168;
  if (is('.opciones .foto')) style.height = is('.eleccion .foto') ? 324 : 336;
  if (is('.conjunto .foto'))
    Object.assign(style, { width: 214, height: 428, flexShrink: 0 });
  if (is('.foto,.interior')) style.overflow = 'hidden';
  if (is('.escena')) style.height = 438;
  if (is('.camara'))
    Object.assign(style, { width: 350, justifyContent: 'flex-start' });
  if (is('.camara button:first-child')) style.width = 124;
  if (is('.camara .leyenda')) style.width = 86;
  if (is('.toma'))
    Object.assign(style, {
      border: '3px solid #1d2d55',
      alignItems: 'center',
      justifyContent: 'center',
    });
  if (is('.cam,.marca-elegida,.app-ico'))
    Object.assign(style, { alignItems: 'center', justifyContent: 'center' });
  if (is('.eleccion button[aria-pressed=true] .foto'))
    style.border = '3px solid #1d2d55';
  if (is('.marcado .marco')) style.border = '2px solid #1d2d55';
  if (is('.captura')) style.width = 273;
  if (
    is(
      '.lienzo,.acceso span:has(small),.privada span,.dato>div,.miniprenda>span:last-child',
    )
  )
    style.flex = 1;
  if (is('.campo>span')) style.width = 126;
  if (is('input'))
    Object.assign(style, { width: 78, justifyContent: 'center' });
  if (is('.campo output')) style.flex = 1;
  if (is('.prenda'))
    Object.assign(style, {
      flexShrink: 0,
      transform: ['rotate(0)', 'none'].includes(css.transform)
        ? ''
        : css.transform,
    });
  if (is('.riel .prenda,.final .prenda'))
    style.width = is('.final .prenda') ? 350 : 109;
  if (is('.producto')) style.height = 315;
  return style;
}

export async function diagnosticRenderer(run) {
  const { window, one } = run,
    resources = await images(),
    type = await fonts();
  const sheet = one('style');
  const variables = Object.fromEntries(
    [...sheet.textContent.matchAll(/--(\w+):light-dark\((#[a-f\d]+),/g)]
      .slice(0, 9)
      .map((m) => [m[1], m[2]]),
  );
  const vars = (s) => s.replace(/var\(--(\w+)\)/g, (_, key) => variables[key]);
  // Satori does not implement light-dark(), container units, grids or WebP.
  sheet.textContent = vars(sheet.textContent)
    .replace(/url\("data:image\/webp;[^"]+"\)/g, 'none')
    .replace(/(\d+)cqi/g, (_, n) => n * 3.5 + 'px')
    .replaceAll('background:', 'background-color:');
  function node(el) {
    if (el.nodeType === 3) return el.data.trim() || null;
    if (el.tagName === 'BR') return ' ';
    if (el.nodeType !== 1 || el.hidden) return null;
    const css = window.getComputedStyle(el);
    if (css.display === 'none') return null;
    if (el.tagName === 'svg') {
      if (el.matches('.visor'))
        return h('img', {
          width: 350,
          height: 438,
          style: { position: 'absolute' },
          src: icon(el, css, one, vars).props.src,
        });
      return icon(
        el,
        css,
        one,
        el.closest('.abriendo')
          ? (s) =>
              s
                .replaceAll('var(--marino)', '#fff')
                .replaceAll('var(--papel)', '#1d2d55')
          : vars,
      );
    }
    const style = layout(el, css);
    const children = [...el.childNodes].map(node).filter(Boolean);
    const asset = [...el.classList].find((key) => resources[key]);
    if (asset) {
      const key = asset + (el.classList.contains('puesta') ? 'Puesta' : '');
      const fit = el.matches('.prenda') ? 'contain' : 'cover';
      children.unshift(
        h('img', {
          src: resources[key],
          style: {
            position: 'absolute',
            left: 0,
            top: 0,
            width: '100%',
            height: '100%',
            objectFit: fit,
            borderRadius: style.borderRadius || 0,
          },
        }),
      );
    }
    if (el.matches('input')) children.push(el.value || el.placeholder);
    if (el.matches('.toma'))
      children.push(
        h('div', {
          style: {
            width: 51,
            height: 51,
            background: '#1d2d55',
            borderRadius: 30,
          },
        }),
      );
    if (el.matches('.hoja'))
      children.unshift(
        h('div', {
          style: {
            width: 36,
            height: 5,
            background: '#dfddd8',
            borderRadius: 4,
            alignSelf: 'center',
          },
        }),
      );
    return h('div', { style, 'data-action': el.dataset.ir }, ...children);
  }
  return async function shot(target) {
    const section = one('section:not([hidden])');
    const screen = h(
      'div',
      {
        style: {
          display: 'flex',
          backgroundColor: variables.papel,
          width: 390,
          padding: '19px 20px 21px',
          borderRadius: 30,
          overflow: 'hidden',
        },
      },
      node(section),
    );
    let tap = null;
    const svg = await satori(screen, {
      width: 390,
      fonts: type,
      onNodeDetected: (box) => {
        if (target && box.props['data-action'] === target)
          tap = { x: box.left + box.width / 2, y: box.top + box.height / 2 };
      },
    });
    const png = await sharp(Buffer.from(svg), { density: 144 })
      .png()
      .toBuffer();
    return { png, tap, page: section.dataset.pantalla };
  };
}
