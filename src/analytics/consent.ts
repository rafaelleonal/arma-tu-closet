import { isInstallation } from './posthog';

type Choice = 'unavailable' | 'loading' | 'ask' | 'on' | 'off';
type Store = {
  read: () => Promise<string | null>;
  write: (value: string) => Promise<void>;
};
export function createConsent(
  configured: boolean,
  store: Store,
  uuid: () => string,
  authorize: (id?: string) => void,
) {
  let snapshot: { choice: Choice; busy: boolean; error: boolean } = {
    choice: configured ? 'loading' : 'unavailable',
    busy: false,
    error: false,
  };
  const listeners = new Set<() => void>();
  function update(choice: Choice, busy = false, error = false) {
    snapshot = { choice, busy, error };
    listeners.forEach((fn) => fn());
  }
  async function load() {
    if (snapshot.choice !== 'loading' || snapshot.busy) return;
    update('loading', true);
    try {
      const stored = await store.read();
      if (stored && isInstallation(stored)) {
        authorize(stored);
        update('on');
      } else update(stored === 'off' ? 'off' : 'ask');
    } catch {
      update('off', false, true);
    }
  }
  async function choose(enable: boolean) {
    if (
      snapshot.busy ||
      snapshot.choice === 'unavailable' ||
      snapshot.choice === 'loading'
    )
      return;
    authorize();
    update('off', true);
    try {
      const value = enable ? uuid() : 'off';
      await store.write(value);
      if (enable) authorize(value);
      update(enable ? 'on' : 'off');
    } catch {
      update('off', false, true);
    }
  }
  return {
    load,
    choose,
    get: () => snapshot,
    subscribe(fn: () => void) {
      listeners.add(fn);
      return () => {
        listeners.delete(fn);
      };
    },
  };
}
