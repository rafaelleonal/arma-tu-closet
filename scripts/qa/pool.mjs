/** Each journey has its own window, so a few run at once; the output keeps the order. */
export async function runJourneys(jobs, size = 3) {
  const results = [];
  let next = 0;
  await Promise.all(
    Array.from({ length: size }, async () => {
      while (next < jobs.length) {
        const index = next++;
        const { name, run } = jobs[index];
        results[index] = await run().then(
          () => ({ name }),
          (error) => ({ name, error }),
        );
      }
    }),
  );
  for (const { name, error } of results)
    console.log(error ? '✗' : '✓', name, error ?? '');
  const failed = results.filter(({ error }) => error).length;
  console.log(`${results.length - failed}/${results.length}`);
  if (failed) process.exit(1);
}
