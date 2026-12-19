import { StyleSheet } from 'react-native';
export const s = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  action: { minHeight: 46, justifyContent: 'center' },
  brand: { fontSize: 20, fontWeight: '700', letterSpacing: -1 },
  title: {
    fontSize: 26,
    fontWeight: '600',
    letterSpacing: -1,
    marginTop: 20,
    marginBottom: 6,
  },
  item: { padding: 6, minHeight: 74, borderRadius: 16 },
  photo: { height: 58, width: 52, borderRadius: 11 },
  input: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: 46,
    borderRadius: 14,
    borderWidth: 1,
    paddingHorizontal: 10,
  },
});
