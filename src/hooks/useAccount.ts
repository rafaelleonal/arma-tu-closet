import { useEffect, useSyncExternalStore } from 'react';
import { cloudConfig } from '../account/config';
import {
  accountState,
  startAccount,
  subscribeAccount,
} from '../account/session';
import { fetchTryOnRoute } from '../ai/tryOnRemote';
import { tryOnRoute, type TryOnRoute } from '../ai/tryOn';

/** The optional account, shared by every screen that shows it. */
export function useAccount() {
  const state = useSyncExternalStore(
    subscribeAccount,
    accountState,
    accountState,
  );
  useEffect(() => startAccount(), []);
  return state;
}

/** What `GET /api/status` said about the fitting room, read once per launch. */
let remote: TryOnRoute | undefined;
let asked = false;
const routeListeners = new Set<() => void>();

// Only future sessions see the new notice. An open session keeps its confirmed route.
export function updateTryOnRoute(route: TryOnRoute | undefined) {
  remote = route;
  routeListeners.forEach((listener) => listener());
}

function askRoute() {
  const config = cloudConfig();
  if (asked || !config) return;
  asked = true;
  void fetchTryOnRoute(config.apiUrl).then(updateTryOnRoute);
}

/** After a launch without network, an explicit retry asks the service again. */
export function retryTryOnRoute() {
  if (remote) return;
  asked = false;
  askRoute();
}

function subscribeRoute(listener: () => void) {
  routeListeners.add(listener);
  return () => {
    routeListeners.delete(listener);
  };
}

const remoteRoute = () => remote;

/**
 * The route this device can use now. The service's route needs a way to sign in, so only an
 * iPhone with Apple's sheet gets it; elsewhere a development build falls back to the simulation.
 */
export function useTryOnRoute(): TryOnRoute | undefined {
  const { appleAvailable } = useAccount();
  const fetched = useSyncExternalStore(
    subscribeRoute,
    remoteRoute,
    remoteRoute,
  );
  // Only a device that can sign in asks the service; elsewhere its route could not be used.
  useEffect(() => {
    if (appleAvailable) askRoute();
  }, [appleAvailable]);
  return tryOnRoute(appleAvailable ? fetched : undefined);
}
