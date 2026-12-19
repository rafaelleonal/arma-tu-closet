type Files = {
  getInfoAsync(path: string): Promise<{ exists: boolean }>;
  moveAsync(options: { from: string; to: string }): Promise<void>;
  writeAsStringAsync(path: string, value: string): Promise<void>;
  deleteAsync(path: string, options: { idempotent: true }): Promise<void>;
};

/** The opt-out survives both an empty library and deletion of the base photo.
 * Calls run on the library queue, including migration of the build 20 marker. */
export function fittingPreference(
  fs: Files,
  documents: string,
  results: string,
) {
  const marker = documents + 'try-on-memory-paused';
  const legacy = results + 'paused';
  return {
    async enabled() {
      if ((await fs.getInfoAsync(marker)).exists) return false;
      if (!(await fs.getInfoAsync(legacy)).exists) return true;
      await fs.moveAsync({ from: legacy, to: marker });
      return false;
    },
    async pause(paused: boolean) {
      if (paused) return fs.writeAsStringAsync(marker, '1');
      await fs.deleteAsync(legacy, { idempotent: true });
      await fs.deleteAsync(marker, { idempotent: true });
    },
  };
}
