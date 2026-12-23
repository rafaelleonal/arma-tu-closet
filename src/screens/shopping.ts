import { Platform } from 'react-native';

/* eslint-disable @typescript-eslint/no-require-imports -- Metro must drop this dependency from ordinary distribution bundles. */
/** ¿Lo compro? is a beta: where it is off there is no tab, and its code is not in the build. */
export const ShoppingScreen =
  __DEV__ ||
  (process.env.EXPO_PUBLIC_TENUE_SHOPPING_BETA === '1' && Platform.OS === 'ios')
    ? (require('./ShoppingScreen') as typeof import('./ShoppingScreen'))
        .ShoppingScreen
    : null;
/* eslint-enable @typescript-eslint/no-require-imports */
