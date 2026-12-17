import { readFileSync } from 'node:fs';
import { session, route } from '../server/local-fitting.mjs';
import { es } from '../src/i18n/es.ts';
import { en } from '../src/i18n/en.ts';

const html = readFileSync(
  new URL('./local-fitting.html', import.meta.url),
  'utf8',
);
function page(nonce, token, language) {
  const lang = language?.startsWith('en') ? 'en' : 'es';
  const t = (lang === 'en' ? en : es).localFitting;
  const values = {
    ...t,
    lang,
    nonce,
    token,
    consent: t.consent(route.processors.join(t.join), route.retentionDays),
  };
  return html.replace(/{{(\w+)}}/g, (_, key) => values[key]);
}
const server = session(page);
const port = Number(process.argv[2] ?? 8097);
server.listen(port, '127.0.0.1', () =>
  console.log(`http://127.0.0.1:${port}/`),
);
setTimeout(() => server.close(), 60 * 60 * 1000).unref();
