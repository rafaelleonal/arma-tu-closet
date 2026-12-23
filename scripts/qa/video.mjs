// Encode directly into a single temporary file. Leave the previous MP4 intact
// until the new one passes the size, frame count and full decode checks.
import assert from 'node:assert/strict';
import { spawn, execFileSync } from 'node:child_process';
import { once } from 'node:events';
import { mkdir, mkdtemp, rename, rm, stat, statfs } from 'node:fs/promises';
import { dirname, join, resolve } from 'node:path';
import sharp from 'sharp';
import { openBrowser } from './browser.mjs';
import { diagnosticRenderer, fonts } from './dom-frame.mjs';
import { fps, frameSvg, height, stage, width } from './film.mjs';
import { session } from './session.mjs';
import { steps as prototypeSteps } from './story.mjs';
import { appScenes, appSteps } from './native-story.mjs';
import { fitScenes, fitSteps } from './fit-story.mjs';
const fit = process.argv.includes('--fit');
const app = process.argv.includes('--app');
const steps = fit ? fitSteps : app ? appSteps : prototypeSteps;

const simulated = process.argv.includes('--dom');
const mode = app || fit ? 'app' : simulated ? 'dom' : 'browser';
const dest = resolve(
  fit
    ? 'output/qa/Tenue-directo.mp4'
    : app
      ? 'output/qa/Tenue-tienda.mp4'
      : 'output/qa/Tenue-01E.mp4',
);
const folder = dirname(dest);
const limit = 15 * 1024 ** 2;
const total = steps.reduce((n, s) => n + Math.round(s.seconds * fps), 0);

function validate(path) {
  const data = JSON.parse(
    execFileSync(
      'ffprobe',
      [
        '-v',
        'error',
        '-show_entries',
        'stream=codec_name,width,height,nb_frames',
        '-of',
        'json',
        path,
      ],
      { encoding: 'utf8' },
    ),
  );
  const [stream] = data.streams;
  assert.equal(stream.codec_name, 'h264');
  assert.equal(stream.width, width);
  assert.equal(stream.height, height);
  assert.equal(Number(stream.nb_frames), total);
  execFileSync('ffmpeg', [
    '-v',
    'error',
    '-xerror',
    '-i',
    path,
    '-f',
    'null',
    '-',
  ]);
}

async function* scenes() {
  const type = await fonts();
  if (fit) {
    yield* fitScenes(type);
    return;
  }
  if (app) {
    yield* appScenes(type);
    return;
  }
  const browser = simulated ? null : await openBrowser();
  const run = session();
  try {
    const view = await browser?.start();
    const draw = simulated ? await diagnosticRenderer(run) : null;
    let from = 0;
    for (const [i, step] of steps.entries()) {
      run.check(step.screen);
      const shot = browser
        ? await view.shot(run, step.next)
        : await draw(step.next);
      assert.equal(shot.page, step.screen);
      const frames = Math.round(step.seconds * fps);
      console.log(i + 1, shot.page, step.heading);
      yield { from, frames, ...(await stage(shot, step, type, mode)) };
      from += frames;
      const a = step.next;
      if (!a) continue;
      if (typeof a === 'string') run.go(a, steps[i + 1].screen);
      else run.input(a.field, a.value);
      await view?.act(a);
    }
    assert.equal(from, total);
  } finally {
    run.close();
    await browser?.close();
  }
}

async function encode(path) {
  const encoder = spawn(
    'ffmpeg',
    [
      '-v',
      'error',
      '-f',
      'rawvideo',
      '-pixel_format',
      'rgb24',
      '-video_size',
      width + 'x' + height,
      '-framerate',
      String(fps),
      '-i',
      'pipe:0',
      '-an',
      '-c:v',
      'libx264',
      '-threads',
      '3',
      '-preset',
      'veryfast',
      '-crf',
      '21',
      '-pix_fmt',
      'yuv420p',
      '-movflags',
      '+faststart',
      '-fs',
      String(limit),
      path,
    ],
    { stdio: ['pipe', 'ignore', 'inherit'] },
  );
  const done = once(encoder, 'close');
  let failure;
  encoder.stdin.on('error', (err) => {
    failure = err;
  });
  try {
    for await (const scene of scenes()) {
      for (let i = 0; i < scene.frames; i++) {
        if (failure) throw failure;
        const svg = frameSvg(scene, scene.from + i, total);
        const rgb = await sharp(svg).removeAlpha().raw().toBuffer();
        assert.equal(rgb.length, width * height * 3);
        if (!encoder.stdin.write(rgb)) await once(encoder.stdin, 'drain');
      }
    }
    encoder.stdin.end();
    const [code] = await done;
    assert.equal(code, 0, 'Falló FFmpeg');
  } finally {
    // While it waits for frames, FFmpeg ignores a polite stop and would hide the real error.
    if (encoder.exitCode === null) encoder.kill('SIGKILL');
    await done;
  }
}
await mkdir(folder, { recursive: true });
const disk = await statfs(folder);
assert.ok(
  disk.bavail * disk.bsize >= 2 * 1024 ** 3,
  'Se necesitan 2 GiB libres de margen para el render local',
);
for (const tool of ['ffmpeg', 'ffprobe']) execFileSync(tool, ['-version']);
const scratch = await mkdtemp(join(folder, '.video-'));
try {
  const tmp = join(scratch, 'review.mp4');
  console.log('Entorno de prueba:', mode, total, 'fotogramas');
  await encode(tmp);
  assert.ok((await stat(tmp)).size < limit, 'La evidencia excede 15 MiB');
  validate(tmp);
  await rename(tmp, dest);
  console.log(dest, (await stat(dest)).size, 'bytes', total / fps, 'segundos');
} finally {
  await rm(scratch, { recursive: true, force: true });
}
