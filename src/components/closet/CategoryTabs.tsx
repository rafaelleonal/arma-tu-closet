import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useUI } from '../ui';

/** Same as the horizontal padding of the screen, so the tabs scroll from edge to edge. */
const BLEED = 24;

/** Text tabs with a line under the one in use: quieter than chips over the showcase. */
export function CategoryTabs<T extends string>({
  tabs,
  value,
  onChange,
}: {
  tabs: { value: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
}) {
  const { palette } = useUI();
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      style={styles.scroll}
      contentContainerStyle={styles.row}
    >
      {tabs.map((tab) => {
        const selected = tab.value === value;
        return (
          <Pressable
            key={tab.value}
            accessibilityRole="tab"
            accessibilityState={{ selected }}
            onPress={() => onChange(tab.value)}
            style={styles.tab}
          >
            <Text
              style={{
                fontSize: 15,
                color: selected ? palette.ink : palette.muted,
                fontWeight: selected ? '600' : '400',
              }}
            >
              {tab.label}
            </Text>
            <View
              style={[
                styles.line,
                { backgroundColor: selected ? palette.rust : 'transparent' },
              ]}
            />
          </Pressable>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: { marginHorizontal: -BLEED },
  row: { gap: 20, paddingHorizontal: BLEED },
  tab: { minHeight: 44, justifyContent: 'center', gap: 6, paddingTop: 6 },
  line: { height: 2, borderRadius: 1 },
});
