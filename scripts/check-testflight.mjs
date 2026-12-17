// Read-only release check. No session, test photos or paid provider calls.
import { readFileSync } from 'node:fs';
import { fetchTryOnRoute } from '../src/ai/tryOnRemote.ts';
import { cloudConfig } from '../src/account/config.ts';

const profile = JSON.parse(
  readFileSync(new URL('../eas.json', import.meta.url), 'utf8'),
).build['testflight-photos'];
const env = { ...process.env, ...profile.env };
const config = cloudConfig({
  apiUrl: env.EXPO_PUBLIC_API_URL,
  supabaseUrl: env.EXPO_PUBLIC_SUPABASE_URL,
  supabaseKey: env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
});
const signal = AbortSignal.timeout(15000);
async function check() {
  const url = env.EXPO_PUBLIC_SUPABASE_URL;
  const key = env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!url?.startsWith('https://') || !key?.startsWith('sb_publishable_'))
    throw Error('Missing public Supabase configuration');
  const options = { redirect: 'error', signal, headers: { apikey: key } };
  const settings = await fetch(url + '/auth/v1/settings', options);
  if (!settings.ok || !(await settings.json()).external?.apple)
    throw Error('Apple sign-in is unavailable');
  const jwks = await fetch(url + '/auth/v1/.well-known/jwks.json', options);
  if (
    !jwks.ok ||
    !(await jwks.json()).keys.some((k) => ['ES256', 'RS256'].includes(k.alg))
  )
    throw Error('Missing asymmetric signing key');
  console.log('Supabase Auth OK');
  if (!config?.apiUrl.startsWith('https://'))
    throw Error('Missing HTTPS EXPO_PUBLIC_API_URL');
  const route = await fetchTryOnRoute(config.apiUrl, fetch, signal);
  if (
    !route?.sends ||
    route.simulated ||
    route.processors.join('|') !== 'OpenRouter|Google Vertex AI' ||
    route.retentionDays !== 90
  )
    throw Error('Check the live fitting service and its privacy settings');
  console.log('Try-on status OK');
}
check().catch((error) => {
  console.error(error.message);
  process.exitCode = 1;
});
