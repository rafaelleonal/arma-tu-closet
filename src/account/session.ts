import { AuthClient, type GoTrueClient } from '@supabase/auth-js';
import * as AppleAuthentication from 'expo-apple-authentication';
import * as Crypto from 'expo-crypto';
import * as SecureStore from 'expo-secure-store';
import { AppState, Platform } from 'react-native';
import { AccountError, deleteAccount, type AccountDeletion } from './api';
import { cloudConfig } from './config';

/**
 * The optional account. It exists only so the fitting room can send photos to the app's API
 * under a quota: the closet never needs it and nothing in the saved document depends on it.
 * Sign-in is Apple's own sheet, with no name or email requested; Supabase turns Apple's token
 * into the session the API verifies.
 */

export interface AccountState {
  /** This build has a backend at all. */
  configured: boolean;
  /** This device can show Apple's sign-in sheet. */
  appleAvailable: boolean;
  signedIn: boolean;
  /** The stored session has been read; before that `signedIn` is not known yet. */
  ready: boolean;
}

const config = cloudConfig();
let state: AccountState = {
  configured: !!config,
  appleAvailable: false,
  signedIn: false,
  ready: !config,
};
const listeners = new Set<() => void>();

function set(patch: Partial<AccountState>) {
  state = { ...state, ...patch };
  listeners.forEach((listener) => listener());
}

export function subscribeAccount(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function accountState(): AccountState {
  return state;
}

/** The session stays in the keychain, on this device only; it never reaches the saved document. */
const keychain = {
  getItem: (key: string) => SecureStore.getItemAsync(key),
  setItem: (key: string, value: string) =>
    SecureStore.setItemAsync(key, value, {
      keychainAccessible: SecureStore.AFTER_FIRST_UNLOCK_THIS_DEVICE_ONLY,
    }),
  removeItem: (key: string) => SecureStore.deleteItemAsync(key),
};

let client: GoTrueClient | undefined;
function auth(): GoTrueClient | undefined {
  if (!config || Platform.OS === 'web') return undefined;
  client ??= new AuthClient({
    url: config.authUrl,
    headers: { apikey: config.publishableKey },
    storageKey: 'arma-tu-outfit.session',
    storage: keychain,
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false,
  });
  return client;
}

let started = false;
/** Reads the stored session once, and keeps it fresh only while the app is in front. */
export function startAccount() {
  const authClient = auth();
  if (started || !authClient) return;
  started = true;
  AppleAuthentication.isAvailableAsync()
    .then((appleAvailable) => set({ appleAvailable }))
    .catch(() => set({ appleAvailable: false }));
  authClient.onAuthStateChange((_event, session) =>
    set({ signedIn: !!session, ready: true }),
  );
  AppState.addEventListener('change', (next) => {
    if (next === 'active') void authClient.startAutoRefresh();
    else void authClient.stopAutoRefresh();
  });
  if (AppState.currentState === 'active') void authClient.startAutoRefresh();
  // Turning off «Sign in with Apple» for this app in Settings ends the session here too.
  AppleAuthentication.addRevokeListener(() => {
    void authClient.signOut({ scope: 'local' });
  });
}

/** The session's access token, refreshed if needed; undefined when signed out. */
export async function accessToken(): Promise<string | undefined> {
  const authClient = auth();
  if (!authClient) return undefined;
  const { data } = await authClient.getSession();
  return data.session?.access_token;
}

function cancelled(error: unknown) {
  return (
    !!error &&
    typeof error === 'object' &&
    'code' in error &&
    error.code === 'ERR_REQUEST_CANCELED'
  );
}

/**
 * Apple's sheet, then Supabase. The nonce Apple signs is the hash of one that only this call
 * knows, so a token taken from somewhere else cannot open a session.
 */
export async function signInWithApple(): Promise<void> {
  const authClient = auth();
  if (!authClient || !(await AppleAuthentication.isAvailableAsync()))
    throw new AccountError('unavailable');
  const nonce = Crypto.randomUUID();
  const hashed = await Crypto.digestStringAsync(
    Crypto.CryptoDigestAlgorithm.SHA256,
    nonce,
  );
  let credential: AppleAuthentication.AppleAuthenticationCredential;
  try {
    credential = await AppleAuthentication.signInAsync({ nonce: hashed });
  } catch (error) {
    throw new AccountError(cancelled(error) ? 'cancelled' : 'server', 'apple');
  }
  if (!credential.identityToken) throw new AccountError('server', 'token');
  const { error } = await authClient.signInWithIdToken({
    provider: 'apple',
    token: credential.identityToken,
    nonce,
  });
  if (error)
    throw new AccountError(error.status ? 'server' : 'network', 'session');
}

/** Ends the session everywhere; if the server cannot be reached, at least on this phone. */
export async function signOut(): Promise<void> {
  const authClient = auth();
  if (!authClient) return;
  const { error } = await authClient.signOut();
  if (error) await authClient.signOut({ scope: 'local' });
}

/**
 * Deletes the account on the server. The API asks for a sign-in from the last few minutes, so
 * when it says so this shows Apple's sheet once and tries again. The closet is not touched.
 */
export async function removeAccount(): Promise<AccountDeletion> {
  const authClient = auth();
  if (!config || !authClient) throw new AccountError('unavailable');
  const attempt = async () => {
    const token = await accessToken();
    if (!token) throw new AccountError('signed-out');
    return deleteAccount(config.apiUrl, token);
  };
  let result: AccountDeletion;
  try {
    result = await attempt();
  } catch (error) {
    if (!(error instanceof AccountError) || error.code !== 'reauth')
      throw error;
    await signInWithApple();
    result = await attempt();
  }
  await authClient.signOut({ scope: 'local' });
  return result;
}
