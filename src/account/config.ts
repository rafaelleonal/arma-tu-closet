/**
 * Where this build's optional account and cloud features live. Absent in builds without a
 * backend: then there is no account at all and nothing leaves the phone.
 */
export interface CloudConfig {
  /** The app's API, without a trailing slash: `https://…` or a loopback address in development. */
  apiUrl: string;
  /** Supabase Auth, `…/auth/v1`. It only issues the session; the API decides everything else. */
  authUrl: string;
  /** Supabase's publishable key. It identifies the project and grants nothing by itself. */
  publishableKey: string;
}

export interface CloudEnvironment {
  apiUrl?: string;
  supabaseUrl?: string;
  supabaseKey?: string;
}

const LOOPBACK = ['localhost', '127.0.0.1', '[::1]'];

/** An `https` origin, or plain `http` only on this machine, with no credentials or query. */
function origin(value: string | undefined): string | undefined {
  const text = value?.trim();
  if (!text) return undefined;
  let url: URL;
  try {
    url = new URL(text);
  } catch {
    return undefined;
  }
  const secure =
    url.protocol === 'https:' ||
    (url.protocol === 'http:' && LOOPBACK.includes(url.hostname));
  if (!secure || url.username || url.password || url.search || url.hash)
    return undefined;
  return url.toString().replace(/\/+$/, '');
}

/**
 * Read once per build. Expo only inlines `process.env.EXPO_PUBLIC_*` when written out in full,
 * so each one is named here. Any missing or unsafe value turns the whole cloud side off.
 */
export function cloudConfig(
  env: CloudEnvironment = {
    apiUrl: process.env.EXPO_PUBLIC_API_URL,
    supabaseUrl: process.env.EXPO_PUBLIC_SUPABASE_URL,
    supabaseKey: process.env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
  },
): CloudConfig | undefined {
  const apiUrl = origin(env.apiUrl);
  const supabaseUrl = origin(env.supabaseUrl);
  const publishableKey = env.supabaseKey?.trim();
  if (!apiUrl || !supabaseUrl || !publishableKey) return undefined;
  return { apiUrl, authUrl: `${supabaseUrl}/auth/v1`, publishableKey };
}
