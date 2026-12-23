import type { TryOnRoute } from '../ai/tryOn';

/**
 * The one-time permission of ¿Lo compro? to send photos. It names who receives them and for how
 * long: if either changes, it no longer counts and the notice is shown again. The Mirror of Hoy
 * and Mi clóset does not read it and keeps asking every time.
 */
export const CONSENT_KEY = '@tenue/purchase-consent/v1';
type Terms = Pick<TryOnRoute, 'processors' | 'retentionDays'>;
type Storage = {
  getItem: (key: string) => Promise<string | null>;
  setItem: (key: string, value: string) => Promise<void>;
  removeItem: (key: string) => Promise<void>;
};
export type PurchaseConsent = ReturnType<typeof createPurchaseConsent>;

const terms = ({ processors, retentionDays }: Terms) =>
  JSON.stringify({ version: 1, processors, retentionDays });

export function createPurchaseConsent(storage: Storage) {
  return {
    /** Anything that is not exactly this permission, or cannot be read, means asking again. */
    covers: async (route: Terms) =>
      (await storage.getItem(CONSENT_KEY).catch(() => null)) === terms(route),
    given: async () => (await storage.getItem(CONSENT_KEY)) !== null,
    give: (route: Terms) => storage.setItem(CONSENT_KEY, terms(route)),
    withdraw: () => storage.removeItem(CONSENT_KEY),
  };
}
