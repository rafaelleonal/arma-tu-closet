/** Only the picker-generated copy is disposable if handoff to the session fails. */
export function isPickerCopy(uri: string, cache: string | null) {
  if (!cache?.startsWith('file://')) return false;
  const prefix = cache.replace(/\/?$/, '/') + 'ImagePicker/';
  return (
    uri.startsWith(prefix) &&
    /^[a-z0-9_-]+\.(jpe?g|png|webp|heic|heif)$/i.test(uri.slice(prefix.length))
  );
}
