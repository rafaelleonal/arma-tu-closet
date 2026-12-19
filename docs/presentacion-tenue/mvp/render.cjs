const { Buffer } = require('node:buffer');
const fs = require('node:fs');
const path = require('node:path');
const { tmpdir } = require('node:os');
const { pathToFileURL } = require('node:url');
const { chromium } = require(process.env.PLAYWRIGHT_CORE || 'playwright-core');
const { once } = require('node:events');
const { spawn } = require('node:child_process');
const { buildAtlas } = require('./atlas.cjs');

const full = process.argv[2] === '--full';
const frames = 60 * (full ? 28 : 9);
const name = full ? 'Tenue-28s.mp4' : 'Tenue-9s.mp4';
const here = path.dirname(module.filename);
async function render(p) {
  await p.goto(pathToFileURL(path.resolve('atlas.png')).href);
  await p.addScriptTag({
    content: fs.readFileSync(
      path.join(path.dirname(module.filename), 'motion.js'),
      'utf8',
    ),
  });
  if (full)
    await p.addScriptTag({
      content: fs.readFileSync(path.join(here, '../full/motion.js'), 'utf8'),
    });
  await p.evaluate(
    async (layers) => {
      const atlas = document.images[0];
      await atlas.decode();
      const images = {};
      for (const [k, l] of Object.entries(layers)) {
        const im = await createImageBitmap(
          atlas,
          l.x * 2,
          l.y * 2,
          l.w * 2,
          l.h * 2,
        );
        Object.assign(im, l);
        images[k] = im;
      }
      const canvas = document.createElement('canvas');
      canvas.width = 1920;
      canvas.height = 1080;
      const c = canvas.getContext('2d', {
        alpha: false,
        willReadFrequently: true,
      });
      c.scale(1.5, 1.5);
      c.imageSmoothingQuality = 'high';
      window.render = (t) => {
        c.clearRect(0, 0, 1280, 720);
        window.animate(c, images, t);
        return canvas.toDataURL('image/jpeg', 0.976).split(',')[1];
      };
    },
    JSON.parse(fs.readFileSync('layers.json')),
  );

  const ff = spawn(
    'ffmpeg',
    [
      '-loglevel',
      'error',
      '-y',
      '-f',
      'image2pipe',
      '-framerate',
      '60',
      '-vcodec',
      'mjpeg',
      '-i',
      '-',
      '-f',
      'f32le',
      '-ar',
      '48000',
      '-ac',
      '2',
      '-i',
      'music.f32',
      '-af',
      full ? 'volume=4dB' : 'volume=2dB',
      '-c:a',
      'aac',
      '-b:a',
      '192k',
      '-movflags',
      '+faststart',
      '-vf',
      'scale=out_color_matrix=bt709:out_range=tv,format=yuv420p',
      '-colorspace',
      'bt709',
      '-color_primaries',
      'bt709',
      '-color_trc',
      'bt709',
      '-c:v',
      'libx264',
      '-preset',
      'fast',
      '-crf',
      '15',
      '-threads',
      '4',
      name,
    ],
    { stdio: ['pipe', 'inherit', 'inherit'] },
  );
  const done = once(ff, 'close');
  for (let i = 0; i < frames; i++) {
    const jpg = await p.evaluate((i) => window.render(i / 60), i);
    if (!ff.stdin.write(Buffer.from(jpg, 'base64')))
      await once(ff.stdin, 'drain');
    if (i % 120 === 0) console.log(i + ' / ' + frames);
  }
  ff.stdin.end();

  const [status] = await done;
  if (status !== 0) throw new Error('FFmpeg failed: ' + status);
}

async function main() {
  const original = process.cwd();
  const temp = fs.mkdtempSync(path.join(tmpdir(), 'tenue-mvp-'));
  const target = path.resolve(process.argv[full ? 3 : 2] || name);
  const browser = await chromium.launch();
  try {
    process.chdir(temp);
    require('./score.cjs')(full);
    const page = await browser.newPage({
      viewport: { width: 2300, height: 1400 },
      deviceScaleFactor: 2,
    });
    await buildAtlas(page, path.resolve(here, '..'), full);
    await render(page);
    fs.copyFileSync(name, target, fs.constants.COPYFILE_EXCL);
    console.log(target);
  } finally {
    await browser.close();
    process.chdir(original);
    fs.rmSync(temp, { recursive: true, force: true });
  }
}
main().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});
