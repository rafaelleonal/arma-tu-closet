import { registerRootComponent } from 'expo';
import { Platform } from 'react-native';
import App from './App';

if (
  __DEV__ &&
  Platform.OS === 'web' &&
  typeof window !== 'undefined' &&
  window.location.search === '?probador'
) {
  registerRootComponent(require('./scripts/preview-try-on').default);
} else {
  registerRootComponent(App);
}
