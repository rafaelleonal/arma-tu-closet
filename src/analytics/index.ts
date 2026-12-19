import Constants from 'expo-constants';
import { randomUUID } from 'expo-crypto';
import { Platform } from 'react-native';
import { analyticsConsent } from '../storage/analyticsConsent';
import { createAnalytics } from './posthog';
import { createConsent } from './consent';
import type { Capture } from './events';

const client = createAnalytics({
  token: process.env.EXPO_PUBLIC_TENUE_POSTHOG_TOKEN,
  platform: Platform.OS,
  version: Constants.expoConfig?.version ?? '0.0.0',
  build: String(
    Constants.platform?.ios?.buildNumber ??
      Constants.platform?.android?.versionCode ??
      'local',
  ),
  uuid: randomUUID,
});
export const consent = createConsent(
  client.configured,
  analyticsConsent,
  randomUUID,
  client.authorize,
);
export const capture: Capture = (event) => {
  void client.send(event);
};
