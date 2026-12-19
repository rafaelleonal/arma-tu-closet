import AsyncStorage from '@react-native-async-storage/async-storage';

// A greeting never triggers a rewrite of the closet or its photos.
const key = '@tenue/last-christmas-greeting';
let shown: string | undefined;
export async function firstGreeting(day: string) {
  if (shown === day) return false;
  const saved = await AsyncStorage.getItem(key).catch(() => null);
  if (shown === day || saved === day) return false;
  shown = day;
  void AsyncStorage.setItem(key, day).catch(() => {});
  return true;
}
