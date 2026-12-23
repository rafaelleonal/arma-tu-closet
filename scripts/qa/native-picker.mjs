// DOM support for the real Expo web picker in offline JSDOM QA.
// This does not simulate app state or verify a native camera/photo library.
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import sharp from 'sharp';

const fixture = new URL(
  '../../assets/demo/chamarra-mezclilla.png',
  import.meta.url,
);
const pause = () => new Promise((resolve) => setTimeout(resolve, 10));

/** Call after clicking the app's camera/library action. */
export async function pickFixture(window, source) {
  assert(
    ['camera', 'library', 'cancel'].includes(source),
    'Unknown picker source',
  );
  const inputs = window.document.querySelectorAll('input[type="file"]');
  assert.equal(inputs.length, 1, 'Expected exactly one real Expo picker input');
  const input = inputs[0];
  assert.equal(input.getAttribute('data-testid'), 'file-input');
  assert.deepEqual(input.accept.split(',').filter(Boolean), ['image/*']);
  assert(!input.multiple, 'QA expects single-image selection');
  const capture = input.getAttribute('capture');
  if (source === 'camera') assert.equal(capture, 'camera');
  if (source === 'library') assert.equal(capture, null);
  if (source === 'cancel') {
    assert(capture === null || capture === 'camera', 'Unexpected capture mode');
    input.dispatchEvent(new window.Event('cancel'));
    await pause();
    assert(!input.isConnected, 'Expo did not remove the canceled picker');
    return { canceled: true, capture };
  }

  const bytes = await readFile(fixture);
  const { width, height } = await sharp(bytes).metadata();
  assert(width && height, 'Fixture image could not be decoded');
  const file = new window.File([bytes], 'chamarra-mezclilla.png', {
    type: 'image/png',
  });
  const originalImage = window.Image;
  const originalCreate = window.URL.createObjectURL;
  const originalRevoke = window.URL.revokeObjectURL;
  const urls = new Set();
  const revoked = new Set();
  let sequence = 0;
  let decoded = 0;
  window.URL.createObjectURL = (blob) => {
    assert.equal(blob, file, 'Only the selected fixture may get a blob URL');
    const url = `blob:https://tenue.invalid/qa-fixture-${++sequence}`;
    urls.add(url);
    return url;
  };
  window.URL.revokeObjectURL = (url) => {
    assert(urls.has(url), 'Attempt to revoke an unrelated blob URL');
    revoked.add(url);
  };
  // JSDOM has File/FileReader but no image decoder or blob URL implementation.
  // Preserve real image elements and supply metadata only for this fixture URL.
  window.Image = function (...args) {
    const image = new originalImage(...args);
    const src = Object.getOwnPropertyDescriptor(
      window.HTMLImageElement.prototype,
      'src',
    );
    Object.defineProperty(image, 'src', {
      configurable: true,
      get() {
        return src.get.call(image);
      },
      set(value) {
        if (!urls.has(value)) return src.set.call(image, value);
        image.setAttribute('src', value);
        Object.defineProperties(image, {
          naturalWidth: { value: width, configurable: true },
          naturalHeight: { value: height, configurable: true },
        });
        decoded++;
        window.queueMicrotask(() =>
          image.dispatchEvent(new window.Event('load')),
        );
      },
    });
    return image;
  };
  try {
    Object.defineProperty(input, 'files', {
      configurable: true,
      value: [file],
    });
    input.dispatchEvent(new window.Event('change', { bubbles: true }));
    for (let attempt = 0; attempt < 200 && input.isConnected; attempt++)
      await pause();
    assert(
      !input.isConnected,
      'Expo picker did not finish reading the fixture',
    );
    await pause();
    assert.equal(decoded, 1, 'Expo did not request fixture image metadata');
    assert.equal(urls.size, 1, 'Expo did not create the fixture blob URL');
    assert.equal(
      revoked.size,
      1,
      'The app did not release the picker blob URL',
    );
    return { canceled: false, capture, width, height };
  } finally {
    window.Image = originalImage;
    if (originalCreate) window.URL.createObjectURL = originalCreate;
    else delete window.URL.createObjectURL;
    if (originalRevoke) window.URL.revokeObjectURL = originalRevoke;
    else delete window.URL.revokeObjectURL;
  }
}
