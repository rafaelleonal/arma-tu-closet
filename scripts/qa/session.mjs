import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { JSDOM, VirtualConsole } from 'jsdom';

export const html = await readFile(
  new URL('../marketplace/approved.html', import.meta.url),
  'utf8',
);

export function session() {
  const errors = [];
  const states = [];
  const network = [];
  const dom = new JSDOM(html, {
    url: 'https://tenue-review.invalid/',
    pretendToBeVisual: true,
    runScripts: 'dangerously',
    virtualConsole: new VirtualConsole().on('jsdomError', (error) =>
      errors.push(error.message),
    ),
    beforeParse(window) {
      window.openai = {
        widgetState: null,
        setWidgetState: async (state) => states.push(state),
      };
      window.fetch = (...args) => {
        network.push(args);
        throw new Error('Solicitud de red inesperada');
      };
      window.XMLHttpRequest.prototype.send = function () {
        network.push('XMLHttpRequest');
        throw new Error('Solicitud de red inesperada');
      };
    },
  });
  const { window } = dom;
  const root = window.document.getElementById('tenue-origen');
  assert.ok(root);
  const all = (selector) => [...root.querySelectorAll(selector)];
  const one = (selector) => {
    const element = root.querySelector(selector);
    assert.ok(element, selector);
    return element;
  };
  const button = (action) =>
    all(`[data-ir="${action}"]`).find((item) => !item.closest('[hidden]'));
  const check = (page) => {
    assert.deepEqual(
      all('section:not([hidden])').map((item) => item.dataset.pantalla),
      [page],
    );
    assert.deepEqual(errors, []);
    assert.deepEqual(network, []);
  };
  const go = (action, page) => {
    const element = button(action);
    assert.ok(element, `Acción visible: ${action}`);
    assert.equal(element.disabled, false, `Acción habilitada: ${action}`);
    element.click();
    check(page);
  };
  const input = (name, value) => {
    const element = one(`#tt-${name}`);
    element.value = value;
    element.dispatchEvent(new window.Event('input', { bubbles: true }));
  };
  const key = (value) => {
    window.document.activeElement.dispatchEvent(
      new window.KeyboardEvent('keydown', { key: value, bubbles: true }),
    );
  };
  const photo = () => one('.conjunto .foto').className;
  const physical = () => {
    go('abrir', 'inicio');
    go('comprar', 'camara');
    go('disparar', 'foto');
    go('usarFoto', 'outfits');
  };
  const online = () => {
    go('online', 'web');
    go('compartir', 'compartir');
    go('tenue', 'enlace');
    go('usarEnlace', 'outfits');
  };
  return {
    window,
    all,
    one,
    button,
    check,
    go,
    input,
    key,
    photo,
    physical,
    online,
    states,
    close: () => window.close(),
  };
}
