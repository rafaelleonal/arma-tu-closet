// Diagnostic image of the live RN web DOM. Yoga approximates browser layout;
// this does not claim a browser screenshot or verify native rendering.
import { createElement as h } from 'react';
import satori from 'satori';
import sharp from 'sharp';
import { readFile } from 'node:fs/promises';

const numeric = (value) => Number.parseFloat(value) || 0;
const dimensions = [
  'width',
  'height',
  'flexBasis',
  'minWidth',
  'minHeight',
  'maxWidth',
  'maxHeight',
  'paddingTop',
  'paddingRight',
  'paddingBottom',
  'paddingLeft',
  'marginTop',
  'marginRight',
  'marginBottom',
  'marginLeft',
  'top',
  'right',
  'bottom',
  'left',
  'gap',
  'rowGap',
  'columnGap',
  'borderTopWidth',
  'borderRightWidth',
  'borderBottomWidth',
  'borderLeftWidth',
  'borderTopLeftRadius',
  'borderTopRightRadius',
  'borderBottomLeftRadius',
  'borderBottomRightRadius',
  'fontSize',
  'letterSpacing',
];
const enums = [
  'alignItems',
  'alignSelf',
  'justifyContent',
  'flexDirection',
  'flexWrap',
  'textAlign',
];
const blank = new Set([
  '',
  'auto',
  'normal',
  'initial',
  'inherit',
  'unset',
  'none',
]);

export async function nativeFrame(window, fonts) {
  const document = window.document;
  const modal = [...document.querySelectorAll('[role="dialog"]')].at(-1);
  const root = modal || document.querySelector('[data-testid="native-review"]');
  if (!root) throw new Error('No mounted review screen');
  function node(element) {
    if (element.nodeType === 3) return element.textContent || null;
    if (element.nodeType !== 1 || element.hidden) return null;
    const css = window.getComputedStyle(element);
    if (css.display === 'none' || css.visibility === 'hidden') return null;
    if (['STYLE', 'SCRIPT', 'NOSCRIPT'].includes(element.tagName)) return null;
    if (element.tagName.toLowerCase() === 'svg') {
      const source = element.outerHTML.replace(
        '<svg ',
        '<svg xmlns="http://www.w3.org/2000/svg" ',
      );
      // A shade as wide as its picture: a percentage is not a size for the decoder.
      if (/%$/.test(element.getAttribute('width') ?? '')) {
        const tall = numeric(element.getAttribute('height')) || 24;
        const fixed = source
          .replace(/ style="[^"]*"/, '')
          .replace('width="100%"', 'width="390" preserveAspectRatio="none"');
        return h('img', {
          width: 390,
          height: tall,
          src:
            'data:image/svg+xml;base64,' +
            Buffer.from(fixed).toString('base64'),
          style: {
            position: 'absolute',
            left: 0,
            bottom: 0,
            width: '100%',
            height: tall,
          },
        });
      }
      return h('img', {
        width:
          numeric(css.width) || numeric(element.getAttribute('width')) || 24,
        height:
          numeric(css.height) || numeric(element.getAttribute('height')) || 24,
        src:
          'data:image/svg+xml;base64,' + Buffer.from(source).toString('base64'),
      });
    }
    const style = {
      display: 'flex',
      flexDirection: css.flexDirection || 'column',
      flexShrink: 0,
      fontFamily: css.fontFamily.includes('Georgia') ? 'Georgia' : 'Arial',
      fontSize: 14,
      color: css.color || '#1d2d55',
      whiteSpace: 'pre-wrap',
    };
    for (const key of dimensions) {
      const value = css[key];
      if (value && /^-?[\d.]+(px|%)?$/.test(value)) style[key] = value;
    }
    for (const key of enums) {
      if (!blank.has(css[key]))
        style[key] =
          key === 'textAlign'
            ? css[key]
            : css[key]
                .replace(/^(start|end)$/, 'flex-$1')
                .replace('space-evenly', 'space-around');
    }
    for (const key of [
      'backgroundColor',
      'borderTopColor',
      'borderRightColor',
      'borderBottomColor',
      'borderLeftColor',
    ]) {
      if (!blank.has(css[key])) style[key] = css[key];
    }
    for (const key of ['flexGrow', 'flexShrink', 'opacity']) {
      if (css[key] !== '') style[key] = Number(css[key]);
    }
    style.fontWeight =
      numeric(css.fontWeight) >= 550 || css.fontWeight === 'bold' ? 700 : 400;
    if (numeric(css.lineHeight))
      style.lineHeight = numeric(css.lineHeight) / numeric(style.fontSize);
    if (css.position === 'absolute' || css.position === 'fixed')
      style.position = 'absolute';
    if (css.overflow === 'hidden' || css.overflowX === 'hidden')
      style.overflow = 'hidden';
    if (/^rotate\(/.test(css.transform)) style.transform = css.transform;
    // RN Text is a block in web; treating its spans as flex columns would split words.
    if (
      element.childNodes.length &&
      [...element.childNodes].every((child) => child.nodeType === 3)
    ) {
      return h('div', { style }, element.textContent);
    }
    if (element.tagName === 'INPUT' || element.tagName === 'TEXTAREA') {
      return h('div', { style }, element.value || element.placeholder || '');
    }
    const image =
      element.tagName === 'IMG'
        ? element
        : [...element.children].find((child) => child.tagName === 'IMG');
    if (image) {
      const src = image.getAttribute('src');
      if (!src?.startsWith('data:image/'))
        throw new Error('Unembedded QA image');
      if (element === image)
        return h('img', {
          src,
          style: { ...style, objectFit: css.objectFit || 'contain' },
        });

      return h(
        'div',
        { style },
        h('img', {
          src,
          style: {
            width: '100%',
            height: '100%',
            objectFit: css.backgroundSize === 'cover' ? 'cover' : 'contain',
          },
        }),
      );
    }
    return h(
      'div',
      { style },
      ...[...element.childNodes].map(node).filter(Boolean),
    );
  }
  const viewport = {
    position: 'relative',
    width: 390,
    maxWidth: 390,
    height: 844,
    maxHeight: 844,
    flexShrink: 0,
  };
  const tree = node(root);
  Object.assign(tree.props.style, viewport);
  const closet =
    modal && document.querySelector('[data-testid="native-review"]');
  let frame = tree;
  if (closet) {
    const underlay = node(closet);
    Object.assign(underlay.props.style, viewport);
    Object.assign(tree.props.style, { position: 'absolute', top: 0, left: 0 });
    frame = h(
      'div',
      { style: { display: 'flex', ...viewport, overflow: 'hidden' } },
      underlay,
      tree,
    );
  }
  const symbols = await readFile(
    '/System/Library/Fonts/Apple Symbols.ttf',
  ).catch(() => null);
  const svg = await satori(frame, {
    width: 390,
    height: 844,
    fonts: symbols
      ? [...fonts, { name: 'Apple Symbols', weight: 400, data: symbols }]
      : fonts,
  });
  return sharp(Buffer.from(svg)).resize(390, 844).png().toBuffer();
}
