import test from 'node:test';
import assert from 'node:assert/strict';
import { isPickerCopy } from '../src/storage/pickerCache';

test('failed handoff can only discard a direct picker image inside the app cache', () => {
  const cache = 'file:///app/Caches/';
  const safe = cache + 'ImagePicker/1234-abcD.heic';
  assert.ok(isPickerCopy(safe, cache));
  assert.ok(isPickerCopy(safe, cache.slice(0, -1)));
  assert.equal(isPickerCopy(safe, null), false);
  for (const uri of [
    'content://photos/123',
    'file:///app/Documents/closet.jpg',
    cache + 'other.jpg',
    cache + 'ImagePicker/../private.jpg',
    cache + 'ImagePicker/a%2fb.jpg',
    cache + 'ImagePicker/dir/b.jpg',
    cache + 'ImagePicker/foo.mp4',
    cache + 'ImagePicker2/foo.jpg',
  ])
    assert.equal(isPickerCopy(uri, cache), false);
});
