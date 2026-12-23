import assert from 'node:assert/strict';
import { mountReview } from './native-app.mjs';
import { pickFixture } from './native-picker.mjs';

export async function journey(html, opts = {}) {
  const { window: w, close } = await mountReview(html, opts);
  const root = () =>
    [...w.document.querySelectorAll('[role=dialog]')].at(-1) ||
    w.document.querySelector('[data-testid="native-review"]');
  const name = (el) => el.getAttribute('aria-label') || el.textContent;
  const actions = () => [
    ...root().querySelectorAll(
      'button,[role=button],[role=radio],[role=checkbox]',
    ),
  ];
  function find(label) {
    const choices = actions();
    const found =
      choices.find((el) => name(el) === label) ??
      choices.find((el) => name(el).startsWith(label));
    assert(
      found,
      'Missing ' + label + ' in ' + actions().map(name).join(' / '),
    );
    return found;
  }
  const check = () => {
    if (w.__reviewErrors.length)
      throw new AggregateError(w.__reviewErrors, 'RN Web exception');
    assert(root(), 'Missing root');
  };
  async function settle() {
    // In steps: several windows share this process and each one needs its turn.
    for (let i = 0; i < 5; i++) await new Promise((r) => setTimeout(r, 40));
    check();
  }
  const has = (label) => actions().some((el) => name(el).startsWith(label));
  async function click(label) {
    for (let i = 0; i < 10 && !has(label); i++) await settle();
    const el = find(label);
    assert.notEqual(el.getAttribute('aria-disabled'), 'true', label);
    const opens = root().matches('[data-testid="native-review"]');
    el.click();
    await settle();
    if (opens) {
      // The web picker is a file input: there is no window until it answers.
      const waits = () =>
        !root().matches('[role=dialog]') &&
        !w.document.querySelector('input[type=file]');
      for (let i = 0; i < 12 && waits(); i++) await settle();
      assert(!waits(), 'Nothing opened after ' + label);
    }
  }
  async function pick(source) {
    await pickFixture(w, source);
    await settle();
  }
  /** For what takes its time, such as the prepared pictures. */
  async function until(text) {
    for (let i = 0; i < 20 && !root().textContent.includes(text); i++)
      await settle();
    expect(text);
  }
  async function type(value, index = 0) {
    const input = root().querySelectorAll('input:not([type=file]),textarea')[
      index
    ];
    assert(input, 'No text input');
    Object.getOwnPropertyDescriptor(
      input.tagName === 'TEXTAREA'
        ? w.HTMLTextAreaElement.prototype
        : w.HTMLInputElement.prototype,
      'value',
    ).set.call(input, value);
    input.dispatchEvent(new w.Event('input', { bubbles: true }));
    await settle();
  }
  function expect(text) {
    check();
    assert(
      root().textContent.includes(text),
      'Expected ' + text + ' in ' + root().textContent.slice(0, 300),
    );
  }
  function portrait(index, coat) {
    assert(
      root().querySelector(
        '[data-testid="portrait-' + index + '-' + Number(coat) + '"]',
      ),
      'Unexpected mirror outfit or layer',
    );
  }
  return {
    window: w,
    root,
    click,
    find,
    expect,
    pick,
    until,
    type,
    portrait,
    close,
    check,
  };
}
