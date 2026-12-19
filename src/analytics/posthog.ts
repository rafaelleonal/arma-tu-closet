import { metric, type Metric } from './events';

interface Options {
  token: string | undefined;
  platform: string;
  version: string;
  build: string;
  uuid: () => string;
  fetchImpl?: typeof fetch;
}

/** A single opt-in installation. No cookies, remote config, session recording or offline backlog. */
export function createAnalytics({
  token,
  platform,
  version,
  build,
  uuid,
  fetchImpl = fetch,
}: Options) {
  const configured = !!token && /^phc_[a-zA-Z0-9_-]+$/.test(token);
  let installation: string | undefined;
  const requests = new Set<AbortController>();
  function authorize(value?: string) {
    installation = undefined;
    for (const request of requests) request.abort();
    requests.clear();
    if (configured && value && isInstallation(value)) installation = value;
  }
  async function send(input: Metric) {
    if (!installation) return false;
    const parsed = metric.safeParse(input);
    if (!parsed.success) return false;
    const { event, ...fields } = parsed.data;
    const abort = new AbortController();
    requests.add(abort);
    const timer = setTimeout(() => abort.abort(), 8000);
    try {
      const timestamp = new Date().toISOString();
      const eventId = uuid();
      const response = await fetchImpl(
        'https://us.i.posthog.com/i/v1/analytics/events',
        {
          method: 'POST',
          credentials: 'omit',
          redirect: 'error',
          signal: abort.signal,
          headers: {
            'Content-Type': 'application/json',
            Authorization: 'Bearer ' + token,
            'PostHog-Sdk-Info': 'tenue/' + version,
            'PostHog-Request-Id': uuid(),
            'PostHog-Attempt': '1',
            'PostHog-Request-Timestamp': timestamp,
          },
          body: JSON.stringify({
            created_at: timestamp,
            batch: [
              {
                uuid: eventId,
                event,
                distinct_id: installation,
                timestamp,
                options: { process_person_profile: false },
                properties: {
                  ...fields,
                  platform,
                  version,
                  build,
                  $geoip_disable: true,
                },
              },
            ],
          }),
        },
      );
      if (!response.ok) return false;
      const body = await response.json();
      return body?.results?.[eventId.toLowerCase()]?.result === 'ok';
    } catch {
      // Analytics must never block saving or surface as a closet or try-on failure.
      return false;
    } finally {
      clearTimeout(timer);
      requests.delete(abort);
    }
  }
  return { configured, authorize, send };
}

export function isInstallation(value: string) {
  return /^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/i.test(
    value,
  );
}
