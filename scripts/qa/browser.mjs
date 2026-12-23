import assert from 'node:assert/strict';
import { html, session } from './session.mjs';
import { steps } from './story.mjs';
import { createRequire } from 'node:module';
import { pathToFileURL } from 'node:url';

const require = createRequire(import.meta.url);

/** Optional real-browser capture. Uses only the supplied trusted local HTML. */
export async function openBrowser() {
  let chromium;
  try {
    ({ chromium } = require('playwright'));
  } catch (cause) {
    throw new Error(
      'Playwright opcional no disponible. Proporciona una instalación existente mediante NODE_PATH; este script no instala dependencias.',
      { cause },
    );
  }
  const browser = await chromium.launch({ headless: true });
  return {
    async start(width = 390, dark = false) {
      assert.ok(Number.isInteger(width) && width > 0, 'Ancho inválido');
      const context = await browser.newContext({
        viewport: { width, height: 1000 },
        colorScheme: dark ? 'dark' : 'light',
        reducedMotion: 'reduce',
        serviceWorkers: 'block',
      });
      await context.route('**/*', (route) => route.abort());
      const page = await context.newPage();
      const errors = [];
      page.on('pageerror', (error) => errors.push(error.message));
      await page.setContent(
        `<!doctype html><html><head><meta name="viewport" content="width=device-width, initial-scale=1"><style>:root{color-scheme:${dark ? 'dark' : 'light'}}body{margin:0}</style></head><body>${html}</body></html>`,
        { waitUntil: 'load' },
      );
      const screen = page.locator('.pantalla');
      assert.equal(await screen.count(), 1, 'Se espera una única .pantalla');
      const visible = () => screen.locator('section[data-pantalla]:visible');
      return {
        close: () => context.close(),
        async act(action) {
          assert.equal(
            await visible().count(),
            1,
            'Debe haber una sección visible',
          );
          if (typeof action === 'string') {
            assert.match(action, /^[A-Za-z][A-Za-z0-9]*$/, 'Acción inválida');
            const button = page
              .locator(`[data-ir="${action}"]:visible`)
              .first();
            assert.ok(await button.isVisible(), `Acción no visible: ${action}`);
            assert.ok(
              await button.isEnabled(),
              `Acción deshabilitada: ${action}`,
            );
            await button.click();
          } else {
            assert.ok(action && ['ancho', 'largo'].includes(action.field));
            assert.equal(typeof action.value, 'string');
            const field = page.locator(`#tt-${action.field}`);
            assert.ok(
              await field.isVisible(),
              `Campo no visible: ${action.field}`,
            );
            await field.fill(action.value);
          }
        },
        async shot(run, target) {
          assert.equal(
            await visible().count(),
            1,
            'Debe haber una sección visible',
          );
          const overflow = await visible().evaluate((section) => ({
            document: document.documentElement.scrollWidth > innerWidth + 1,
            section: section.scrollWidth > section.clientWidth + 1,
          }));
          assert.deepEqual(
            overflow,
            { document: false, section: false },
            `Desbordamiento horizontal a ${width}px (${dark ? 'oscuro' : 'claro'})`,
          );
          assert.deepEqual(errors, [], 'Errores de JavaScript en navegador');
          const active = await visible().evaluate(state);
          assert.deepEqual(
            active,
            state(run.one('section:not([hidden])')),
            'La vista del navegador no corresponde a la sesión de control',
          );
          let tap = null;
          if (typeof target === 'string') {
            const button = screen
              .locator('[data-ir="' + target + '"]:visible')
              .first();
            if (await button.count()) {
              const box = await button.boundingBox(),
                viewport = await screen.boundingBox();
              assert.ok(box && viewport);
              tap = {
                x: box.x - viewport.x + box.width / 2,
                y: box.y - viewport.y + box.height / 2,
              };
            }
          }
          return {
            png: await screen.screenshot({
              type: 'png',
              animations: 'disabled',
            }),
            page: active.page,
            tap,
          };
        },
      };
    },
    close: () => browser.close(),
  };
}

// Self-contained for evaluation in both Playwright and the control DOM.
function state(section) {
  const all = (selector) =>
    [...section.querySelectorAll(selector)].filter(
      (el) => !el.closest('[hidden]'),
    );
  return {
    page: section.dataset.pantalla,
    photos: all('.foto').map((el) => [
      el.className,
      el.getAttribute('aria-label'),
    ]),
    buttons: all('[data-ir]').map((el) => [
      el.dataset.ir,
      el.getAttribute('aria-pressed'),
      el.disabled,
    ]),
    fields: all('input').map((el) => el.value),
    results: all('output,[data-fin],[data-decision],[data-origen]').map(
      (el) => el.textContent,
    ),
  };
}

async function smoke() {
  const browser = await openBrowser();
  try {
    for (const width of [320, 390])
      for (const dark of [false, true]) {
        const view = await browser.start(width, dark);
        const run = session();
        try {
          for (const [index, { screen, next }] of steps.entries()) {
            run.check(screen);
            const shot = await view.shot(run, next);
            assert.equal(shot.page, screen);
            assert.ok(shot.png.length > 0);
            if (!next) continue;
            await view.act(next);
            if (typeof next === 'string') run.go(next, steps[index + 1].screen);
            else run.input(next.field, next.value);
          }
          console.log(
            'OK',
            width,
            dark ? 'oscuro' : 'claro',
            steps.length,
            'pasos',
          );
        } finally {
          run.close();
          await view.close();
        }
      }
  } finally {
    await browser.close();
  }
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href)
  await smoke();
