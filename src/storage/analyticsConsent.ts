import AsyncStorage from '@react-native-async-storage/async-storage';

// Independent of the closet, recorded only for this version of the notice and this project.
const key = '@tenue/analytics/826598/v1';
export const analyticsConsent = {
  read: () => AsyncStorage.getItem(key),
  write: (value: string) => AsyncStorage.setItem(key, value),
};
