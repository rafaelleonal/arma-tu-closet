import test from 'node:test';
import assert from 'node:assert/strict';
import { fittingPreference } from '../src/storage/fittingPreference';

const documents = 'file:///app/';
const results = documents + 'try-on-person/results/';
function phone(existing: string[] = []) {
  const files = new Set(existing);
  const open = () =>
    fittingPreference(
      {
        async getInfoAsync(path) {
          return { exists: files.has(path) };
        },
        async writeAsStringAsync(path) {
          files.add(path);
        },
        async deleteAsync(path) {
          files.delete(path);
        },
        async moveAsync({ from, to }) {
          assert.ok(files.delete(from));
          files.add(to);
        },
      },
      documents,
      results,
    );
  return {
    open,
    files,
    clearPhotoAndResults() {
      for (const path of files)
        if (path.startsWith(documents + 'try-on-person/')) files.delete(path);
    },
  };
}

test('a first fitting starts on, but pausing before any result survives reopening and clearing', async () => {
  const device = phone();
  assert.equal(await device.open().enabled(), true);
  assert.equal(device.files.size, 0);
  await device.open().pause(true);
  device.clearPhotoAndResults();
  assert.equal(await device.open().enabled(), false);
  await device.open().pause(false);
  assert.equal(await device.open().enabled(), true);
});
test('a pause from build 20 survives an upgrade and removal of the original library', async () => {
  const photo = results + 'trial.jpg';
  const device = phone([photo, results + 'paused']);
  assert.equal(await device.open().enabled(), false);
  assert.ok(device.files.has(photo));
  device.clearPhotoAndResults();
  assert.equal(await device.open().enabled(), false);
  await device.open().pause(false);
  assert.equal(await device.open().enabled(), true);
});
test('a saved result alone does not override the latest memory choice', async () => {
  const photo = results + 'trial.jpg';
  const device = phone([photo]);
  const prefs = device.open();
  assert.equal(await prefs.enabled(), true);
  await prefs.pause(true);
  assert.equal(await prefs.enabled(), false);
  assert.ok(device.files.has(photo));
  await prefs.pause(false);
  assert.ok(device.files.has(photo));
  assert.equal(await prefs.enabled(), true);
});
